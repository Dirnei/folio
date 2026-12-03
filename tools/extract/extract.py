"""One-time extraction of an existing application PDF into private/ (never committed).

Usage: python tools/extract/extract.py <application.pdf> [private/extract.json]

Writes private/extract/photo.jpg, signature.png and one PDF per certificate.
Which pages are certificates is read from a git-ignored config (default private/extract.json):

    {"photoPage": 1, "signaturePage": 3,
     "certificates": [{"pages": [7, 7], "name": "Urkunde.pdf"}, {"pages": [9, 10], "name": "Zeugnis.pdf"}]}

The text itself is transcribed into private/<name>.bewerbung.json separately.
"""
import json
import pathlib
import sys

import pymupdf

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "private" / "extract"



def largest_image(doc, page_no, min_aspect=None, max_aspect=None):
    best = None
    for img in doc[page_no - 1].get_images(full=True):
        xref, w, h = img[0], img[2], img[3]
        aspect = w / h
        if min_aspect and aspect < min_aspect or max_aspect and aspect > max_aspect:
            continue
        if not best or w * h > best[1] * best[2]:
            best = (xref, w, h)
    return best


def save_photo(doc, page):
    xref, _, _ = largest_image(doc, page, 0.9, 1.1)
    pix = pymupdf.Pixmap(doc, xref)
    if pix.alpha or pix.colorspace.n != 3:
        pix = pymupdf.Pixmap(pymupdf.csRGB, pymupdf.Pixmap(pix, 0) if pix.alpha else pix)
    path = OUT / "photo.jpg"
    path.write_bytes(pix.tobytes("jpg", jpg_quality=90))
    return path


def save_signature(doc, page):
    xref, _, _ = largest_image(doc, page, 2.0, 4.0)
    pix = pymupdf.Pixmap(doc, xref)
    if pix.alpha == 0:
        # Make near-white pixels transparent.
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix) if pix.colorspace.n != 3 else pix
        rgba = pymupdf.Pixmap(pix, 1)
        samples = bytearray(rgba.samples)
        for i in range(0, len(samples), 4):
            r, g, b = samples[i : i + 3]
            if min(r, g, b) > 225:
                samples[i + 3] = 0
        rgba = pymupdf.Pixmap(pymupdf.csRGB, rgba.width, rgba.height, bytes(samples), True)
        pix = rgba
    path = OUT / "signature.png"
    pix.save(path)
    return path


def save_certificates(doc, certificates):
    paths = []
    for cert in certificates:
        (first, last), name = cert["pages"], cert["name"]
        out = pymupdf.open()
        out.insert_pdf(doc, from_page=first - 1, to_page=last - 1)
        for page in out:
            page.clean_contents()  # drops resources the page does not use
        path = OUT / name
        out.save(path, garbage=4, deflate=True)
        paths.append(path)
    return paths


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = pathlib.Path(sys.argv[1])
    config = json.loads(pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else ROOT / "private" / "extract.json").read_text("utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(src)
    photo = save_photo(doc, config.get("photoPage", 1))
    signature = save_signature(doc, config.get("signaturePage", 1))
    for p in [photo, signature, *save_certificates(doc, config.get("certificates", []))]:
        print(p.relative_to(ROOT), p.stat().st_size)


if __name__ == "__main__":
    main()
