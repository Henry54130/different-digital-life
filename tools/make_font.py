#!/usr/bin/env python3
"""把思源宋體繁中裁成只含遊戲用到的字。用法：python3 tools/make_font.py NotoSerifTC.ttf（需要 fontTools）"""
import sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

if len(sys.argv) != 2:
    sys.exit(__doc__)
root = Path(__file__).resolve().parent.parent
text = "".join((root / f).read_text(encoding="utf-8") for f in ("index.html", "events.js", "rules.js", "app.js"))
chars = sorted({c for c in text if c.isprintable()} | {chr(i) for i in range(32, 127)})

font = TTFont(sys.argv[1])
if "fvar" in font:
    font = instantiateVariableFont(font, {"wght": 400})
missing = [c for c in chars if ord(c) not in font.getBestCmap()]
if missing:
    sys.exit("原始字體缺這些字：" + "".join(missing))
subsetter = subset.Subsetter()
subsetter.populate(text="".join(chars))
subsetter.subset(font)
font.flavor = "woff"
font.save(root / "font" / "serif.woff")
(root / "font" / "chars.txt").write_text("".join(chars), encoding="utf-8")
print(f"{len(chars)} 個字，{(root / 'font' / 'serif.woff').stat().st_size // 1024} KB")
