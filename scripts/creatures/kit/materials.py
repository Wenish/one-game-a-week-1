"""
What things are made of: eight families, each with what the game's shader needs and how it is painted. Read by the
painter (`texture.py`) and explained in Documentation/CreatureArt/MATERIAL_LIBRARY.md. Vary a family with keywords on a
piece, such as `finish=dict(rough=0.4)`, instead of adding a new one.

  rough, metal   as in any PBR renderer        rim    how much pink and cyan light catches the edge, 0 to 1
  clear          0 to 1: flesh or glass you look into, with light inside
  light          how strongly light is painted into the color: 0 leaves it to the lamps
  cells          size of a brush stroke, in units       crisp   0 to 1, how hard the strokes' borders are
  edge           how bright worn edges and plate borders are     cavity   how dark hollows and gaps are
  gloss          strength of painted highlights, and `tight` how small they are
  shade, lit     what the color moves towards in shadow and in light
"""
PRESETS = {
    "hide":    dict(rough=0.62, metal=0.0, rim=0.55, clear=0.0, light=0.85, cells=0.075, crisp=0.55, edge=0.55, cavity=0.9, gloss=0.10, tight=14, shade=0x2A1B52, lit=0xF6D8EC),
    "ceramic": dict(rough=0.36, metal=0.0, rim=0.55, clear=0.0, light=0.80, cells=0.10, crisp=0.75, edge=0.75, cavity=0.9, gloss=0.50, tight=26, shade=0x3A0F46, lit=0xFFB4B0),
    "metal":   dict(rough=0.46, metal=0.55, rim=0.55, clear=0.0, light=1.0, cells=0.10, crisp=0.22, edge=1.15, cavity=1.0, gloss=0.40, tight=30, shade=0x2E1238, lit=0xFFCB94),
    "crystal": dict(rough=0.16, metal=0.0, rim=0.90, clear=0.35, light=0.80, cells=0.09, crisp=0.95, edge=1.00, cavity=0.5, gloss=0.60, tight=16, shade=0x2A1E8A, lit=0xF4E8FF),
    "jelly":   dict(rough=0.26, metal=0.0, rim=0.85, clear=1.0, light=0.55, cells=0.15, crisp=0.50, edge=1.10, cavity=0.25, gloss=0.12, tight=60, shade=0x2C1C86, lit=0xC8F4FF),
    "glow":    dict(rough=0.40, metal=0.0, rim=0.30, clear=0.0, light=0.45, cells=0.06, crisp=0.50, edge=0.60, cavity=0.3, gloss=0.0, tight=10, shade=0x7A1E8A, lit=0xFFFFFF, glow=1.0),
    "painted": dict(rough=0.78, metal=0.0, rim=0.40, clear=0.0, light=0.90, cells=0.085, crisp=0.70, edge=0.70, cavity=1.0, gloss=0.05, tight=10, shade=0x231A48, lit=0xF2D6E6),
    "energy":  dict(rough=0.50, metal=0.0, rim=0.90, clear=0.6, light=0.35, cells=0.12, crisp=0.40, edge=0.40, cavity=0.1, gloss=0.0, tight=10, shade=0x4A1E8A, lit=0xFFD0FF, glow=0.35),
    # an eye or a lens is a lamp with a dark rim, painted by its own rule in `texture.py`
    "eye":     dict(rough=0.10, metal=0.0, rim=0.30, clear=0.0, light=0.0, cells=0.05, crisp=0.5, edge=0.0, cavity=0.4, gloss=0.0, tight=30, shade=0x120C24, lit=0xFFFFFF, glow=1.0),
}
