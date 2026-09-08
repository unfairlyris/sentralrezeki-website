#!/usr/bin/env python3
import base64, hashlib, io, json, lzma, pathlib, re, tarfile, sys
from xml.etree import ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parents[1]
LINKEDIN = "https://www.linkedin.com/company/sentral-rezeki-hardware"
PAYLOAD_SHA256 = "2e3b9e800b3b3b9e59062c2b39a3574ecd9bbfca49fbca3c52fcee10df0f04be"
BOOT = ROOT / ".v714"
TEMPLATES_B64 = (BOOT / "templates.b64").read_text(encoding="ascii").strip()
PAYLOAD_B64 = "".join(
    p.read_text(encoding="ascii").strip()
    for p in sorted(BOOT.glob("payload.part*"))
)

def decode_xz_b64(value: str) -> bytes:
    return lzma.decompress(base64.b64decode(value.encode("ascii")))

templates = json.loads(decode_xz_b64(TEMPLATES_B64).decode("utf-8"))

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
    text = re.sub(
        r'\s*<section class="contact-area-v74">.*?</section>\s*(?=</main>)',
        "\n",
        text,
        flags=re.S,
    )
    fam = family(path)
    footer = templates[fam]
    area = templates["area_root"] if fam == "root" else templates["area_nested"]
    text, count = re.subn(
        r'<footer class="footer">.*?</footer>',
        area + "\n" + footer,
        text,
        count=1,
        flags=re.S,
    )
    if count != 1:
        raise RuntimeError(f"Expected exactly one footer in {rel}, got {count}")
    path.write_text(text, encoding="utf-8", newline="")

def extract_payload() -> None:
    xz = base64.b64decode(PAYLOAD_B64.encode("ascii"))
    got = hashlib.sha256(xz).hexdigest()
    if got != PAYLOAD_SHA256:
        raise RuntimeError(f"Payload checksum mismatch: {got}")
    raw_tar = lzma.decompress(xz)
    with tarfile.open(fileobj=io.BytesIO(raw_tar), mode="r:") as tf:
        for member in tf.getmembers():
            target = (ROOT / member.name).resolve()
            if ROOT.resolve() not in target.parents and target != ROOT.resolve():
                raise RuntimeError(f"Unsafe payload path: {member.name}")
        tf.extractall(ROOT)

def qc() -> None:
    html = sorted(ROOT.rglob("*.html"))
    if len(html) != 713:
        raise RuntimeError(f"Expected 713 HTML files, got {len(html)}")
    bad = []
    for p in html:
        text = p.read_text(encoding="utf-8")
        if "style.css?v=41" not in text:
            bad.append(f"cache:{p.relative_to(ROOT)}")
        if text.count('class="site-service-area"') != 1:
            bad.append(f"service-area:{p.relative_to(ROOT)}")
        if text.count('https://www.linkedin.com/company/sentral-rezeki-hardware') < 1:
            bad.append(f"linkedin:{p.relative_to(ROOT)}")
    if bad:
        raise RuntimeError("HTML QC failed: " + ", ".join(bad[:20]))
    for name in ["sitemap.xml","sitemap-pages.xml","sitemap-guides.xml","sitemap-products.xml","sitemap-test.xml"]:
        ET.parse(ROOT / name)
    ns = {"sm":"http://www.sitemaps.org/schemas/sitemap/0.9"}
    pages = ET.parse(ROOT/"sitemap-pages.xml").getroot().findall("sm:url",ns)
    guides = ET.parse(ROOT/"sitemap-guides.xml").getroot().findall("sm:url",ns)
    products = ET.parse(ROOT/"sitemap-products.xml").getroot().findall("sm:url",ns)
    if (len(pages),len(guides),len(products)) != (18,7,685):
        raise RuntimeError(f"Unexpected sitemap split: {len(pages)}, {len(guides)}, {len(products)}")
    if (ROOT/"sr_v714_sitemap").exists():
        raise RuntimeError("Wrapper directory must not exist in repo root")
    print("V7.14 promotion QC PASS: 713 HTML; sitemap 18+7+685; XML valid.")

def main():
    html = sorted(ROOT.rglob("*.html"))
    if len(html) != 713:
        raise RuntimeError(f"Baseline does not contain 713 HTML files: {len(html)}")
    for p in html:
        transform_html(p)
    extract_payload()
    qc()

if __name__ == "__main__":
    main()
