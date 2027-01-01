class Common {
  elements = {
    userMenuBtn: () => cy.get('button[aria-label="Open user menu"]').filter(":visible"),
    menuItem: (name) => cy.contains('[role="menuitem"]', name),
  };

  menuSelection(name) {
    this.elements.userMenuBtn().click();
    this.elements.menuItem(name).click();
  }

  verifyPath(path) {
    cy.location("pathname").should("eq", path);
  }
}

export const common = new Common();
