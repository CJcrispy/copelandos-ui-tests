// Creates the "cypress" member account, or resets its password, and saves the login to cypress.env.json.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const readline = require("readline/promises");
const { Writable } = require("stream");

const { apiUrl } = require("../cypress.config.js").expose;
const envFile = path.join(__dirname, "..", "cypress.env.json");
const USERNAME = "cypress";

// The suffix meets the API's rules: upper, lower, digit, special character.
const newPassword = () => `${crypto.randomBytes(18).toString("hex")}Aa1!`;

async function api(method, route, token, body) {
  const res = await fetch(`${apiUrl}/api${route}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${route} failed: ${res.status} ${text}`);
  return text ? JSON.parse(text) : undefined;
}

const login = async (username, password) =>
  (await api("POST", "/auth/login", null, { username, password })).accessToken;

async function askOwner() {
  // For CI, where nobody can type.
  const { OWNER_USERNAME, OWNER_PASSWORD } = process.env;
  if (OWNER_USERNAME && OWNER_PASSWORD) return { username: OWNER_USERNAME, password: OWNER_PASSWORD };

  let hidden = false;
  const output = new Writable({
    write(chunk, _encoding, done) {
      if (!hidden) process.stdout.write(chunk);
      done();
    },
  });
  const rl = readline.createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
  const username = await rl.question(`Owner username for ${apiUrl} (case-sensitive): `);
  process.stdout.write("Owner password (hidden): ");
  hidden = true;
  const password = await rl.question("");
  rl.close();
  process.stdout.write("\n");
  return { username: username.trim(), password };
}

// The same login is used in every environment, so a saved password is kept.
function savedPassword() {
  if (!fs.existsSync(envFile)) return null;
  const saved = JSON.parse(fs.readFileSync(envFile, "utf8"));
  if (saved.USERNAME && saved.USERNAME !== USERNAME) {
    throw new Error(`cypress.env.json holds the login of "${saved.USERNAME}". Move or delete it first.`);
  }
  return saved.PASSWORD || null;
}

async function main() {
  const password = savedPassword() || newPassword();
  const owner = await askOwner();
  const ownerToken = await login(owner.username, owner.password);

  // Saved first, so the password cannot be lost if a later step fails.
  fs.writeFileSync(envFile, `${JSON.stringify({ USERNAME, PASSWORD: password }, null, 2)}\n`);

  // An admin-set password must be changed at first login, so set a temporary one and change it.
  const temporary = newPassword();
  const users = (await api("GET", "/users?size=100", ownerToken)).data.content;
  const existing = users.find((user) => user.username === USERNAME);
  if (existing) {
    await api("PATCH", `/users/${existing.id}`, ownerToken, { password: temporary });
  } else {
    await api("POST", "/users", ownerToken, {
      username: USERNAME,
      email: "cypress@copelandos.local",
      displayName: "Cypress Test",
      password: temporary,
      roles: ["MEMBER"],
    });
  }
  await api("POST", "/auth/change-password", await login(USERNAME, temporary), {
    currentPassword: temporary,
    newPassword: password,
  });
  await login(USERNAME, password);
  console.log(`${existing ? "Reset" : "Created"} "${USERNAME}". Its login is in cypress.env.json.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
