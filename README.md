# Sentral Rezeki Hardware — Project Handoff

> **Version:** V6 — Motion Fixed  
> **Domain:** `https://sentralrezeki.my.id`  
> **Stack:** HTML, CSS, Vanilla JavaScript, GSAP + ScrollTrigger  
> **Deployment:** GitHub → Cloudflare Pages

## 1. Project Overview

Website ini adalah company profile + katalog untuk **Sentral Rezeki Hardware (SR Hardware)**. Posisi bisnis yang harus terlihat jelas di website:

**Supplier • Applicator • Subkontraktor Aluminium & Kaca**

Ada dua jalur layanan utama:
- **Beli Produk** — customer membeli hardware / aksesori saja.
- **Supply & Install** — SR Hardware menangani pengadaan sekaligus pemasangan.

Website sengaja dibuat sebagai **static website** agar ringan, cepat, mudah dipindahkan, dan dapat di-host di Cloudflare Pages tanpa backend.

Arah visual: modern, clean, architectural, premium, warna **navy + orange**, dan tidak menggunakan efek visual berlebihan. Layout awal terinspirasi dari `f4ster.co.id`, tetapi source code dan aset project dibuat terpisah.

## 2. Current Status

Sudah tersedia:
- 5 halaman responsive.
- Header + mobile navigation.
- 11 kategori produk.
- Portfolio / project page.
- Company profile.
- Contact page.
- 3 WhatsApp Admin.
- Contact form → WhatsApp inquiry.
- Alamat + Google Maps.
- SEO dasar, canonical, Open Graph, JSON-LD.
- `robots.txt`, `sitemap.xml`, `_headers`.
- Logo + favicon.
- Smooth Fade-Up Reveal menggunakan GSAP + ScrollTrigger.
- Fallback animation jika GSAP CDN gagal.
- `prefers-reduced-motion` support.

Belum tersedia:
- CMS / admin dashboard.
- Database / login.
- Shopping cart / checkout / payment.
- Inventory system.
- Email form backend.
- Analytics / Pixel.

**Catatan:** form Contact tidak mengirim email ke server. Submit form membuat pesan inquiry dan membuka pemilih WhatsApp Admin.

## 3. Page Structure

| File | Fungsi |
|---|---|
| `index.html` | Home: hero, positioning, layanan, kategori, proses, CTA |
| `tentang.html` | Company profile / Tentang |
| `produk.html` | Katalog 11 kategori produk |
| `proyek.html` | Portfolio / proyek |
| `contact.html` | Kontak, alamat, WhatsApp, inquiry form |

## 4. Folder Structure

```text
/
├── index.html
├── tentang.html
├── produk.html
├── proyek.html
├── contact.html
├── README.md
├── robots.txt
├── sitemap.xml
├── _headers
├── css/
│   └── style.css
├── js/
│   └── main.js
└── assets/
    └── images/
        ├── sr-hardware-logo.png
        ├── sr-hardware-mark.png
        ├── favicon.png
        ├── hero.svg
        ├── about.svg
        ├── contact.svg
        ├── service-product.svg
        ├── service-install.svg
        ├── product-01.svg ... product-11.svg
        └── project-01.svg ... project-08.svg
```

Tidak ada npm, framework, bundler, database, atau application build step.

## 5. Business Data

**Brand:** Sentral Rezeki Hardware / SR Hardware  
**Domain:** `https://sentralrezeki.my.id`  
**Email:** `sentralrezekihardware.id@gmail.com`

**WhatsApp:**
- Admin 1 — `+62 811-1017-471` → `628111017471`
- Admin 2 — `+62 851-7686-8665` → `6285176868665`
- Admin 3 — `+62 811-9888-928` → `628119888928`

**Alamat:**  
Jl. Raya Serpong No.10M, RT.4/RW.2, Pakulonan, Kec. Serpong Utara, Kota Tangerang Selatan, Banten 15325

**Google Maps:**  
`https://maps.app.goo.gl/vojqiMFSNpWoEtux9`

Jika data di atas berubah, gunakan **global search** karena contact/footer/SEO masih terduplikasi di beberapa file HTML.

## 6. Product Categories

1. Aksesori Pintu Kaca
2. Aksesori Shower Kamar Mandi
3. Aksesori Pintu Sliding
4. Aksesori Pintu Folding
5. Aksesori Pintu Kayu
6. Aksesori Pintu Aluminium
7. Aksesori Jendela
8. Aksesori Tangga Railing Kaca
9. Aksesori Railing Balkon Kaca
10. Aksesori Hand Railing
11. Aksesori Kanopi Kaca

### Placeholder Mapping

| File | Kategori |
|---|---|
| `product-01.svg` | Pintu Kaca |
| `product-02.svg` | Shower Kamar Mandi |
| `product-03.svg` | Pintu Sliding |
| `product-04.svg` | Pintu Folding |
| `product-05.svg` | Pintu Kayu |
| `product-06.svg` | Pintu Aluminium |
| `product-07.svg` | Jendela |
| `product-08.svg` | Tangga Railing Kaca |
| `product-09.svg` | Railing Balkon Kaca |
| `product-10.svg` | Hand Railing |
| `product-11.svg` | Kanopi Kaca |

## 7. Replacing Placeholder Images

Mayoritas foto masih placeholder dan sengaja dibiarkan untuk diganti dengan dokumentasi asli.

Rekomendasi:
- WebP lebih disarankan.
- JPG diperbolehkan.
- Rasio utama 3:2.
- Sekitar 1200×800 px atau lebih.
- Kompres sebelum upload.

Contoh:

```html
<!-- Before -->
<img src="assets/images/product-01.svg" alt="Aksesori Pintu Kaca">

<!-- After -->
<img src="assets/images/product-pintu-kaca.webp" alt="Aksesori Pintu Kaca">
```

Masukkan file baru ke `assets/images/` dan pertahankan `alt` text yang deskriptif.

## 8. Brand Assets

```text
assets/images/sr-hardware-logo.png  # logo horizontal header/footer
assets/images/sr-hardware-mark.png  # compact brand mark / OG image
assets/images/favicon.png           # browser favicon
```

Jangan membuat logo stretch. Jika proporsi logo berubah, sesuaikan CSS container, bukan memaksa rasio gambar.

## 9. CSS & Responsive Rules

Semua styling ada di:

```text
css/style.css
```

Breakpoint utama:

```css
@media (max-width: 960px)
@media (max-width: 640px)
```

Kecuali owner meminta perubahan desain, pertahankan:
- layout dan struktur utama;
- warna navy + orange;
- typography;
- responsive behavior;
- WhatsApp flow;
- Contact form behavior;
- motion language.

Hover cukup subtle: `translateY(-4px)` atau image scale maksimal sekitar `1.03`.

## 10. Motion System — Do Not Mix Styles

Seluruh website menggunakan satu bahasa animasi:

**Smooth Fade-Up Reveal**

```text
opacity      : 0 → 1
translateY   : 30px → 0
duration     : ±0.9s
ease         : power3.out
stagger      : ±0.08–0.10s
repeat       : once only
```

Engine utama:
- GSAP
- ScrollTrigger

Loaded di seluruh halaman:

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15/dist/ScrollTrigger.min.js"></script>
<script src="js/main.js?v=6"></script>
```

CSS memakai:

```html
<link rel="stylesheet" href="css/style.css?v=6">
```

Behavior:
- Hero/page hero reveal otomatis ketika first load.
- Section lain reveal ketika masuk viewport.
- Reveal hanya sekali.
- Animasi hanya memprioritaskan `transform` + `opacity`.
- `prefers-reduced-motion` dihormati.

Jika GSAP gagal dimuat, `main.js` fallback ke `IntersectionObserver` + Web Animations API agar konten tidak diam/invisible.

Untuk debugging motion saja:

```text
?motion=force
```

Contoh: `https://sentralrezeki.my.id/?motion=force`

Jangan tambahkan bounce, rotation, aggressive zoom, parallax, pinned section, horizontal-scroll animation, atau scroll hijacking tanpa approval.

## 11. JavaScript

Behavior utama ada di:

```text
js/main.js
```

File tersebut menangani:
- mobile navigation;
- Smooth Fade-Up Reveal;
- GSAP / ScrollTrigger;
- motion fallback;
- reduced motion;
- WhatsApp picker modal;
- WhatsApp deeplink;
- Contact form → WhatsApp inquiry;
- Escape key untuk menutup modal.

Nomor WhatsApp terdapat dalam HTML pada atribut/link seperti:

```html
data-wa-admin="628111017471"
href="https://wa.me/628111017471"
```

Jika nomor berubah, lakukan global search untuk semua nomor lama.

## 12. Contact Form Flow

```text
User submit form
      ↓
main.js generate inquiry message
      ↓
WhatsApp Admin picker
      ↓
Admin 1 / 2 / 3
      ↓
wa.me
```

Tidak ada data yang disimpan ke database dan tidak ada email API.

## 13. Global Data / Search Before Editing

Karena project pure static HTML, navbar/footer/modal/SEO belum memakai template shared component.

Setelah mengubah data bisnis, cari seluruh project untuk:

```text
sentralrezeki.my.id
sentralrezekihardware.id@gmail.com
628111017471
6285176868665
628119888928
Jl. Raya Serpong No.10M
```

Pastikan tidak ada data lama tertinggal di halaman atau JSON-LD.

## 14. SEO

Production domain diasumsikan:

```text
https://sentralrezeki.my.id
```

Sudah ada:
- page title;
- meta description;
- canonical;
- Open Graph;
- JSON-LD Organization / LocalBusiness;
- `robots.txt`;
- `sitemap.xml`.

Jika domain berubah, update semua canonical, Open Graph URL, JSON-LD URLs, `robots.txt`, dan `sitemap.xml`.

## 15. Run Locally

Tidak ada dependency install.

Dari root project:

```bash
python3 -m http.server 8080
```

Windows yang memiliki `py`:

```bash
py -m http.server 8080
```

Lalu buka:

```text
http://localhost:8080
```

Test semua halaman:

```text
/
/tentang.html
/produk.html
/proyek.html
/contact.html
```

## 16. Deployment

Flow yang digunakan:

```text
Project files
    ↓
GitHub repository
    ↓
Cloudflare Pages
    ↓
sentralrezeki.my.id
```

`index.html` harus berada di root deployment.

Website tidak memiliki application build process. Gunakan static/no-framework configuration di Cloudflare Pages dan arahkan output ke root tempat `index.html` berada.

Normal update flow:

```text
Edit → Commit → Push → Cloudflare auto-deploy → QA
```

Jika CSS/JS terbaru tidak terlihat karena cache, naikkan query version di **semua HTML** secara konsisten:

```text
?v=6 → ?v=7
```

Custom domain utama: `sentralrezeki.my.id`. Jika `www.sentralrezeki.my.id` dipakai, arahkan salah satu ke canonical domain agar tidak ada dua versi production.

## 17. QA Checklist

### Visual & responsive
- [ ] Desktop header benar.
- [ ] Mobile menu bekerja.
- [ ] Tidak ada horizontal overflow.
- [ ] Tidak ada text clipping.
- [ ] Logo tidak stretch.
- [ ] Layout benar di ±375px, tablet, desktop.

### Motion
- [ ] Hero fade-up saat load.
- [ ] Section fade-up saat masuk viewport.
- [ ] Card stagger kecil.
- [ ] Reveal berjalan satu kali.
- [ ] Tidak ada content tertinggal `opacity: 0`.
- [ ] Reduced motion tetap menampilkan konten.
- [ ] Website usable saat CDN GSAP gagal.

### Navigation & CTA
- [ ] Home, Tentang, Produk, Proyek, Contact.
- [ ] Floating WhatsApp membuka picker.
- [ ] Admin 1/2/3 membuka nomor benar.
- [ ] CTA membawa message context yang sesuai.
- [ ] Contact form menghasilkan inquiry WhatsApp.

### Business data
- [ ] Email benar.
- [ ] Alamat benar.
- [ ] Google Maps benar.
- [ ] Domain benar.
- [ ] JSON-LD tidak berisi data lama.

### Assets & SEO
- [ ] Tidak ada broken image/CSS/JS.
- [ ] Foto final sudah dikompres.
- [ ] Canonical URL benar.
- [ ] `sitemap.xml` benar.
- [ ] `robots.txt` benar.
- [ ] OG image dapat diakses.

## 18. Suggested Next Steps

1. Ganti placeholder dengan foto produk/proyek asli.
2. Review copy berdasarkan produk nyata yang dijual.
3. Isi portfolio dengan proyek asli jika boleh dipublikasikan.
4. Pastikan domain production aktif.
5. Submit sitemap ke Google Search Console.
6. Tambahkan analytics jika dibutuhkan.
7. Evaluasi halaman detail produk jika katalog makin besar.
8. Pertimbangkan CMS hanya jika update static sudah terlalu berat.

## 19. Handoff Principles

Project sengaja dibuat sederhana. Jangan menambah kompleksitas tanpa kebutuhan bisnis.

Prioritas yang harus dipertahankan:
1. Identitas SR Hardware.
2. Positioning supplier + applicator.
3. Performa ringan.
4. Mobile responsive.
5. WhatsApp sebagai conversion path utama.
6. Satu motion language: Smooth Fade-Up Reveal.
7. SEO tetap valid.
8. Owner mudah mengganti foto/konten.

Refactor ke framework/static-site generator boleh diusulkan jika project berkembang, tetapi jangan dilakukan tanpa approval.

## 20. Security

Repository ini tidak membutuhkan password, token GitHub, token Cloudflare, API key, atau credential domain di source code.

Jika di masa depan ada secrets:
- jangan hard-code ke HTML/JS frontend;
- jangan commit `.env`;
- gunakan environment variables / secret manager hosting.

## Quick Handoff Summary

```text
PROJECT     : Sentral Rezeki Hardware Website
VERSION     : V6 — Motion Fixed
DOMAIN      : sentralrezeki.my.id
TYPE        : Static company profile + product catalogue
BUSINESS    : Supplier + Applicator / Subkontraktor Aluminium & Kaca
STACK       : HTML / CSS / Vanilla JS / GSAP / ScrollTrigger
HOSTING     : GitHub → Cloudflare Pages
IMAGES      : Mostly placeholders
BACKEND     : None
FORM        : WhatsApp inquiry (not email backend)
PRIMARY CTA : WhatsApp Admin selector
MOTION      : Smooth Fade-Up Reveal only
```

**Untuk developer berikutnya:** baca bagian Motion System, Global Data, Deployment, dan QA Checklist sebelum melakukan perubahan.
