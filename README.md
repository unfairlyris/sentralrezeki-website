# Sentral Rezeki Hardware — V21

## Perubahan V21

- Katalog Shopee tetap memuat seluruh data produk hasil export.
- Pagination sekarang berbasis **7 baris per halaman**, bukan 7 produk.
- Desktop (>1120 px): **5 kolom × 7 baris = 35 produk/page**.
- Desktop/tablet (901–1120 px): **4 kolom × 7 baris = 28 produk/page**.
- Tablet (641–900 px): **3 kolom × 7 baris = 21 produk/page**.
- HP (≤640 px): **2 kolom × 7 baris = 14 produk/page**.
- Pagination otomatis menyesuaikan jika viewport berubah.
- Hero `KATALOG PRODUK` diperbaiki agar tidak bertabrakan dengan copy di sebelah kanan.
- Long product title diberi overflow protection.
- Cache asset dinaikkan ke `?v=21`.

---

Production baseline untuk website **Sentral Rezeki Hardware**.

## Perubahan utama V20

Halaman `produk.html` sudah dirombak dari kategori statis menjadi katalog online bergaya marketplace.

- **685 produk aktif** dimuat dari export Shopee Seller Centre.
- Data dasar berasal dari template **Informasi Dasar**.
- Foto produk berasal dari template **Informasi Media**.
- Website **tidak menyimpan harga atau stok** agar tidak terjadi data kadaluarsa.
- Setiap produk mempunyai link langsung ke halaman produk Shopee berdasarkan `shop_id` + `item_id`.
- Search berjalan 100% di browser, tanpa database/backend.
- Pagination: **7 produk per halaman**.
- Desktop besar: **5 card per row**.
- Mobile: **2 card per row**.
- Detail produk berupa modal interaktif dengan foto, thumbnail gallery, SKU/kode produk, kategori, dan deskripsi.
- Detail produk mempunyai tombol **Cek Harga & Stok di Shopee**, **Tanya via WhatsApp**, dan **Bagikan Produk**.
- Product deep-link menggunakan query parameter `?product=ITEM_ID`.
- Katalog tetap static dan Cloudflare Pages/GitHub friendly.

## File baru V20

```text
js/products-data.js   # 685 produk hasil export Shopee
js/shop.js            # search, pagination, product modal, gallery, share
```

CSS katalog ditambahkan ke:

```text
css/style.css
```

## Data produk

`js/products-data.js` berisi data seperti:

```text
id
sku
name
description
category
categoryPath
cover
images[]
shopeeUrl
```

Foto tidak diduplikasi ke repository. Website menggunakan URL media publik yang terdapat pada export Shopee, sehingga jumlah file GitHub tetap rendah.

## Source export yang digunakan

```text
mass_update_basic_info_166039334_20260815121509.xlsx
mass_update_media_info_166039334_20260815121538.xlsx
```

Shop ID yang terdeteksi dari export:

```text
166039334
```

Total produk pada export V20:

```text
685
```

## Perilaku halaman Produk

### Search

Search mencocokkan kata terhadap:

- Nama produk
- SKU
- Kode produk
- Kategori
- Path kategori Shopee
- Deskripsi produk

### Pagination

```text
7 produk / page
```

Dengan 685 produk, katalog otomatis menghasilkan banyak halaman tetapi pagination hanya menampilkan nomor yang relevan di sekitar halaman aktif agar UI tetap ringkas.

### Desktop

```text
5 produk / row
```

### Mobile

```text
2 produk / row
```

## Harga dan stok

Harga dan stok **sengaja tidak disimpan di website**.

Flow:

```text
Katalog SR Hardware
      ↓
Pilih produk
      ↓
Detail produk
      ↓
Cek Harga & Stok di Shopee
      ↓
Shopee menjadi source of truth transaksi
```

Dengan konsep ini website tetap static dan tidak memerlukan:

```text
database
backend
Shopee Open Platform
access token
seller login integration
cron synchronization
```

## Updating katalog di masa depan

Jika listing Shopee berubah besar, download ulang dua template berikut dari Seller Centre:

1. Informasi Dasar
2. Informasi Media

Lalu regenerate `js/products-data.js` dari export baru. Jangan update 685 produk satu-per-satu di HTML.

## Product images

Gambar kartu dan modal menggunakan URL dari kolom:

```text
Foto Sampul
Foto Produk 1 ... Foto Produk 8
```

Jika media Shopee gagal dimuat, frontend mempunyai fallback logo SR Hardware.

## Product URL

URL item dibentuk dengan pola Shopee:

```text
https://shopee.co.id/<slug>-i.<SHOP_ID>.<ITEM_ID>
```

Contoh internal:

```text
SHOP_ID = 166039334
ITEM_ID = Kode Produk dari export Shopee
```

## Struktur website utama

```text
index.html
tentang.html
produk.html
proyek.html
contact.html
css/style.css
js/main.js
js/gallery.js
js/products-data.js
js/shop.js
assets/images/
```

## Galeri proyek

Halaman Proyek tetap mempertahankan galeri masonry interaktif V18/V19:

- 39 foto
- lightbox
- share
- swipe mobile
- deep-link foto

## Sosial media

```text
Instagram: https://www.instagram.com/sentralrezekihardware/
Facebook : https://www.facebook.com/sr.bautdanhardware/
TikTok   : https://www.tiktok.com/@goodstevehardware
```

## Marketplace

```text
Shopee   : https://s.shopee.co.id/40figIKbRe
Tokopedia: https://tk.tokopedia.com/ZSVetsqXr/
```

Untuk V20, **link per-produk hanya tersedia untuk Shopee** karena data item yang diberikan berasal dari export Shopee. Link Tokopedia di footer tetap menuju toko online SR Hardware.

## Deploy

Upload **isi folder project**, bukan file ZIP, ke GitHub repository.

Pastikan:

```text
index.html
```

berada di root repository.

Cloudflare Pages akan deploy otomatis setelah commit/push.

Asset version V20:

```text
style.css?v=22
main.js?v=22
gallery.js?v=22
products-data.js?v=22
shop.js?v=22
```

Setelah deployment lakukan hard refresh jika browser masih menampilkan versi lama:

```text
Ctrl + Shift + R
```

## Guardrail

Jangan menambahkan harga/stok manual ke card produk kecuali ada proses sinkronisasi yang jelas. Tujuan V20 adalah menjaga website sebagai **katalog + gateway ke marketplace**, bukan membuat ecommerce checkout baru.

## V23 update
- Replaced AI-generated imagery on Beranda, Tentang, and Kontak with actual store/showroom photos supplied by the client.
- Home hero now uses the storefront photo.
- Only the latest seven client-supplied photos are used for these replacements.

## V24 — Actual Photo Deployment Fix
V24 overwrites the existing legacy image filenames (`hero-real.webp`, `about-real.webp`, `contact-real.webp`, and service images) with the client's latest actual store/showroom photos. Image URLs also include `?v=24`, HTML is served no-cache, and asset cache is reduced to 1 hour while the site remains under active development.


## V26 — Legacy Template Cleanup
The old, unused template image set has been removed after checking that none of those files are referenced by current HTML/CSS/JS. Current actual store/showroom photos, all 39 project-gallery files, Shopee product catalog data, logos, social icons, and WhatsApp assets remain untouched. See `DELETE-LEGACY-ASSETS.txt` for the exact remote GitHub deletion list.
