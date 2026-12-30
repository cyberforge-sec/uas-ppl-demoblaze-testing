class BasePage {
  constructor(page) {
    this.page = page;

    if (!page._dbDialogInstalled) {
      page._dbDialogInstalled = true;
      page._dbAlertResolve = null;
      page._dbLastAlert = null;
      page.on('dialog', async (dialog) => {
        page._dbLastAlert = dialog.message();
        const resolve = page._dbAlertResolve;
        page._dbAlertResolve = null;
        if (resolve) resolve(dialog.message());
        await dialog.accept().catch(() => {});
      });
    }
  }

  get lastAlert() { return this.page._dbLastAlert; }

  async gotoHome() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector('.card-title a', { timeout: 20000 });
  }

  expectNextAlert() {
    this._alertPromise = new Promise((resolve) => { this.page._dbAlertResolve = resolve; });
    return this._alertPromise;
  }

  async nextAlert() {
    if (!this._alertPromise) return this.page._dbLastAlert;
    return this._alertPromise;
  }

  async waitForModalVisible(modalLocator) {
    await modalLocator.waitFor({ state: 'visible', timeout: 10000 });
    return modalLocator;
  }

  async reload() {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
    await this.page.waitForTimeout(800);
  }
}

module.exports = { BasePage };
