const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { AuthPage } = require('../pages/AuthPage');
const { uniqueUser } = require('../data/testData');

// User khusus file ini (dibuat sekali per run file)
const user = uniqueUser('qaauth');

test.describe('Authentication — TC-SU, TC-LI, TC-LO', () => {
  let home, auth;
  test.beforeEach(async ({ page }) => {
    home = new HomePage(page);
    auth = new AuthPage(page);
    await home.open();
    // Pastikan dalam keadaan log out
    if (await auth.isLoggedIn()) await auth.logOut();
  });

  test('TC-SU-01: Sign up dengan user baru berhasil', async () => {
    await auth.openSignup();
    const alertMsg = await auth.signUp(user.username, user.password);
    expect(alertMsg).toContain('Sign up successful');
  });

  test('TC-SU-02: Sign up username yang sama ditolak (already exist)', async () => {
    await auth.openSignup();
    const alertMsg = await auth.signUp(user.username, user.password);
    expect(alertMsg.toLowerCase()).toContain('already exist');
  });

  test('TC-SU-03: Sign up dengan field kosong ditolak', async () => {
    await auth.openSignup();
    const alertMsg = await auth.signUp('', '');
    expect(alertMsg).toContain('Please fill out');
  });

  // Setiap test LI/LO mendaftar sendiri di context-nya: storage antar-test terisolasi,
  // sehingga user dari TC-SU-01 tidak otomatis ada di context test lain.
  async function ensureSignedUp() {
    await auth.openSignup();
    await auth.signUp(user.username, user.password); // sukses / already exist sama-sama OK
    // Modal Sign up tidak tertutup otomatis setelah alert — tutup agar tidak
    // menghalangi klik menu Log in di navbar.
    await auth.page.keyboard.press('Escape');
    await auth.signupModal.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
  }

  test('TC-LI-01: Log in dengan kredensial benar menampilkan Welcome', async () => {
    await ensureSignedUp();
    await auth.openLogin();
    await auth.logIn(user.username, user.password); // sukses TANPA alert
    await expect(auth.welcomeUser).toBeVisible();
    expect(await auth.getWelcomeText()).toContain(user.username);
  });

  test('TC-LI-02: Log in password salah ditolak', async () => {
    await ensureSignedUp();
    await auth.openLogin();
    const alertMsg = await auth.logIn(user.username, 'password-salah-123');
    expect(alertMsg).toContain('Wrong password');
  });

  test('TC-LI-03: Log in user tidak terdaftar ditolak', async () => {
    await auth.openLogin();
    const alertMsg = await auth.logIn('user_tidak_ada_xyz_999', 'apaaja123');
    expect(alertMsg).toContain('User does not exist');
  });

  test('TC-LI-04: Log in field kosong ditolak', async () => {
    await auth.openLogin();
    const alertMsg = await auth.logIn('', '');
    expect(alertMsg.toLowerCase()).toContain('please fill');
  });

  test('TC-LO-01: Log out mengembalikan navbar ke keadaan awal', async () => {
    await ensureSignedUp();
    await auth.openLogin();
    await auth.logIn(user.username, user.password);
    await expect(auth.logoutLink).toBeVisible();
    await auth.logOut();
    await expect(auth.loginLink).toBeVisible();
    await expect(auth.signupLink).toBeVisible();
  });
});
