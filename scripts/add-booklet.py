"""Turns a function's booklet PDF into the pages the site flips through.

    py scripts/add-booklet.py igv-b2b "C:/path/to/booklet.pdf"

Use the function's id from public/config.js, then run `npm run build`.
Needs: pip install pymupdf pillow
"""
import json, sys
from collections import Counter
from pathlib import Path
import pymupdf
from PIL import Image


def paragraphs(lines):
    """Joins wrapped lines, and starts a new paragraph after a sentence or for each item of a short list."""
    short = max(map(len, lines)) < 40
    out = [lines[0]]
    for prev, line in zip(lines, lines[1:]):
        item = short and line[0].isupper() and not line.isupper() and prev[-1] not in "&,"
        if prev[-1] in ".!?" or item:
            out.append(line)
        else:
            out[-1] += ("" if prev[-1] == "-" else " ") + line
    return out


def main(fid, pdf):
    root = Path(__file__).parent.parent
    out = root / "public" / "booklets" / fid
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("*.webp"):
        old.unlink()
    slides = []
    with pymupdf.open(pdf) as doc:
        for n, page in enumerate(doc, 1):
            zoom = 1080 / page.rect.height
            pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom))
            img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
            # Each slide becomes one open spread, so it is saved as a left and a right page.
            mid = img.width // 2
            img.crop((0, 0, mid, img.height)).save(out / f"{n:02}L.webp", quality=82)
            img.crop((mid, 0, mid * 2, img.height)).save(out / f"{n:02}R.webp", quality=82)
            blocks = [b for b in page.get_text("dict")["blocks"] if b.get("lines")]
            blocks.sort(key=lambda b: (round(b["bbox"][1] / 12), b["bbox"][0]))
            slides.append([[t for l in b["lines"] if (t := " ".join("".join(s["text"] for s in l["spans"]).split()))] for b in blocks])
    # A line repeated on many slides is only a running header.
    seen = Counter(t for s in slides for t in {l for b in s for l in b})
    keep = lambda t: seen[t] < max(3, len(slides) // 2)
    text = [[p for b in s if (ls := [l for l in b if keep(l)]) for p in paragraphs(ls)] for s in slides]
    # The site offers a booklet as soon as this file exists.
    (root / "src" / "booklets").mkdir(exist_ok=True)
    (root / "src" / "booklets" / f"{fid}.json").write_text(json.dumps(text, ensure_ascii=False, indent=1), encoding="utf-8")
    print(len(text), "slides saved to", out)


assert paragraphs(["Creative Writing, Editing &", "Proofreading", "Storytelling"]) == ["Creative Writing, Editing & Proofreading", "Storytelling"]
assert paragraphs(["Lead the team, ensuring timely delivery of high-", "quality visual content.", "Develop ideas."]) == ["Lead the team, ensuring timely delivery of high-quality visual content.", "Develop ideas."]
if __name__ == "__main__":
    main(*sys.argv[1:3])
