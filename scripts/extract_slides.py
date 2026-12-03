"""
Extract the text of the teacher's MAG slide decks (.pptx) into Markdown and JSON.

Usage (from the course folder or anywhere):
    pip install python-pptx
    python scripts/extract_slides.py "~/Documents/EAE/EAE Y3/Matematicas Aplicadas a la gestion" out/

Outputs, per deck:
    out/<deck>.md    slide-by-slide text (tables flattened with " | ")
    out/<deck>.json  [{ "slide": n, "label": "EJEMPLO RESUELTO 4", "title": "...", "lines": [...] }]
The "label" is the small uppercase eyebrow the teacher uses (EJEMPLO RESUELTO n, BLOQUE 1 · ..., CASO PRÁCTICO
EMPRESARIAL, UNA CURIOSIDAD, ANTES DE SEGUIR, PARA SABER MÁS, PRÁCTICA EN EL AULA, SÍNTESIS, APOYO VISUAL …),
detected from the first two text lines of each slide. Use it to map slides to site components (§3.1 of the handoff).
"""
import json, os, re, sys
from pathlib import Path
from pptx import Presentation

NOISE = {"We make", "it happen", "eae.es"}
LABELS = ("EJEMPLO RESUELTO", "APOYO VISUAL", "CASO PRÁCTICO", "UNA CURIOSIDAD", "SÍNTESIS", "PRÁCTICA EN EL AULA",
          "ANTES DE SEGUIR", "PARA SABER MÁS", "GRÁFICA", "PARA EMPEZAR", "Para empezar", "CIERRE", "APLICACIÓN PRÁCTICA",
          "CORRECCIÓN EN EL AULA", "CONSOLIDACIÓN", "INTRODUCCIÓN", "BLOQUE", "Bloque", "ANTES DE EMPEZAR",
          "EJERCICIOS PROPUESTOS")

def slide_lines(slide):
    out = []
    for shape in slide.shapes:
        if shape.has_text_frame:
            for para in shape.text_frame.paragraphs:
                t = "".join(r.text for r in para.runs).strip()
                if t and t not in NOISE and not re.fullmatch(r"\d+", t):
                    out.append(t)
        if getattr(shape, "has_table", False) and shape.has_table:
            for row in shape.table.rows:
                out.append(" | ".join(c.text.strip() for c in row.cells))
    return out

def label_title(lines):
    if len(lines) < 2:
        return "", (lines[0] if lines else "")
    a, b = lines[0], lines[1]
    if a.startswith(LABELS):
        return a, b
    if b.startswith(LABELS):
        return b, a
    return "", a

def main(src, dst):
    src, dst = Path(os.path.expanduser(src)), Path(dst)
    dst.mkdir(parents=True, exist_ok=True)
    for deck in sorted(src.rglob("*.pptx")):
        if deck.name.startswith("~$"):
            continue
        prs = Presentation(str(deck))
        data, md = [], [f"# {deck.stem}\n"]
        for i, s in enumerate(prs.slides, 1):
            lines = slide_lines(s)
            label, title = label_title(lines)
            data.append({"slide": i, "label": label, "title": title, "lines": lines})
            md.append(f"\n## Slide {i}" + (f" · {label}" if label else "") + f" — {title}\n")
            md.extend(f"- {l}" for l in lines)
        (dst / f"{deck.stem}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
        (dst / f"{deck.stem}.md").write_text("\n".join(md), encoding="utf-8")
        print(f"{deck.relative_to(src)}: {len(data)} slides")

if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
