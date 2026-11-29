"""Figuras traducidas: dibuja las mismas figuras de figuras.py con el texto en inglés o portugués.

Todo texto de matplotlib pasa por Text.set_text; aquí se intercepta y se traduce con figuras/i18n/<idioma>.json.
Uso: python3 figuras_i18n.py recoger          (lista las cadenas en /tmp/figtextos.json)
     python3 figuras_i18n.py en [150 160 …]   (figuras/en/…)
     python3 figuras_i18n.py pt
"""
import json
import os
import re
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.text as mtext

AQUI = os.path.dirname(os.path.abspath(__file__))
FIG = os.path.join(AQUI, "..", "figuras")
modo = sys.argv[1]
temas = {int(x) for x in sys.argv[2:]}
VISTAS = []
DIC = {} if modo == "recoger" else json.load(open(os.path.join(FIG, "i18n", f"{modo}.json"), encoding="utf-8"))
_orig = mtext.Text.set_text
_NUM = re.compile(r"(\d),(\d)")


def traduce(s):
    if not isinstance(s, str) or not s.strip():
        return s
    if modo == "recoger":
        if re.search(r"[A-Za-zÁÉÍÓÚáéíóúñÑ]{2}", s) and s not in VISTAS:
            VISTAS.append(s)
        return s
    if s in DIC:
        return DIC[s]
    return _NUM.sub(r"\1.\2", s) if modo == "en" else s


def set_text(self, s):
    return _orig(self, traduce(s) if isinstance(s, str) else s)


mtext.Text.set_text = set_text

from diapositivas import DIAPOS, FIGS  # noqa: E402  (después del parche)
from diapositivas.diagramas import TEMAS as ESQUEMAS  # noqa: E402
from diapositivas.diagramas2 import EXTRA  # noqa: E402

trabajos = [(t, d["fig"]) for t, l in sorted(DIAPOS.items()) for d in l if d.get("fig")]
trabajos += [(t, "esquema") for t in ESQUEMAS] + list(EXTRA)
salida = os.path.join(FIG, modo)
if modo != "recoger":
    os.makedirs(salida, exist_ok=True)
for tema, nombre in trabajos:
    if temas and tema not in temas:
        continue
    fig = FIGS[(tema, nombre)]()
    if modo == "recoger":
        fig.canvas.draw()
    else:
        fig.savefig(os.path.join(salida, f"tema_{tema:03d}_{nombre}.png"), facecolor="white")
    plt.close(fig)
if modo == "recoger":
    json.dump(VISTAS, open("/tmp/figtextos.json", "w"), ensure_ascii=False, indent=0)
    print(len(VISTAS), "cadenas;", sum(len(s.split()) for s in VISTAS), "palabras")
else:
    print(len(trabajos), "figuras en", os.path.relpath(salida))
