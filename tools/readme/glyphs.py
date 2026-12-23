"""Turns the letters used in the README drawings into outlines (data/glyphs.json).

The drawings are images, and an image on GitHub cannot load a font. With outlines the
text looks the same in every browser, and the daily job needs neither fonts nor Python.
Run it only when a new character or typeface is needed:

    python tools/readme/glyphs.py ../RVPers/public/fonts C:/Windows/Fonts/CascadiaMono.ttf
"""
import json
import sys
from pathlib import Path

from fontTools.misc.transform import Transform
from fontTools.pens.basePen import BasePen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

FONTS, MONO = Path(sys.argv[1]), Path(sys.argv[2])
ASCII = ''.join(map(chr, range(32, 127)))
CHARS = ASCII + 'ăâîșțĂÂÎȘȚéàü’‘“”„…–·×€'


class Relative(BasePen):
    """Shortest path data: whole numbers, relative commands."""

    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.out, self.at, self.last = [], (0, 0), ''

    def put(self, command, *points):
        numbers = [n for p in points for n in p]
        text = ''
        for i, n in enumerate(numbers):
            text += str(n) if n < 0 or not i else f' {n}'
        if command == self.last and command != 'm':
            text = text if text[0] == '-' else ' ' + text
        else:
            text = command + text
        self.out.append(text)
        self.last = command

    def to(self, p):
        p = (round(p[0]), round(p[1]))
        return p, (p[0] - self.at[0], p[1] - self.at[1])

    def _moveTo(self, p):
        q, d = self.to(p)
        self.out.append(f'M{q[0]}{"" if q[1] < 0 else " "}{q[1]}')
        self.at, self.last = q, 'M'

    def _lineTo(self, p):
        q, d = self.to(p)
        if d == (0, 0):
            return
        if not d[1]:
            self.put('h', (d[0],))
        elif not d[0]:
            self.put('v', (d[1],))
        else:
            self.put('l', d)
        self.at = q

    def _qCurveToOne(self, a, p):
        _, c = self.to(a)
        q, d = self.to(p)
        self.put('q', c, d)
        self.at = q

    def _curveToOne(self, a, b, p):
        _, c = self.to(a)
        _, e = self.to(b)
        q, d = self.to(p)
        self.put('c', c, e, d)
        self.at = q

    def _closePath(self):
        self.out.append('z')
        self.last = 'z'


def kerning(font, names):
    """Horizontal pair adjustments of the kern feature, for the glyphs we keep."""
    if 'GPOS' not in font:
        return {}
    table = font['GPOS'].table
    wanted = {i for r in table.FeatureList.FeatureRecord if r.FeatureTag == 'kern' for i in r.Feature.LookupListIndex}
    pairs = {}
    for index in sorted(wanted):
        done = set()
        for sub in table.LookupList.Lookup[index].SubTable:
            sub = getattr(sub, 'ExtSubTable', sub)
            if sub.LookupType != 2:
                continue
            for order, left in enumerate(sub.Coverage.glyphs):
                if left not in names:
                    continue
                if sub.Format == 1:
                    for r in sub.PairSet[order].PairValueRecord:
                        key = (left, r.SecondGlyph)
                        if r.SecondGlyph in names and key not in done:
                            done.add(key)
                            pairs[key] = pairs.get(key, 0) + (getattr(r.Value1, 'XAdvance', 0) or 0 if r.Value1 else 0)
                else:
                    row = sub.Class1Record[sub.ClassDef1.classDefs.get(left, 0)].Class2Record
                    for right in names:
                        key = (left, right)
                        if key in done:
                            continue
                        value = row[sub.ClassDef2.classDefs.get(right, 0)].Value1
                        done.add(key)
                        pairs[key] = pairs.get(key, 0) + (getattr(value, 'XAdvance', 0) or 0 if value else 0)
    return {k: v for k, v in pairs.items() if v}


def outlines(path, chars, weight=None):
    font = TTFont(path)
    if 'fvar' in font:
        font = instancer.instantiateVariableFont(font, {'wght': weight} if weight else {a.axisTag: a.defaultValue for a in font['fvar'].axes})
    cmap, glyphs, k = font.getBestCmap(), font.getGlyphSet(), 1000 / font['head'].unitsPerEm
    chars = [c for c in dict.fromkeys(chars) if ord(c) in cmap]
    names = {}
    for c in chars:
        names.setdefault(cmap[ord(c)], []).append(c)
    out = {}
    for c in chars:
        pen = Relative(glyphs)
        glyphs[cmap[ord(c)]].draw(TransformPen(pen, Transform(k, 0, 0, -k, 0, 0)))
        out[c] = [round(glyphs[cmap[ord(c)]].width * k), ''.join(pen.out)]
    pairs = {a + b: round(v * k) for (l, r), v in kerning(font, set(names)).items() for a in names[l] for b in names[r] if round(v * k)}
    os2 = font['OS/2']
    return {'cap': round((getattr(os2, 'sCapHeight', 0) or 700) * k), 'x': round((getattr(os2, 'sxHeight', 0) or 500) * k), 'g': out, 'k': pairs}


result = {
    'title': outlines(FONTS / 'besley.woff2', CHARS, 900),
    'text': outlines(FONTS / 'schibsted.woff2', CHARS, 400),
    'medium': outlines(FONTS / 'schibsted.woff2', CHARS, 500),
    'bold': outlines(FONTS / 'schibsted.woff2', CHARS, 700),
    'name': outlines(FONTS / 'nume.woff2', 'RobertVind-Gardoș'),
    'code': outlines(MONO, ASCII + '…'),
}
target = Path(__file__).parent / 'data' / 'glyphs.json'
target.write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':')), encoding='utf-8', newline='\n')
for name, f in result.items():
    print(name, len(f['g']), 'letters', len(f['k']), 'pairs', 'cap', f['cap'], 'x', f['x'])
print(target.stat().st_size // 1024, 'KB')
