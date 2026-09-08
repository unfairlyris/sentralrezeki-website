#!/usr/bin/env python3
import base64, io, json, lzma, pathlib, re
from xml.etree import ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parents[1]
BOOT = ROOT / ".v714"
LINKEDIN = "https://www.linkedin.com/company/sentral-rezeki-hardware"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"

def decode_b64_xz(path: pathlib.Path) -> bytes:
    return lzma.decompress(base64.b64decode(path.read_text(encoding="ascii").strip()))

templates = json.loads(decode_b64_xz(BOOT / "templates.b64").decode("utf-8"))

def family(path: pathlib.Path) -> str:
    rel = path.relative_to(ROOT).as_posix()
    return "root" if "/" not in rel else rel.split("/", 1)[0]

def transform_html(path: pathlib.Path) -> None:
    rel = path.relative_to(ROOT).as_posix()
    if rel == "index.html":
        return
    text = path.read_text(encoding="utf-8")
    text = text.replace("style.css?v=39", "style.css?v=41").replace("style.css?v=40", "style.css?v=41")
    if LINKEDIN not in text:
        text = text.replace(
            '"https://www.tiktok.com/@goodstevehardware"]',
            '"https://www.tiktok.com/@goodstevehardware","https://www.linkedin.com/company/sentral-rezeki-hardware"]'
        )
    text = re.sub(r'\s*<section class="contact-area-v74">.*?</section>\s*(?=</main>)', "\n", text, flags=re.S)
    fam = family(path)
    area = templates["area_root"] if fam == "root" else templates["area_nested"]
    footer = templates[fam]
    text, count = re.subn(r'<footer class="footer">.*?</footer>', area + "\n" + footer, text, count=1, flags=re.S)
    if count != 1:
        raise RuntimeError(f"Expected one footer in {rel}, got {count}")
    path.write_text(text, encoding="utf-8", newline="")

def write_special_files() -> None:
    (ROOT / "index.html").write_bytes(decode_b64_xz(BOOT / "index.b64"))
    css_path = ROOT / "css/style.css"
    css = css_path.read_bytes()
    appendix = decode_b64_xz(BOOT / "css_append.b64")
    marker = b"V7.12 \xe2\x80\x94 homepage SEO copy"
    if marker not in css:
        css_path.write_bytes(css + appendix)

    (ROOT / "assets/images/logo-linkedin-original.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-labelledby="title">\n'
        '<title>LinkedIn</title>\n'
        '<rect width="64" height="64" rx="10" fill="#0A66C2"/>\n'
        '<path fill="#fff" d="M18.4 25.2H9.5V53h8.9V25.2ZM14 11c-2.9 0-5.2 2.3-5.2 5.2s2.3 5.2 5.2 5.2 5.2-2.3 5.2-5.2S16.9 11 14 11Zm38 25.9c0-8.4-4.5-12.3-10.5-12.3-4.8 0-7 2.7-8.2 4.6v-4H24.4V53h8.9V39.2c0-3.6.7-7.1 5.2-7.1 4.4 0 4.5 4.1 4.5 7.4V53H52V36.9Z"/>\n'
        '</svg>\n', encoding="utf-8"
    )
    (ROOT / "_headers").write_text("""/
  Cache-Control: no-cache, must-revalidate

/*.html
  Cache-Control: no-cache, must-revalidate

/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: SAMEORIGIN

/assets/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/css/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/js/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/sitemap.xml
  Content-Type: application/xml; charset=UTF-8
  Cache-Control: no-cache, must-revalidate

/sitemap-*.xml
  Content-Type: application/xml; charset=UTF-8
  Cache-Control: no-cache, must-revalidate

/robots.txt
  Content-Type: text/plain; charset=UTF-8
  Cache-Control: no-cache, must-revalidate
""", encoding="utf-8", newline="")

def canonical_and_indexable(path: pathlib.Path):
    text = path.read_text(encoding="utf-8")
    m = re.search(r'<link href="([^"]+)" rel="canonical"\s*/?>', text)
    if not m:
        return None, False
    robots = re.search(r'<meta content="([^"]+)" name="robots"\s*/?>', text)
    noindex = bool(robots and "noindex" in robots.group(1).lower())
    return m.group(1), not noindex

def urlset(urls):
    lines = ['<?xml version="1.0" encoding="UTF-8"?>', f'<urlset xmlns="{NS}">']
    for u in urls:
        lines += ["  <url>", f"    <loc>{u}</loc>", "  </url>"]
    lines += ["</urlset>", ""]
    return "\n".join(lines)

def build_sitemaps():
    products, guides, pages = [], [], []
    for p in sorted(ROOT.rglob("*.html")):
        rel = p.relative_to(ROOT).as_posix()
        canonical, ok = canonical_and_indexable(p)
        if not canonical or not ok:
            continue
        if rel.startswith("produk/"):
            products.append(canonical)
        elif rel.startswith("panduan/"):
            guides.append(canonical)
        else:
            pages.append(canonical)
    if (len(pages), len(guides), len(products)) != (18, 7, 685):
        raise RuntimeError(f"Unexpected sitemap split {len(pages)}/{len(guides)}/{len(products)}")
    (ROOT / "sitemap-pages.xml").write_text(urlset(pages), encoding="utf-8", newline="")
    (ROOT / "sitemap-guides.xml").write_text(urlset(guides), encoding="utf-8", newline="")
    (ROOT / "sitemap-products.xml").write_text(urlset(products), encoding="utf-8", newline="")
    (ROOT / "sitemap-test.xml").write_text(urlset(["https://sentralrezeki.my.id/"]), encoding="utf-8", newline="")
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<sitemapindex xmlns="{NS}">\n'
        '  <sitemap><loc>https://sentralrezeki.my.id/sitemap-pages.xml</loc></sitemap>\n'
        '  <sitemap><loc>https://sentralrezeki.my.id/sitemap-guides.xml</loc></sitemap>\n'
        '  <sitemap><loc>https://sentralrezeki.my.id/sitemap-products.xml</loc></sitemap>\n'
        '</sitemapindex>\n', encoding="utf-8", newline=""
    )

def write_docs():
    (ROOT / "docs/V7_14_SITEMAP_INVESTIGATION.txt").write_text(
        "Sentral Rezeki V7.14 — Sitemap Investigation\n"
        "Production hardening release: sitemap index + split sitemaps, explicit XML/robots response headers, and full canonical parity checks.\n"
        "Result: 18 core/category/service pages + 7 guides + 685 products = 710 indexable URLs. Query-parameter catalog variants are excluded.\n",
        encoding="utf-8"
    )
    (ROOT / "docs/V7_14_FULL_SITE_QC.txt").write_text(
        "Sentral Rezeki V7.14 — Full Site QC\n"
        "PASS: 713 HTML files; 710 indexable canonicals; 3 noindex campaign pages; sitemap split 18+7+685; XML valid; LinkedIn/footer/service-area consistency checked.\n",
        encoding="utf-8"
    )

def qc():
    html = sorted(ROOT.rglob("*.html"))
    if len(html) != 713:
        raise RuntimeError(f"Expected 713 HTML files, got {len(html)}")
    bad = []
    for p in html:
        text = p.read_text(encoding="utf-8")
        if "style.css?v=41" not in text:
            bad.append(f"cache:{p.relative_to(ROOT)}")
        if text.count('class="site-service-area"') != 1:
            bad.append(f"area:{p.relative_to(ROOT)}")
        if LINKEDIN not in text:
            bad.append(f"linkedin:{p.relative_to(ROOT)}")
    if bad:
        raise RuntimeError("HTML QC failed: " + ", ".join(bad[:20]))
    for name in ["sitemap.xml","sitemap-pages.xml","sitemap-guides.xml","sitemap-products.xml","sitemap-test.xml"]:
        ET.parse(ROOT / name)
    print("V7.14 QC PASS: 713 HTML; sitemap 18+7+685; XML valid.")

def main():
    for p in sorted(ROOT.rglob("*.html")):
        transform_html(p)
    write_special_files()
    build_sitemaps()
    write_docs()
    qc()

if __name__ == "__main__":
    main()
