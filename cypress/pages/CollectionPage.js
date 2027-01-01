// Books, games and recipes share one layout. `prefix` starts every form field id.
class CollectionPage {
  constructor(path, prefix) {
    this.path = path;
    this.prefix = prefix;
  }

  elements = {
    addBtn: () => cy.contains("button", "Add new"),
    searchInput: () => cy.get('input[placeholder="Search by title..."]'),
    dialog: () => cy.get('[role="dialog"]'),
    field: (name) => cy.get(`#${this.prefix}-${name}`),
    saveBtn: () => cy.contains('[role="dialog"] button', "Save"),
    cancelBtn: () => cy.contains('[role="dialog"] button', "Cancel"),
    editBtn: () => cy.contains("button", "Edit"),
    title: () => cy.get("h1"),
  };

  visit() {
    cy.visit(this.path);
    this.elements.addBtn().should("be.visible");
  }

  fill(name, value) {
    this.elements.field(name).then(($field) => {
      if ($field.is("select")) cy.wrap($field).select(value);
      else {
        cy.wrap($field).clear();
        if (value) cy.wrap($field).type(value, { delay: 0 });
      }
    });
  }

  openAndFill(fields) {
    this.elements.addBtn().click();
    Object.entries(fields).forEach(([name, value]) => this.fill(name, value));
  }

  add(fields) {
    this.openAndFill(fields);
    this.elements.saveBtn().click();
  }

  cancelAdd(fields) {
    this.openAndFill(fields);
    this.elements.cancelBtn().click();
  }

  failSaves(message) {
    cy.intercept("POST", `/api/${this.path.split("/").pop()}`, {
      statusCode: 500,
      body: { status: 500, error: "Internal Server Error", message },
    });
  }

  visitMissing() {
    cy.visit(`${this.path}/00000000-0000-0000-0000-000000000000`);
  }

  edit(name, value) {
    this.elements.editBtn().click();
    this.fill(name, value);
    this.elements.saveBtn().click();
  }

  search(title) {
    this.visit();
    this.elements.searchInput().type(title);
  }

  verifyListed(title) {
    cy.get("main").contains(title).should("be.visible");
  }

  verifyDetailPage(title) {
    cy.location("pathname").should("match", new RegExp(`^${this.path}/[^/]+$`));
    this.elements.title().should("have.text", title);
  }

  verifyDetail(text) {
    this.elements.dialog().should("not.exist");
    cy.get("main").contains(new RegExp(`^${text}$`)).should("be.visible");
  }

  // The app retries a failed request for about 7 seconds before it shows the error.
  verifyMessage(message) {
    cy.contains("main", message, { timeout: 15000 }).should("be.visible");
  }

  verifyFormError(message) {
    this.elements.dialog().contains('[role="alert"]', message).should("be.visible");
  }
}

export const collectionPages = {
  books: new CollectionPage("/collections/books", "book"),
  games: new CollectionPage("/collections/games", "game"),
  recipes: new CollectionPage("/collections/recipes", "recipe"),
};
