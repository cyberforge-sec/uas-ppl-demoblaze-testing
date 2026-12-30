const { BasePage } = require('./BasePage');

class AuthPage extends BasePage {
  constructor(page) {
    super(page);
    this.signupModal = page.locator('#signInModal');
    this.signupUsername = page.locator('#sign-username');
    this.signupPassword = page.locator('#sign-password');
    this.signupButton = page.locator('#signInModal button[onclick*="register()"]');
    this.loginModal = page.locator('#logInModal');
    this.loginUsername = page.locator('#loginusername');
    this.loginPassword = page.locator('#loginpassword');
    this.loginButton = page.locator('#logInModal button[onclick*="logIn"]');
    this.welcomeUser = page.locator('#nameofuser');
    this.logoutLink = page.locator('#logout2');
    this.loginLink = page.locator('a[data-target="#logInModal"]');
    this.signupLink = page.locator('a[data-target="#signInModal"]');
  }

  async openSignup() {
    await this.signupLink.click();
    await this.signupModal.waitFor({ state: 'visible', timeout: 10000 });
  }

  async signUp(username, password) {
    const alertPromise = this.expectNextAlert();
    await this.signupUsername.fill(username);
    await this.signupPassword.fill(password);
    await this.signupButton.click();
    return alertPromise;
  }

  async openLogin() {
    await this.loginLink.click();
    await this.loginModal.waitFor({ state: 'visible', timeout: 10000 });
  }

  async logIn(username, password) {
    this.page._dbLastAlert = null;
    const alertPromise = this.expectNextAlert();
    await this.loginUsername.fill(username);
    await this.loginPassword.fill(password);
    await this.loginButton.click();
    const fromAlert = await Promise.race([
      alertPromise,
      this.page.waitForTimeout(3500).then(() => this.page._dbLastAlert),
    ]);
    return fromAlert || '';
  }

  async logOut() {
    await this.logoutLink.click();
    await this.page.waitForTimeout(900);
  }

  async getWelcomeText() {
    return (await this.welcomeUser.innerText()).trim();
  }

  async isLoggedIn() {
    return this.logoutLink.isVisible().catch(() => false);
  }
}

module.exports = { AuthPage };
