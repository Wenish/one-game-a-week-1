"""Alegreya Sans with lining figures: its default ones dip below the line, which reads badly in costs and scores.

    uv run --with fonttools --with brotli scripts/art/font.py <folder with latin-<weight>-normal.woff2> public/assets/font

The sources are fontsource's Latin subsets (https://fontsource.org/fonts/alegreya-sans), SIL Open Font License 1.1.
"""
import sys
from fontTools.ttLib import TTFont

source, out = sys.argv[1:3]
for weight in (500, 700, 800, 900):
    font = TTFont(f"{source}/latin-{weight}-normal.woff2")
    gsub = font["GSUB"].table
    swap = {}
    for record in gsub.FeatureList.FeatureRecord:
        if record.FeatureTag == "lnum":
            for index in record.Feature.LookupListIndex:
                for table in gsub.LookupList.Lookup[index].SubTable:
                    swap.update(getattr(table, "ExtSubTable", table).mapping)
    for table in font["cmap"].tables:
        for code in range(0x30, 0x3A):
            if code in table.cmap:
                table.cmap[code] = swap.get(table.cmap[code], table.cmap[code])
    font.flavor = "woff2"
    font.save(f"{out}/alegreya-sans-{weight}.woff2")
    print(weight, [font.getBestCmap()[code] for code in range(0x30, 0x3A)])
