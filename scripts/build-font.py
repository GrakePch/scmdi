"""Convert SCMDI's 24x24 SVG paths to a reproducible TrueType font."""

import json
import sys
from io import BytesIO

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont


def build(version, icons):
    cmap = {}
    glyphs = {".notdef": TTGlyphPen(None).glyph()}
    metrics = {".notdef": (1200, 0)}
    for icon in icons:
        name = icon["exportName"].removeprefix("scmdi")
        cmap[icon["codePoint"]] = name
        pen = TTGlyphPen(None)
        # 50 units per SVG pixel. Flip Y around a baseline at row 20.
        outline = TransformPen(Cu2QuPen(pen, 0.6), (50, 0, 0, -50, 0, 1000))
        parse_path(icon["path"], outline)
        glyphs[name] = pen.glyph()
        metrics[name] = (1200, min(x for x, _ in glyphs[name].coordinates))

    font = FontBuilder(1200, isTTF=True)
    font.setupGlyphOrder(list(glyphs))
    font.setupCharacterMap(cmap)
    font.setupGlyf(glyphs)
    font.setupHorizontalMetrics(metrics)
    font.setupHorizontalHeader(ascent=1000, descent=-200)
    font.setupNameTable({
        "familyName": "SCMDI",
        "styleName": "Regular",
        "fullName": "SCMDI",
        "psName": "SCMDI-Regular",
        "version": f"Version {version}",
        "description": "SCMDI SVG paths converted to TrueType. Includes artwork by Pictogrammers and contributors.",
        "vendorURL": "https://scmdi.grakepch.com",
        "licenseDescription": "Apache License, Version 2.0. See LICENSE for attribution.",
        "licenseInfoURL": "https://www.apache.org/licenses/LICENSE-2.0",
    })
    font.setupOS2(sTypoAscender=1000, sTypoDescender=-200, usWinAscent=1000, usWinDescent=200)
    font.setupPost()
    font.font.recalcTimestamp = False
    font.font["head"].created = font.font["head"].modified = 3786912000
    output = BytesIO()
    font.save(output)
    output.seek(0)
    if TTFont(output).getBestCmap() != cmap:
        raise ValueError("TrueType character map does not match the assigned code points")
    return output.getvalue()


if __name__ == "__main__":
    data = json.load(sys.stdin.buffer)
    sys.stdout.buffer.write(build(data["version"], data["icons"]))
