import "./commands";
import "cypress-mochawesome-reporter/register";

let created = [];

beforeEach(() => {
  created = [];
  cy.intercept("POST", /\/api\/(books|games|recipes)$/, (req) => {
    req.continue((res) => {
      if (res.statusCode === 201) created.push(`${new URL(req.url).pathname}/${res.body.data.id}`);
    });
  }).as("create");
});

// The UI has no working delete, so records go through the API. Runs after failed scenarios too.
afterEach(() => {
  cy.window({ log: false }).then((win) => {
    const token = win.localStorage.getItem("copelandos_access_token");
    created.forEach((path) =>
      cy.request({
        method: "DELETE",
        url: `${Cypress.expose("apiUrl")}${path}`,
        headers: { Authorization: `Bearer ${token}` },
      }),
    );
  });
});
