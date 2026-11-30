"""Versiones en inglés y portugués de los cuadernos (cuadernos/en, cuadernos/pt).

Las traducciones están en traducciones/<idioma>/tema_NNN.txt con el mismo formato que el volcado:
una cabecera «=== [i]» y debajo el texto completo de la celda i traducida («=» la deja igual). Las celdas que no aparecen
se copian tal cual (código sin texto para personas). traducciones/comun.txt traduce las celdas comunes
de la plantilla (texto idéntico en todos los cuadernos): bloques «@@ES», «@@EN», «@@PT».
Después se cambian los enlaces: figuras/ → figuras/<idioma>/, cuadernos/ → cuadernos/<idioma>/ y
la app con ?lang=<idioma>.

Uso: python3 traduce_cuaderno.py volcar 000        (celdas que faltan por traducir, en /tmp/vol_000.txt)
     python3 traduce_cuaderno.py en 000 010 …      (o «todos»)
"""
import glob
import json
import os
import re
import sys

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CUA = os.path.join(RAIZ, "cuadernos")
TRA = os.path.join(RAIZ, "traducciones")
REPO = "fborrasumh/bioestadistica"
APP = "https://fborrasumh.github.io/bioestadistica/"


def comun():
    ruta = os.path.join(TRA, "comun.txt")
    if not os.path.exists(ruta):
        return {}
    bloques = re.split(r"^@@(ES|EN|PT)\n", open(ruta, encoding="utf-8").read(), flags=re.M)[1:]
    d, es = {}, None
    for etiqueta, texto in zip(bloques[::2], bloques[1::2]):
        texto = texto.rstrip("\n")
        if etiqueta == "ES":
            es = texto
            d[es] = {}
        else:
            d[es][etiqueta.lower()] = texto
    return d


def leer(idioma, num):
    ruta = os.path.join(TRA, idioma, f"tema_{num}.txt")
    if not os.path.exists(ruta):
        return {}
    partes = re.split(r"^=== \[(\d+)\][^\n]*\n", open(ruta, encoding="utf-8").read(), flags=re.M)[1:]
    return {int(i): t.rstrip("\n") for i, t in zip(partes[::2], partes[1::2])}


TXT = {
    "en": ["Challenges for this topic in the app", "Practise what you have seen with the three missions of Topic {n} in the **Biostatistics** app. They count towards continuous assessment.",
           "Basic (no help)", "Clinical (with hints)", "Challenge (with AI assistant)", "Open the Topic {n} challenges in the app ↗",
           "Topic {n} · Biostatistics (1964) · Degree in Medicine"],
    "pt": ["Desafios deste tema na app", "Pratica o que viste com as três missões do Tema {n} na app **Bioestatística**. Contam para a avaliação contínua.",
           "Básica (sem ajuda)", "Clínica (com pistas)", "Desafio (com assistente de IA)", "Abrir os desafios do Tema {n} na app ↗",
           "Tema {n} · Bioestatística (1964) · Licenciatura em Medicina"],
}


def automatica(s, idioma):
    """Celdas de la plantilla con datos: los retos de la app (títulos traducidos en app/i18n) y el pie."""
    t = TXT[idioma]
    m = re.match(r"---\n\*Tema (\d+) · Bioestadística \(1964\) · Grado en Medicina", s)
    if m:
        return s.replace(m[0][5:], t[6].format(n=m[1]))
    if "Retos de este tema en la app" not in s:
        return None
    n = re.search(r"misiones del Tema (\d+)", s)[1]
    trx = json.load(open(os.path.join(RAIZ, "app", "i18n", "misiones.json"), encoding="utf-8"))
    k = 0 if idioma == "en" else 1
    titulos = [trx[x][k] for x in re.findall(r"^\d\. \*\*[^*]+\*\* (.+)$", s, flags=re.M)]
    enlace = re.search(r"<a href.*$", s, flags=re.S)[0]
    enlace = re.sub(r">Abrir los retos[^<]*<", ">" + t[5].format(n=n) + "<", enlace)
    return (f"## <font color='steelblue'>{t[0]}</font>\n\n{t[1].format(n=n)}\n\n"
            + "\n".join(f"{i + 1}. **{t[2 + i]}:** {x}" for i, x in enumerate(titulos)) + "\n\n" + enlace)


def fichero(num):
    return glob.glob(os.path.join(CUA, f"Tema_{num}_*.ipynb"))[0]


def con_texto(c):
    """¿Tiene la celda texto para personas que traducir?"""
    s = "".join(c["source"])
    if c["cell_type"] == "markdown":
        return bool(re.search(r"[A-Za-zÁÉÍÓÚáéíóúñÑ]{3}", s))
    if re.search(r"[áéíóúñÁÉÍÓÚÑ¿¡]", s):
        return True
    if re.search(r"#(?!@param)[^\n!]*[a-zA-Z]{3} [a-zA-Z]{2}", s):
        return True
    for m in list(re.finditer(r'"([^"\n]*)"', s)) + list(re.finditer(r"'([^'\n]*)'", s)):
        t = re.sub(r"\{[^}]*\}", "", m[1])
        if re.search(r"[A-Za-z]{3,}[:.,]|\s[A-Za-z]{3,}|[A-Za-z]{3,}\s", t):
            return True
    return False


def enlaces(s, idioma):
    s = re.sub(r"(raw\.githubusercontent\.com/%s/main/figuras/)(tema_)" % REPO, rf"\1{idioma}/\2", s)
    s = re.sub(r"(/%s/blob/main/cuadernos/)(Tema_)" % REPO, rf"\1{idioma}/\2", s)
    s = re.sub(r"(github\.com/%s/(?:tree|blob)/main/cuadernos)(?=[)\"'\s])" % REPO, rf"\1/{idioma}", s)
    s = re.sub(re.escape(APP) + r"(?!\?lang)(#[^\s)\"']*)?", lambda m: APP + f"?lang={idioma}" + (m[1] or ""), s)
    return s


def volcar(num):
    nb = json.load(open(fichero(num), encoding="utf-8"))
    hechas = {**{i: 1 for i in leer("en", num)}}
    cm = comun()
    out = []
    for i, c in enumerate(nb["cells"]):
        s = "".join(c["source"])
        if i in hechas or s in cm or not con_texto(c) or automatica(s, "en"):
            continue
        out.append(f"=== [{i}] {c['cell_type']}\n{s}")
    ruta = f"/tmp/vol_{num}.txt"
    open(ruta, "w", encoding="utf-8").write("\n".join(out) + "\n")
    print(ruta, len(out), "celdas,", sum(len(x.split()) for x in out), "palabras")


def traducir(idioma, num):
    origen = fichero(num)
    nb = json.load(open(origen, encoding="utf-8"))
    tr, cm = leer(idioma, num), comun()
    faltan = []
    for i, c in enumerate(nb["cells"]):
        s = "".join(c["source"])
        auto = automatica(s, idioma)
        if i in tr:
            s = s if tr[i] == "=" else tr[i]
        elif auto:
            s = auto
        elif s in cm and idioma in cm[s]:
            s = cm[s][idioma]
        elif con_texto(c):
            faltan.append(i)
        c["source"] = enlaces(s, idioma)
        if c["cell_type"] == "code":
            c["outputs"], c["execution_count"] = [], None
    nb.setdefault("metadata", {})["language_info"] = {"name": "python"}
    destino = os.path.join(CUA, idioma, os.path.basename(origen))
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    json.dump(nb, open(destino, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    open(destino, "a").write("\n")
    print(idioma, num, "sin traducir:", faltan or "ninguna")
    return faltan


if __name__ == "__main__":
    modo, nums = sys.argv[1], sys.argv[2:]
    if nums == ["todos"]:
        nums = sorted(re.search(r"Tema_(\d+)_", f)[1] for f in glob.glob(os.path.join(CUA, "Tema_*.ipynb")))
    for n in nums:
        volcar(n) if modo == "volcar" else traducir(modo, n)
