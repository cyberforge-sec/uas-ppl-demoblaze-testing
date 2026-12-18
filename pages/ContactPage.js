const { BasePage } = require('./BasePage');

/**
 * ContactPage — modal Contact (#exampleModal)
 * Field: #recipient-email #recipient-name #message-text ; tombol Send message send()
 * Sukses -> alert "Thanks for the message!!"
 */
class ContactPage extends BasePage {
  constructor(page) {
    super(page);
    this.contactModal = page.locator('#exampleModal');
    this.emailInput = page.locator('#recipient-email');
    this.nameInput = page.locator('#recipient-name');
    this.messageInput = page.locator('#message-text');
    this.sendButton = page.locator('#exampleModal button[onclick*="send"]');
    this.contactLink = page.locator('#navbarExample a[data-target="#exampleModal"]');
  }

  async open() {
    await this.contactLink.click();
    await this.contactModal.waitFor({ state: 'visible', timeout: 10000 });
  }

  async sendMessage({ email = '', name = '', message = '' }) {
    const alertPromise = this.expectNextAlert();
    await this.emailInput.fill(email);
    await this.nameInput.fill(name);
    await this.messageInput.fill(message);
    await this.sendButton.click();
    return alertPromise;
  }
}

module.exports = { ContactPage };
