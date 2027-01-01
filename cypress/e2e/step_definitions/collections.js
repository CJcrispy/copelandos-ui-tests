import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import { collectionPages } from "@pages/CollectionPage";

let page;
let item;
let title;

Given("A logged in user is at the {string} collection", (name) => {
  page = collectionPages[name];
  cy.fixture(name).then((data) => {
    item = data;
    title = `Cypress ${data.title} ${Date.now()}`;
  });
  cy.login();
  page.visit();
});

When("A user adds a new item", () => {
  page.add({ title, ...item.fields });
  page.verifyDetailPage(title);
});

When("A user saves a new item without a title", () => {
  page.add({});
});

When("A user saves a new item with the {string} {string}", (field, value) => {
  page.add({ title, [field]: value });
});

When("A user saves a new item with a title of {int} characters", (length) => {
  page.add({ title: "x".repeat(length) });
});

When("A user fills in a new item and cancels", () => {
  page.cancelAdd({ title, ...item.fields });
});

Given("The server fails to save", () => {
  page.failSaves("Saving failed on the server");
});

When("A user searches the collection for {string}", (text) => {
  page.search(text);
});

When("A user opens an item that does not exist", () => {
  page.visitMissing();
});

When("A user searches the collection for the new item", () => {
  page.search(title);
});

When("A user changes the {string} to {string}", (field, value) => {
  page.edit(field, value);
});

Then("The page of the new item shows its details", () => {
  page.verifyDetailPage(title);
  item.shown.forEach((text) => page.verifyDetail(text));
});

Then("The new item is listed", () => {
  page.verifyListed(title);
});

Then("The page of the new item shows {string}", (text) => {
  page.verifyDetail(text);
});

Then("The new item keeps its title", () => {
  cy.reload();
  page.verifyDetailPage(title);
});

Then("No item is saved", () => {
  cy.get("@create.all").should("have.length", 0);
});

Then("The form is closed", () => {
  page.elements.dialog().should("not.exist");
});

Then("The form still has the {string} {string}", (field, value) => {
  page.elements.field(field).should("have.value", value);
});

Then("The message {string} is displayed", (message) => {
  page.verifyMessage(message);
});

Then("The form error {string} is displayed", (message) => {
  page.verifyFormError(message);
});
