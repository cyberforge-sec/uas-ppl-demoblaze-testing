# Automation Testing Demoblaze dengan Playwright

Ujian Akhir Semester Praktikum Pengujian Perangkat Lunak. Adiva Dwi Aprianto, RKS 3C.
Aplikasi yang diuji: https://www.demoblaze.com/ (PRODUCT STORE).
Stack: Playwright 1.45 + JavaScript + Page Object Model. Total 44 test otomatis.

## Menjalankan

Pasang dependensi dan browser sekali di awal:

```bash
npm install
npx playwright install chromium firefox
```

Jalankan test:

```bash
npm test
npm run test:chromium
npm run test:firefox
```

`npm test` menjalankan semua project yang terpasang di mesin kamu. Dua perintah
berikutnya menjalankan satu browser saja. Perintah opsional:

- `npm run test:headed` menampilkan browser saat test berjalan
- `npm run report` membuka laporan HTML interaktif

## Struktur

Folder `pages/` memuat satu Page Object per halaman atau modal:

- `BasePage.js` membuka home dan menangkap `alert()`
- `HomePage.js` menangani navbar, katalog, kategori, dan pagination
- `ProductPage.js` menangani detail produk dan Add to cart
- `CartPage.js` menangani baris cart, total, hapus item, dan Place Order
- `CheckoutPage.js` menangani modal Place Order dan konfirmasi pembelian
- `AuthPage.js` menangani modal Sign up, Log in, dan Log out
- `ContactPage.js` menangani modal Contact

File pendukung:

- `data/testData.js` membuat username unik per run dan menyimpan data order valid
- `playwright.config.js` mengatur browser matrix dan reporter
- `evidence/screenshots/` menyimpan screenshot bukti pengujian

Folder `tests/` memuat 44 test case. Judul test memakai ID kasus, contoh `TC-CO-01`.
File `07-negative-bug.spec.js` berisi pembuktian bug. File `08-e2e-flow.spec.js`
berisi alur signup sampai logout dalam satu test.

## Catatan implementasi

Demoblaze mengirim umpan balik lewat `alert()`. Contoh pesan: "Product added.",
"Sign up successful.", "Wrong password." Setiap method yang memicu alert memasang
`expectNextAlert()` sebelum klik. Method itu mengembalikan teks alert untuk assertion.
Handler dialog saya pasang satu kali per `page` di BasePage. Saya memasang handler di
setiap Page Object pada versi awal. Playwright menolak alert yang saya terima dua kali
("Cannot accept dialog which is already handled"). Satu handler menyelesaikan masalah itu.

Login yang berhasil tidak memunculkan alert. Navbar menampilkan "Welcome <username>"
dan modal tertutup. Kegagalan login memunculkan alert. `AuthPage.logIn()` menunggu
alert maksimal 3,5 detik, lalu memeriksa navbar di test.

Tombol Sign up memakai `onclick="register()"`. Automation yang mencari `signUp()` tidak
menemukan tombol itu dan menunggu 15 detik sampai timeout.

Server menolak username yang sudah terdaftar ("This user already exist.").
`uniqueUser()` di `data/testData.js` membuat username dari timestamp dan angka acak.
Storage browser juga terisolasi antar-test. Test autentikasi mendaftar di context-nya
sendiri sebelum mencoba login.

Saya menulis test bug dengan ekspektasi yang benar. Checkout dari cart kosong
seharusnya ditolak. Saya menandai test itu dengan `test.fail()`. Playwright mencatat
hasilnya sebagai expected failure dan menyimpan anotasi ID bug. File
`tests/07-negative-bug.spec.js` berisi BUG-01 sampai BUG-08. TC-HM-05 berisi BUG-09.

Saya menjalankan test secara serial (`workers: 1`). Cart Demoblaze memakai sesi server.
Run paralel menukar isi cart antar-test.

## Bukti visual

Screenshot saat pengujian manual Demoblaze.

Halaman utama (`01-home.png`):

![Halaman utama](evidence/screenshots/01-home.png)

Detail produk (`03-product-detail.png`):

![Detail produk](evidence/screenshots/03-product-detail.png)

Cart berisi dua produk (`04-cart.png`):

![Cart](evidence/screenshots/04-cart.png)

BUG-01: pembelian berhasil saat Country, City, Month, Year kosong. Hanya Name dan Card yang terisi (`06-bug-checkout-empty-success.png`):

![BUG-01 checkout](evidence/screenshots/06-bug-checkout-empty-success.png)

## Browser matrix

| Project | Browser | Bukti run |
|---|---|---|
| `chromium` | Chromium 127 (Desktop Chrome) | 44 test, hasil di laporan UAS Bab 4 |
| `firefox` | Firefox 127 | 44 test, hasil di laporan UAS Bab 4 |
| `msedge` | Microsoft Edge, channel `msedge` | Terkonfigurasi di `playwright.config.js`. Mesin Linux penulis tidak memiliki Edge, jadi project ini belum berjalan di sana |
| `mobile-chrome` | Pixel 5 (emulasi) | Subset `tests/01` dan `tests/02`, 14 test |
