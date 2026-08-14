# Sentral Rezeki Hardware — Project Handoff

> **Version:** V14 — Motion Simplification + Content & Asset Cleanup  
> **Domain:** `https://sentralrezeki.my.id`  
> **Stack:** HTML, CSS, Vanilla JavaScript, GSAP + ScrollTrigger (with native fallback)  
> **Deployment:** GitHub → Cloudflare Pages

## 1. Project Overview

Website company profile + katalog untuk **Sentral Rezeki Hardware (SR Hardware)**.

Positioning utama:

**Supplier • Aplikator • Subkontraktor Aluminium & Kaca**

Dua jalur layanan:
- **Beli Produk / Supply Produk** — hardware dan aksesori dijual terpisah.
- **Supply & Install** — pengadaan sekaligus pemasangan aluminium dan kaca.

Website bersifat static: tidak ada framework, backend, database, login, atau CMS.

## 2. Current Status

Sudah tersedia:
- 5 halaman responsive: Beranda, Tentang, Produk, Proyek, Kontak.
- 11 kategori produk.
- Portfolio / galeri proyek.
- 3 nomor WhatsApp Admin + modal pemilih Admin.
- Contact form → pesan WhatsApp.
- Alamat + Google Maps.
- SEO dasar, canonical, Open Graph, JSON-LD.
- `robots.txt`, `sitemap.xml`, `_headers`.
- Logo, favicon, dan WhatsApp icon yang sudah dioptimalkan.
- Satu bahasa animasi: **Smooth Fade-Up Reveal**.
- `prefers-reduced-motion` support.

Belum tersedia:
- CMS/admin dashboard.
- Database/login.
- Cart/checkout/payment.
- Inventory system.
- Backend email form.
- Analytics/Pixel.

## 3. Important V14 Motion Rule

V14 sengaja menghapus custom inertial/smooth-wheel scrolling dan scroll progress bar.

**Browser harus tetap memakai native scrolling.**

Seluruh scroll animation hanya menggunakan satu pola:

```text
opacity      : 0 → 1
translateY   : 30px → 0
duration     : 0.9s
ease         : power3.out
stagger      : 0.1s
repeat       : once
```

Hero berjalan otomatis saat halaman dibuka. Section lain berjalan satu kali ketika masuk viewport.

Primary engine:
- GSAP 3.15
- ScrollTrigger

Script dimuat melalui jsDelivr di setiap halaman. Jika dependency tersebut tidak tersedia, `js/main.js` otomatis menggunakan fallback:
- Web Animations API
- IntersectionObserver

Debug URL:
- `?motion=force` — paksa motion walau perangkat meminta reduced motion.
- `?motion=off` — matikan reveal.

**Jangan tambahkan:**
- custom wheel/inertial scroll;
- parallax;
- pinned section;
- horizontal scroll animation;
- bounce/rotation;
- reveal zoom/scale;
- scroll hijacking.

Hover diperbolehkan secara halus: `translateY(-4px)` atau image scale maksimal `1.03`.

## 4. Page Structure

| File | Fungsi |
|---|---|
| `index.html` | Beranda: hero, positioning, layanan, kategori, proses, CTA |
| `tentang.html` | Company profile |
| `produk.html` | Katalog 11 kategori produk |
| `proyek.html` | Galeri proyek |
| `contact.html` | Kontak, alamat, WhatsApp, inquiry form |

## 5. Folder Structure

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
```

Tidak ada npm/build step.

## 6. Business Data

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

Jika data di atas berubah, gunakan global search karena kontak/footer/SEO terduplikasi di beberapa file HTML.

## 7. Product Categories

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

## 8. Project Images — Important

Visual pada halaman `proyek.html` saat ini masih **representatif**. Jangan mengklaim visual tersebut sebagai dokumentasi pekerjaan asli SR Hardware.

File yang diprioritaskan untuk diganti dengan dokumentasi proyek asli:

```text
project-featured-real.webp
project-shower-real.webp
project-sliding-real.webp
project-folding-real.webp
project-railing-tangga-real.webp
project-railing-balkon-real.webp
project-handrailing-real.webp
project-kanopi-real.webp
```

Saat mengganti:
- gunakan WebP/JPG yang sudah dikompres;
- rasio ideal sekitar 3:2;
- target ±1200×800 px atau lebih;
- pertahankan `alt` text yang deskriptif;
- jangan ubah layout jika tidak diperlukan.

## 9. Optimized Brand Assets

V14 mengurangi ukuran file PNG brand tanpa mengubah nama file sehingga HTML lama tetap kompatibel.

```text
sr-hardware-logo.png          → header logo
sr-hardware-logo-footer.png   → footer logo
sr-hardware-mark.png          → compact mark / Open Graph image
favicon.png                   → favicon
whatsapp-logo.png             → floating WhatsApp CTA
```

Jangan stretch logo. Ubah container CSS jika perlu, bukan rasio gambar.

## 10. JavaScript Responsibilities

`js/main.js` menangani:
- mobile navigation;
- native anchor scrolling;
- Smooth Fade-Up Reveal;
- GSAP + ScrollTrigger integration;
- dependency-safe animation fallback;
- reduced motion;
- WhatsApp picker modal;
- focus trap modal;
- WhatsApp deeplink;
- contact form → WhatsApp;
- mobile floating WhatsApp clearance.

## 11. Design Guardrails

Pertahankan kecuali ada approval owner:
- struktur halaman;
- navy + orange branding;
- typography;
- responsive behavior;
- WhatsApp flow;
- contact form behavior;
- satu motion language Fade-Up Reveal.

Jangan menambah framework/backend hanya untuk perubahan visual sederhana.

## 12. Local Testing

Dari root project:

```bash
python3 -m http.server 8080
```

Buka:

```text
http://localhost:8080/
http://localhost:8080/tentang.html
http://localhost:8080/produk.html
http://localhost:8080/proyek.html
http://localhost:8080/contact.html
```

## 13. Deployment

Flow production:

```text
Edit file
↓
Commit / push ke GitHub
↓
Cloudflare Pages auto-deploy
↓
QA production
↓
sentralrezeki.my.id
```

`index.html` harus tetap berada di root deployment.

Jika browser/Cloudflare masih membaca CSS/JS lama, naikkan cache-buster secara konsisten di semua HTML:

```text
css/style.css?v=14
js/main.js?v=14
```

Contoh update berikutnya: `v=15`.

## 14. QA Checklist

- [ ] Desktop layout normal.
- [ ] Mobile layout normal.
- [ ] Tidak ada horizontal overflow.
- [ ] Mobile navigation bekerja.
- [ ] Semua local asset tampil.
- [ ] Hero Fade-Up berjalan saat load.
- [ ] Section Fade-Up berjalan saat scroll.
- [ ] Reveal hanya berjalan sekali.
- [ ] Native browser scroll tetap normal.
- [ ] Tidak ada custom wheel/inertia.
- [ ] Reduced motion aman.
- [ ] WhatsApp Admin 1 benar.
- [ ] WhatsApp Admin 2 benar.
- [ ] WhatsApp Admin 3 benar.
- [ ] Contact form bekerja.
- [ ] Email, alamat, Maps, dan domain benar.
- [ ] Canonical/OG/JSON-LD benar.
- [ ] Sitemap dan robots benar.
- [ ] Tidak ada broken CSS/JS/image.
- [ ] Foto proyek representatif belum diklaim sebagai proyek asli.

## 15. Recommended Next Steps

1. Ganti semua visual proyek representatif dengan dokumentasi asli SR Hardware.
2. Tambahkan dokumentasi proyek baru secara berkala.
3. Deploy dan QA di domain production.
4. Setup Google Search Console + submit sitemap.
5. Rapikan Google Business Profile.
6. Tambahkan analytics jika memang diperlukan.
7. Tambahkan halaman detail produk hanya jika katalog mulai besar.
8. Pertimbangkan CMS hanya ketika update static HTML sudah menjadi beban operasional.

---

### Quick Summary

```text
PROJECT     : Sentral Rezeki Hardware
VERSION     : V14
DOMAIN      : sentralrezeki.my.id
BUSINESS    : Supplier + Aplikator / Subkontraktor Aluminium & Kaca
STACK       : HTML / CSS / Vanilla JS / GSAP / ScrollTrigger
HOSTING     : GitHub → Cloudflare Pages
BACKEND     : None
FORM        : WhatsApp inquiry
PROJECT IMG : Representatif, menunggu foto proyek asli
MOTION      : Smooth Fade-Up Reveal only
SCROLL      : Native browser scroll
```
