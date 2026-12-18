# UAS Praktikum Pengujian Perangkat Lunak — Automation Testing Demoblaze

**Mahasiswa:** Adiva Dwi Aprianto — Kelas RKS 3C
**Aplikasi yang diuji:** https://www.demoblaze.com/ (PRODUCT STORE)
**Framework:** Playwright 1.45.0 + JavaScript + Page Object Model (POM)

## Cara Menjalankan

```bash
npm install
npx playwright install chromium firefox
npm test                                   # semua browser yang terinstal
npm run test:chromium                      # hanya Chromium
npm run test:firefox                       # hanya Firefox
npm run test:headed                        # dengan tampilan browser
npm run report                             # buka laporan HTML interaktif
npm run evidence                           # buat screenshot bukti manual testing
```

## Struktur Project

```
pages/                 <- Page Object Model (1 file = 1 halaman/modal)
  BasePage.js          kelas induk: gotoHome + penangkap alert()
  HomePage.js          navbar, katalog, kategori, pagination
  ProductPage.js       detail produk + Add to cart
  CartPage.js          isi cart, total, delete, Place Order
  CheckoutPage.js      modal Place order + konfirmasi pembelian
  AuthPage.js          modal Sign up / Log in / Log out
  ContactPage.js       modal Contact
data/testData.js       data uji (user unik per run, data order valid)
tests/                 <- test case otomatis, judul diawali ID TC
  01-home-navigation.spec.js
  02-product-catalog.spec.js
  03-cart.spec.js
  04-auth.spec.js
  05-checkout.spec.js
  06-contact.spec.js
  07-negative-bug.spec.js   <- test.fail() untuk bug yang terkonfirmasi
  08-e2e-flow.spec.js       <- alur end-to-end: signup -> login -> beli
evidence/              screenshot bukti manual testing + capture-log.txt
playwright.config.js   browser matrix: Chromium, Firefox, Edge, Mobile Chrome
```

## Keputusan Desain Penting

1. **Alert native ditangkap di BasePage.** Demoblaze memakai `alert()` untuk semua
   feedback ("Product added.", "Wrong password.", ...). Setiap method yang memicu
   alert memasang `expectNextAlert()` SEBELUM klik, lalu mengembalikan teksnya
   untuk di-assert di test.
2. **Data user dibuat unik per run** (`uniqueUser()` di `data/testData.js`) karena
   server Demoblaze menolak username yang sudah ada ("This user already exist.").
3. **`test.fail()` untuk bug terkonfirmasi.** Test ditulis dengan ekspektasi yang
   BENAR (mis. checkout kosong harus ditolak). Karena Demoblaze melanggarnya,
   test ditandai `test.fail()` — Playwright melaporkannya sebagai *expected failure*
   dan mencantumkan ID bug-nya. Jadi suite tetap hijau, tapi bug tetap terdokumentasi
   sebagai test yang gagal secara jujur.
4. **Serial (`workers: 1`)** karena cart Demoblaze bersifat server-side per sesi
   yang bisa saling tertukar bila paralel.

## Membuat Laporan PDF & ZIP Final

```bash
python3 docs/generate_report.py   # hasil: PDF laporan UAS (nama file UASPPL_Kelas_NPM.pdf)
python3 docs/make_zip.py          # hasil: UASPPL_Demoblaze_Testing.zip (tanpa node_modules)
node evidence/record-demo.mjs     # rekaman demo video (evidence/video/*.webm)
```

## Browser Matrix

| Project Playwright | Browser nyata | Status |
|---|---|---|
| `chromium` | Chromium 127 (Desktop Chrome) | Diuji penuh |
| `firefox` | Firefox 127 | Diuji penuh |
| `msedge` | Microsoft Edge (channel msedge) | Dikonfigurasi; butuh `playwright install msedge` |
| `mobile-chrome` | Pixel 5 (emulasi) | Uji responsif |
