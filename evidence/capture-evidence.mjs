// Script bukti manual testing — menangkap screenshot tiap tahapan untuk laporan PDF.
// Jalankan: npm run evidence   (hasil di folder evidence/screenshots/)
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir, 'screenshots');
fs.mkdirSync(out, { recursive: true });
const log = [];
const note = (s) => { console.log(s); log.push(s); };

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
let lastAlert = null;
page.on('dialog', async (d) => { lastAlert = d.message(); note(`ALERT: ${d.message()}`); await d.accept(); });
const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => { await page.screenshot({ path: path.join(out, name), fullPage: false }); note(`Screenshot: ${name}`); };

await page.goto('https://www.demoblaze.com/', { waitUntil: 'domcontentloaded' });
await wait(2500);
await shot('01-home.png');

// Kategori Laptops
await page.locator('a.list-group-item', { hasText: 'Laptops' }).first().click();
await wait(1500);
await shot('02-category-laptops.png');

// Detail produk pertama
await page.locator('.card-title a').first().click();
await wait(1800);
await shot('03-product-detail.png');

// Tambah produk pertama
await page.locator('a.btn-success[onclick*="addToCart"]').click();
await wait(1200);
// Tambah produk kedua (dari home)
await page.goto('https://www.demoblaze.com/', { waitUntil: 'domcontentloaded' });
await wait(1800);
await page.locator('.card-title a').nth(1).click();
await wait(1500);
await page.locator('a.btn-success[onclick*="addToCart"]').click();
await wait(1200);

// Cart
await page.locator('#cartur').click();
await wait(1800);
await shot('04-cart.png');
note(`Cart total: ${await page.locator('#totalp').innerText()}`);

// Modal Place Order (kosong — bukti tidak ada atribut required)
await page.locator('button[data-target="#orderModal"]').click();
await wait(1200);
await shot('05-checkout-modal-empty.png');

// BUG-01: Purchase hanya isi Name + Card, Country/City/Month/Year KOSONG -> tetap berhasil
await page.locator('#name').fill('Adiva Dwi Aprianto');
await page.locator('#card').fill('1234567812345678');
await page.screenshot({ path: path.join(out, '05b-checkout-partial.png') });
await page.locator('#orderModal button[onclick*="purchase"]').click();
await wait(2200);
const conf1 = await page.locator('.sweet-alert').innerText().catch(() => 'TIDAK ADA KONFIRMASI');
note(`Checkout Country/City/Month/Year kosong (hanya Name+Card) -> ${conf1.replace(/\n+/g, ' | ')}`);
await shot('06-bug-checkout-empty-success.png');
await page.locator('.sweet-alert button.confirm').click().catch(() => {});
await wait(1500);

// Modal Contact kosong
await page.goto('https://www.demoblaze.com/', { waitUntil: 'domcontentloaded' });
await wait(1800);
await page.locator('#navbarExample a[data-target="#exampleModal"]').click();
await wait(1000);
await shot('07-contact-modal-empty.png');
lastAlert = null;
await page.locator('#exampleModal button[onclick*="send"]').click();
await wait(1200);
note(`Contact kosong -> alert: ${lastAlert}`);

// Modal Sign up & Log in
await page.goto('https://www.demoblaze.com/', { waitUntil: 'domcontentloaded' });
await wait(1500);
await page.locator('a[data-target="#signInModal"]').click();
await wait(900);
await shot('08-signup-modal.png');
await page.keyboard.press('Escape').catch(() => {});
await page.locator('a[data-target="#logInModal"]').click().catch(() => {});
await wait(900);
await shot('09-login-modal.png');

fs.writeFileSync(path.join(out, 'capture-log.txt'), log.join('\n'), 'utf8');
await browser.close();
console.log('\nSelesai. Bukti di:', out);
