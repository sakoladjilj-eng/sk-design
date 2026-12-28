#!/usr/bin/env python3
"""Fabrique la petite police « SK Acier » : les symboles des nuances d'acier des plans chinois.

Caractères utilisés (assez proches pour rester lisibles si la police manque) :
  U+23C0  HRB400 : cercle, deux traits verticaux, barre dessous   (vu dans 16G101-1, p. 50 et 54)
  U+23C2  HRB335 : cercle, un trait vertical, barre dessous       (forme à vérifier sur la norme)
  U+23C1  HRB500 : cercle, deux traits, barre dessus et dessous   (forme à vérifier sur la norme)
HPB300 garde la lettre Φ, présente dans toutes les polices.

Usage : python3 police.py sortie.ttf      (le module l'emploie telle quelle, en base64)
"""
import math, sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

UPM, W = 1000, 700
CX, CY, R, E = 350, 356, 280, 58          # centre, rayon, épaisseur du trait


def cercle(p, r, sens):
    n = 8
    k = r / math.cos(math.pi / n)
    pts = [(CX + r * math.cos(2 * math.pi * i / n), CY + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
    ctl = [(CX + k * math.cos(2 * math.pi * (i + .5) / n), CY + k * math.sin(2 * math.pi * (i + .5) / n)) for i in range(n)]
    suite = [(ctl[i], pts[(i + 1) % n]) for i in range(n)]
    if sens < 0:
        suite = [(ctl[n - 1 - i], pts[n - 1 - i]) for i in range(n)]
    p.moveTo(tuple(map(round, pts[0])))
    for c, q in suite:
        p.qCurveTo(tuple(map(round, c)), tuple(map(round, q)))
    p.closePath()


def rect(p, x0, y0, x1, y1):
    p.moveTo((x0, y0)); p.lineTo((x0, y1)); p.lineTo((x1, y1)); p.lineTo((x1, y0)); p.closePath()


def glyphe(traits, haut, bas):
    p = TTGlyphPen(None)
    cercle(p, R, -1); cercle(p, R - E, 1)
    y0 = 0 if bas else CY - R - 75
    y1 = 742
    for dx in ([0] if traits == 1 else [-84, 84]):
        rect(p, CX + dx - 26, y0, CX + dx + 26, y1)
    if bas:
        rect(p, 65, 0, W - 65, 58)
    if haut:
        rect(p, 65, 742 - 58, W - 65, 742)
    return p.glyph()


def vide():
    p = TTGlyphPen(None); rect(p, 80, 0, 580, 700); rect(p, 130, 50, 530, 650); return p.glyph()


G = {'.notdef': vide(), 'hrb400': glyphe(2, 0, 1), 'hrb335': glyphe(1, 0, 1), 'hrb500': glyphe(2, 1, 1)}
fb = FontBuilder(UPM, isTTF=True)
fb.setupGlyphOrder(list(G))
fb.setupCharacterMap({0x23C0: 'hrb400', 0x23C2: 'hrb335', 0x23C1: 'hrb500'})
fb.setupGlyf(G)
fb.setupHorizontalMetrics({k: (W, fb.font['glyf'][k].xMin) for k in G})   # le départ du tracé, sinon le signe glisse à gauche
fb.setupHorizontalHeader(ascent=900, descent=-220)
fb.setupNameTable({'familyName': 'SK Acier', 'styleName': 'Regular'})
fb.setupOS2(fsType=0, sTypoAscender=900, sTypoDescender=-220, usWinAscent=900, usWinDescent=220)   # fsType=0 : police libre, sinon Word et LibreOffice refusent de l'utiliser
fb.setupPost()
fb.font['head'].created = fb.font['head'].modified = 3849984000   # date fixe : même fichier à chaque fois
fb.font.recalcTimestamp = False
fb.save(sys.argv[1])
