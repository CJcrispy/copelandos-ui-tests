import { loginPage } from "@pages/LoginPage";

Cypress.Commands.add("credentials", () =>
  cy.env(["USERNAME", "PASSWORD"], { log: false }).then(({ USERNAME, PASSWORD }) => {
    if (!USERNAME || !PASSWORD) {
      throw new Error("Set USERNAME and PASSWORD in cypress.env.json (see README)");
    }
    return { username: String(USERNAME), password: String(PASSWORD) };
  }),
);

// One real login per feature file: the API allows 20 logins a minute.
Cypress.Commands.add("login", () => {
  cy.credentials().then(({ username, password }) => {
    cy.session(username, () => {
      cy.visit("/login");
      loginPage.submitLogin(username, password);
      cy.location("pathname").should("eq", "/dashboard");
    });
  });
});
