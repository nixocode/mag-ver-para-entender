"""Small fonts with the maths characters that the latin subsets of the site leave out: exponents, subscripts, operators.
Usage: python mates-font.py <folder with serif.ttf, sans.ttf, mono.ttf, mono-600.ttf, mono-Medium.ttf, mono-Bold.ttf> <out folder>
Sources (SIL Open Font License 1.1): github.com/google/fonts, ofl/sourceserif4, ofl/ibmplexsans and ofl/ibmplexmono.
The missing exponents (minus, plus, n, x...) are the same letters of each font, scaled like its own exponents."""
import sys
from fontTools import subset
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SUP = {'⁰': '0', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '−', '⁺': '+', 'ⁿ': 'n', 'ˣ': 'x', 'ᵀ': 'T', 'ᵐ': 'm', 'ᵘ': 'u', 'ᵇ': 'b'}
SUB = {**{chr(0x2080 + i): str(i) for i in range(10)}, '₊': '+', '₋': '−', 'ₓ': 'x', 'ᵧ': 'y', 'ₐ': 'a', 'ᵢ': 'i', 'ⱼ': 'j', 'ₙ': 'n'}
OPS = '→←↔↗↘∫∞√≈∂≤≥≠∑ΔΣλ′″−'


def caja(font, name):
    gs = font.getGlyphSet(); p = BoundsPen(gs); gs[name].draw(p); return p.bounds


def hazla(src, fuerte, out, familia, peso):
    """src: the static font; fuerte: a slightly bolder one, so that the scaled letters do not look thin."""
    cm = src.getBestCmap(); mono = src['post'].isFixedPitch
    nuevos = {}
    for tabla, cuatro in ((SUP, '⁴'), (SUB, '₄')):
        a, b = caja(src, cm[ord('4')]), caja(src, cm[ord(cuatro)]); k = (b[3] - b[1]) / (a[3] - a[1]); dy = b[1] - a[1] * k
        for c, base in tabla.items():
            if ord(c) in cm: continue
            fcm = fuerte.getBestCmap(); g = fcm[ord(base)]; gs = fuerte.getGlyphSet(); an = fuerte['hmtx'][g][0]
            rec = DecomposingRecordingPen(gs); gs[g].draw(rec)
            ancho = an if mono else round(an * k); dx = (an - an * k) / 2 if mono else 0
            y = dy
            pen = TTGlyphPen(None); rec.replay(TransformPen(pen, (k, 0, 0, k, dx, y))); nuevos[c] = (pen.glyph(), ancho)
    orden = src.getGlyphOrder(); glyf, hmtx = src['glyf'], src['hmtx']
    for c, (gl, ancho) in nuevos.items():
        n = f'mates{ord(c):04X}'; src.setGlyphOrder(src.getGlyphOrder() + [n]) if n not in src.getGlyphOrder() else None
        glyf.glyphs[n] = gl; glyf.glyphOrder = src.getGlyphOrder(); gl.recalcBounds(glyf); hmtx.metrics[n] = (ancho, getattr(gl, 'xMin', 0) or 0)
        for t in src['cmap'].tables:
            if t.isUnicode(): t.cmap[ord(c)] = n
    src['maxp'].numGlyphs = len(src.getGlyphOrder())
    o = subset.Options(); o.layout_features = []; o.hinting = False; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.flavor = 'woff2'; o.notdef_outline = False; o.drop_tables += ['STAT', 'DSIG', 'GPOS', 'GSUB', 'GDEF', 'gasp']
    s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in [*SUP, *SUB, *OPS] if ord(c) in src.getBestCmap()]); s.subset(src)
    for r in list(src['name'].names): # the modified fonts do not use the reserved names
        v = {1: familia, 2: 'Regular' if peso < 600 else 'SemiBold', 3: f'{familia} {peso}', 4: f'{familia} {peso}', 6: f'{familia.replace(" ", "")}-{peso}'}.get(r.nameID)
        if v: src['name'].setName(v, r.nameID, r.platformID, r.platEncID, r.langID)
    src.flavor = 'woff2'; src.save(out); return ''.join(sorted(chr(c) for c in src.getBestCmap()))


if __name__ == '__main__':
    ent, sal = sys.argv[1:3]
    var = lambda f, **ejes: instantiateVariableFont(TTFont(f'{ent}/{f}.ttf'), ejes)
    print(hazla(var('serif', wght=400, opsz=16), var('serif', wght=520, opsz=8), f'{sal}/mates-serif-400.woff2', 'Mates Serif', 400))
    print(hazla(var('serif', wght=600, opsz=16), var('serif', wght=720, opsz=8), f'{sal}/mates-serif-600.woff2', 'Mates Serif', 600))
    print(hazla(var('sans', wght=400, wdth=100), var('sans', wght=500, wdth=100), f'{sal}/mates-sans-400.woff2', 'Mates Sans', 400))
    print(hazla(var('sans', wght=600, wdth=100), var('sans', wght=700, wdth=100), f'{sal}/mates-sans-600.woff2', 'Mates Sans', 600))
    print(hazla(TTFont(f'{ent}/mono.ttf'), TTFont(f'{ent}/mono-Medium.ttf'), f'{sal}/mates-mono-400.woff2', 'Mates Mono', 400))
    print(hazla(TTFont(f'{ent}/mono-600.ttf'), TTFont(f'{ent}/mono-Bold.ttf'), f'{sal}/mates-mono-600.woff2', 'Mates Mono', 600))
