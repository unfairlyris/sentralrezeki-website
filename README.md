# SR Hardware V18 — GitHub-Friendly Gallery

Production baseline untuk website Sentral Rezeki Hardware.

## Perubahan V18

- Galeri proyek tetap berisi **39 foto**.
- Struktur galeri disederhanakan dari dua file per foto (`thumbs/` + `full/`) menjadi **satu file WebP per foto**.
- Lightbox, next/previous, swipe mobile, deep-link `#foto-XX`, dan fitur Bagikan tetap bekerja.
- Foto gallery berada di `assets/images/gallery/project-01.webp` sampai `project-39.webp`.
- Placeholder SVG lama yang sudah tidak dipakai dihapus.
- Jumlah file project diturunkan agar bisa di-upload lebih mudah melalui GitHub Web.
- Cache asset dinaikkan ke `?v=18`.

## Struktur utama

```text
index.html
tentang.html
produk.html
proyek.html
contact.html
css/style.css
js/main.js
js/gallery.js
assets/images/gallery/project-01.webp ... project-39.webp
```

## Mengganti foto proyek

Untuk mengganti foto tanpa mengubah HTML, replace file dengan nama yang sama, misalnya:

```text
assets/images/gallery/project-12.webp
```

Pertahankan format WebP. Rasio portrait/landscape bebas; masonry akan mengikuti rasio asli gambar.

## Deploy

Upload **isi folder project**, bukan ZIP, ke repository GitHub. Pastikan `index.html` berada di root repository. Cloudflare Pages tetap menggunakan repository yang sama.

Jika setelah deploy browser menampilkan asset lama, lakukan hard refresh (`Ctrl + Shift + R`).
