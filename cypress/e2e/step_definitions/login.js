import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { common } from "@pages/Common";
import { loginPage } from "@pages/LoginPage";

Given("A web browser is at the login page", () => {
  cy.visit("/login");
});

Given("A logged out user opens the {string} page", (path) => {
  cy.visit(path);
});

Given("A user is logged in and at the {string} page", (path) => {
  cy.login();
  cy.visit(path);
});

When("A user logs in with valid credentials", () => {
  cy.credentials().then(({ username, password }) => loginPage.submitLogin(username, password));
});

When("A user provides incorrect credentials, and clicks on the login button", (table) => {
  const [{ username, password }] = table.hashes();
  loginPage.submitLogin(username, password);
});

When("A user logs in with only a username", () => {
  loginPage.elements.usernameInput().type("cypress-no-user");
  loginPage.elements.loginBtn().click();
});

When("A user logs in with only a password", () => {
  loginPage.elements.passwordInput().type("testPassword");
  loginPage.elements.loginBtn().click();
});

When("A user logs in with a wrong password", () => {
  cy.credentials().then(({ username }) => loginPage.submitLogin(username, "wrongPassword"));
});

When("A user clicks on the login button", () => {
  loginPage.elements.loginBtn().click();
});

When("A user clicks on the menu and selects {string}", (item) => {
  common.menuSelection(item);
});

Then("The {string} page is displayed", (path) => {
  common.verifyPath(path);
});

Then("The {string} page asks for a login", (path) => {
  cy.visit(path);
  common.verifyPath("/login");
});

Then("The login message {string} is displayed", (message) => {
  loginPage.verifyMessage(message);
});
