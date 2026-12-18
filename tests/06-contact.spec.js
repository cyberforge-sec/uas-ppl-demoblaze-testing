const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { ContactPage } = require('../pages/ContactPage');
const { validContact } = require('../data/testData');

test.describe('Contact — TC-CM', () => {
  let home, contact;
  test.beforeEach(async ({ page }) => {
    home = new HomePage(page);
    contact = new ContactPage(page);
    await home.open();
  });

  test('TC-CM-01: Modal Contact dapat dibuka dari navbar', async ({ page }) => {
    await contact.open();
    await expect(page.locator('#exampleModal')).toBeVisible();
    await expect(contact.emailInput).toBeVisible();
    await expect(contact.nameInput).toBeVisible();
    await expect(contact.messageInput).toBeVisible();
  });

  test('TC-CM-02: Kirim pesan valid menampilkan Thanks for the message!!', async () => {
    await contact.open();
    const alertMsg = await contact.sendMessage(validContact);
    expect(alertMsg).toContain('Thanks for the message');
  });
});
