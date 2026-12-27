#!/usr/bin/env python3
"""Genera las infografías de Bioestadística (1964).

  contenido/*.txt  mapas, relaciones, diagramas y conexiones (redactados para la infografía)
  fuente/<idioma>/ texto de los cuadernos: de aquí salen, literales, definiciones (@n),
                   ideas clave y errores frecuentes
Uso: python3 generar.py          genera temas/*.html e index.html
     python3 generar.py --check  solo valida
"""
import html, json, re, sys
from pathlib import Path

AQUI = Path(__file__).parent
IDI = ('es', 'en', 'pt')
MODS = [
    (0, 0, ('Antes de empezar', 'Before you start', 'Antes de começar')),
    (10, 40, ('Módulo 1. Descubriendo Python', 'Module 1. Discovering Python', 'Módulo 1. Descobrindo Python')),
    (50, 80, ('Módulo 2. Programando con IA', 'Module 2. Programming with AI', 'Módulo 2. Programar com IA')),
    (90, 130, ('Módulo 3. Procesado inicial de datos', 'Module 3. Initial data processing', 'Módulo 3. Processamento inicial de dados')),
    (140, 190, ('Módulo 4. Probabilidad', 'Module 4. Probability', 'Módulo 4. Probabilidade')),
    (200, 300, ('Módulo 5. Generalización de conclusiones', 'Module 5. Generalising conclusions', 'Módulo 5. Generalização de conclusões')),
]
avisos = []


# ── texto → HTML ──
def frac(s):
    """{a//b} → fracción apilada; r{…} → raíz. Admite anidamiento."""
    pat = re.compile(r'(r?)\{([^{}]*)\}')
    while pat.search(s):
        def f(m):
            if m[1]:
                return f'<span class="rz">√<span>{m[2]}</span></span>'
            a, _, b = m[2].partition('//')
            return f'<span class="fr"><span>{a}</span><span>{b}</span></span>'
        s = pat.sub(f, s)
    return s


def formula(s):
    s = frac(html.escape(s, quote=False))
    s = re.sub(r'_\[([^\]]+)\]', r'<sub>\1</sub>', s)
    return re.sub(r'\^\[([^\]]+)\]', r'<sup>\1</sup>', s)


TEX = [(r'\\hat\{p\}', 'p̂'), (r'\\bar\{x\}', 'x̄'), (r'\\sqrt\{([^}]*)\}', r'√\1'), (r'\\mid', '|'), (r'\\cap', '∩'),
       (r'\\cdot', '·'), (r'\\pm', '±'), (r'\\ge', '≥'), (r'\\le', '≤'), (r'\\beta', 'β'), (r'\\ln', 'ln'),
       (r'\^\{([^}]*)\}', r'<sup>\1</sup>'), (r'_\{?(\w+)\}?', r'<sub>\1</sub>')]


def md(s):
    """Markdown en línea de los cuadernos → HTML."""
    cods = []
    def guarda(h):
        cods.append(h)
        return f'\x00{len(cods)-1}\x00'
    def tex(m):
        t = html.escape(m[1], quote=False)
        for a, b in TEX:
            t = re.sub(a, b, t)
        if '\\' in t:
            avisos.append(f'LaTeX sin convertir: {m[0]}')
        return guarda(f'<span class="mt">{t}</span>')
    s = re.sub(r'`([^`]+)`', lambda m: guarda(f'<code>{html.escape(m[1], quote=False)}</code>'), s.strip())
    s = re.sub(r'\$([^$]+)\$', tex, s)
    s = html.escape(s, quote=False)
    s = re.sub(r'\*\*\*(.+?)\*\*\*', r'<b><i>\1</i></b>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'(?<!\w)\*(?=\S)(.+?)(?<=\S)\*', r'<i>\1</i>', s)
    s = re.sub(r'\[([^\]]+)\](?!\()', r'\1', s)
    return re.sub('\x00(\\d+)\x00', lambda m: cods[int(m[1])], s)


# ── cuadernos ──
def seccion(s, pat, niv):
    m = re.search(r'^#{%d} [^\n]*(?:%s)[^\n]*\n(.*?)(?=^#{1,%d} |\Z)' % (niv, pat, niv), s, re.S | re.M | re.I)
    return m[1] if m else ''


def cuaderno(n, l):
    s = (AQUI / 'fuente' / l / f'{n}.md').read_text()
    tit = re.search(r'^# (.+)$', s, re.M)[1]
    tit = re.sub(r"</?font[^>]*>", '', tit).split('. ', 1)[1].strip()
    glo = [x.split('|') for x in seccion(s, 'Glosario|Glossary|Glossário', 2).split('\n') if x.startswith('|')][2:]
    return {'tit': tit, 'glo': [md(x[2]) for x in glo],
            'ideas': [md(x[2:]) for x in seccion(s, 'Ideas clave|Key ideas|Key points|Ideias[- ]chave', 2).split('\n') if x.startswith('- ')],
            'err': [md(x) for x in seccion(s, 'errores frecuentes|common (?:mistakes|errors)|frequent errors|erros frequentes', 3).split('\n') if x.startswith('**')]}


# ── contenido/*.txt ──
def tri(s, donde, igual=False):
    p = [x.strip() for x in s.split(' | ')]
    if igual and len(p) == 1:
        p *= 3
    if len(p) != 3 or not all(p):
        avisos.append(f'{donde}: hacen falta tres idiomas → {s[:70]}')
        p = (p + ['?'] * 3)[:3]
    return p


def lee():
    temas, t = {}, None
    for f in sorted((AQUI / 'contenido').glob('*.txt')):
        for li in f.read_text().split('\n'):
            if li.startswith('# '):
                t = temas[li[2:].strip()] = {'n': li[2:].strip(), 'nodos': [], 'rel': [], 'diag': None, 'ideas': [], 'con': []}
                continue
            if not li.strip():
                continue
            k, r = li.split(' ', 1)
            d = f'{t["n"]} {k}'
            if k == 'Q':
                t['q'] = tri(r, d)
            elif k == 'N':
                i, pos, cat, r = r.split(' ', 3)
                nom, de = r.split(' = ', 1)
                t['nodos'].append({'id': i, 'c': int(pos[0]), 'r': int(pos[2]), 'cat': cat, 't': tri(nom, d), 'd': de.strip()})
            elif k == 'F':
                i, r = r.split(' ', 1)
                nod = [x for x in t['nodos'] if x['id'] == i]
                if not nod:
                    avisos.append(f'{d}: fórmula de un nodo inexistente «{i}»')
                else:
                    nod[0]['f'] = [formula(x) for x in tri(r, d, True)]
            elif k == 'E':
                a, b, r = r.split(' ', 2)
                t['rel'].append({'a': a, 'b': b, 't': tri(r, d)})
            elif k == 'D':
                tipo, r = r.split(' ', 1)
                t['diag'] = {'tipo': tipo, 'titulo': tri(r, d), 'nodos': [], 'columnas': []}
            elif k == 'C':
                t['diag']['columnas'].append({'t': tri(r, d), 'items': []})
            elif k == 'I':
                g = t['diag']
                if g['tipo'] == 'comparacion':
                    g['columnas'][-1]['items'].append(tri(r, d))
                elif g['tipo'] == 'jerarquia':
                    i, p, r = r.split(' ', 2)
                    g['nodos'].append({'id': i, 'padre': None if p == '-' else p, 't': tri(r, d)})
                else:
                    g['nodos'].append({'id': str(len(g['nodos'])), 't': tri(r, d)})
            elif k == 'K':
                t['ideas'].append(tri(r, d))
            elif k == 'R':
                n, r = r.split(' ', 1)
                t['con'].append({'n': n, 't': tri(r, d)})
            else:
                avisos.append(f'{t["n"]}: línea no reconocida → {li[:60]}')
    return temas


def valida(t, todos):
    n, av = t['n'], lambda m: avisos.append(f'{t["n"]}: {m}')
    pos = {x['id']: (x['c'], x['r']) for x in t['nodos']}
    if len(pos) != len(t['nodos']): av('identificadores repetidos')
    if len(set(pos.values())) != len(pos): av('dos nodos en la misma casilla')
    if not 7 <= len(pos) <= 12: av(f'{len(pos)} nodos')
    diag, vistos, grado = {}, set(), dict.fromkeys(pos, 0)
    for e in t['rel']:
        a, b = e['a'], e['b']
        if a not in pos or b not in pos: av(f'relación {a}→{b} con nodo inexistente'); continue
        grado[a] += 1; grado[b] += 1
        (ca, ra), (cb, rb) = pos[a], pos[b]
        if max(abs(ca - cb), abs(ra - rb)) != 1: av(f'relación {a}→{b} entre casillas no contiguas')
        if frozenset((a, b)) in vistos: av(f'relación {a}–{b} repetida')
        vistos.add(frozenset((a, b)))
        if ca != cb and ra != rb:
            q = (min(ca, cb), min(ra, rb))
            if q in diag: av(f'se cruzan {a}→{b} y {diag[q]}')
            diag[q] = f'{a}→{b}'
        for x in e['t']:
            if len(x) > 28: av(f'rótulo largo ({len(x)}): {x}')
    # conexo
    com, pila = set(), [next(iter(pos))]
    while pila:
        x = pila.pop()
        if x in com: continue
        com.add(x)
        pila += [y for p in vistos if x in p for y in p]
    if com != set(pos): av(f'nodos sin conectar: {sorted(set(pos) - com)}')
    for x in t['nodos']:
        if x['cat'] not in 'cmrek': av(f'categoría {x["cat"]}')
        for y in x['t']:
            if len(y) > 34: av(f'nombre de nodo largo: {y}')
    g = t['diag']
    if not g: av('sin diagrama')
    elif g['tipo'] == 'comparacion':
        if not 2 <= len(g['columnas']) <= 3: av('comparación con número de columnas no válido')
    elif g['tipo'] == 'jerarquia':
        ids = {x['id'] for x in g['nodos']}
        if any(x['padre'] and x['padre'] not in ids for x in g['nodos']): av('padre inexistente en la jerarquía')
    elif g['tipo'] not in ('proceso', 'ciclo'): av('tipo de diagrama')
    for c in t['con']:
        if c['n'] not in todos: av(f'conexión con el tema {c["n"]}, que no existe')
        if c['n'] == n: av('conexión consigo mismo')
    if len(t['ideas']) == 0: av('sin ideas clave')


def modulo(n):
    return next(i for i, (a, b, _) in enumerate(MODS) if a <= int(n) <= b)


def main():
    temas = lee()
    nom = {f.name[5:8]: f.name for f in []}
    nom = json.loads((AQUI / 'fuente' / 'cuadernos.json').read_text())
    for n, t in temas.items():
        cu = [cuaderno(n, l) for l in IDI]
        t['tit'] = [c['tit'] for c in cu]
        for x in t['nodos']:
            m = re.fullmatch(r'@(\d+)', x['d'])
            if m:
                i = int(m[1]) - 1
                if any(i >= len(c['glo']) for c in cu):
                    avisos.append(f'{n}: el glosario no tiene la entrada {i+1}'); x['d'] = ['?'] * 3
                else:
                    x['d'] = [c['glo'][i] for c in cu]
            else:
                x['d'] = [md(y) for y in tri(x['d'], f'{n} N {x["id"]}')]
        if cu[0]['ideas']:
            t['ideas'] = [list(z) for z in zip(*(c['ideas'] for c in cu))]
        else:
            t['ideas'] = [[md(y) for y in x] for x in t['ideas']]
        t['err'] = [list(z) for z in zip(*(c['err'] for c in cu))][:6]
        t['cuad'] = nom[n]
        t['mod'] = modulo(n)
        valida(t, set(nom))
    for a in avisos:
        print('AVISO', a)
    print(f'{len(temas)} temas, {sum(len(t["nodos"]) for t in temas.values())} conceptos, '
          f'{sum(len(t["rel"]) for t in temas.values())} relaciones, {len(avisos)} avisos')
    if '--check' in sys.argv:
        return len(avisos) > 0
    orden = sorted(temas)
    tits = {n: temas[n]['tit'] for n in orden}
    pl = (AQUI / 'plantilla.html').read_text()
    motor = (AQUI / 'motor.js').read_text()
    estilo = (AQUI / 'estilo.css').read_text()
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    def escribe(ruta, p, tit, datos):
        p = p.replace('/*ESTILO*/', estilo).replace('/*MOTOR*/', motor).replace('__TITULO__', html.escape(tit)).replace('__DATOS__', js(datos))
        ruta.write_text(p)
    (AQUI / 'temas').mkdir(exist_ok=True)
    for i, n in enumerate(orden):
        t = dict(temas[n])
        t['con'] = [{**c, 'tit': tits.get(c['n'], ['', '', ''])} for c in t['con']]
        t['modt'] = MODS[t['mod']][2]
        t['ant'] = orden[i - 1] if i else None
        t['sig'] = orden[i + 1] if i + 1 < len(orden) else None
        escribe(AQUI / 'temas' / f'tema_{n}.html', pl, f'Tema {int(n)}. {t["tit"][0]}', t)
    ind = {'mods': [m[2] for m in MODS],
           'temas': [{'n': n, 'mod': temas[n]['mod'], 'tit': temas[n]['tit'], 'q': temas[n]['q'],
                      'con': [c['n'] for c in temas[n]['con']],
                      'cc': [' · '.join(x['t'][i] for x in temas[n]['nodos']) for i in range(3)]} for n in orden]}
    escribe(AQUI / 'index.html', (AQUI / 'plantilla_indice.html').read_text(), 'Infografías de Bioestadística', ind)
    print('Escritos temas/*.html e index.html')
    return 0


if __name__ == '__main__':
    sys.exit(main())
