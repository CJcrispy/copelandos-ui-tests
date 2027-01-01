class LoginPage {
  elements = {
    usernameInput: () => cy.get("#username"),
    passwordInput: () => cy.get("#password"),
    loginBtn: () => cy.contains("button", "Sign in"),
    form: () => cy.get("form"),
  };

  submitLogin(username, password) {
    this.elements.usernameInput().clear().type(username);
    this.elements.passwordInput().clear().type(password, { log: false });
    this.elements.loginBtn().click();
  }

  verifyMessage(message) {
    this.elements.form().contains("p", message).should("be.visible");
  }
}

export const loginPage = new LoginPage();
