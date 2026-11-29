// Extrae todas las cadenas en español que pasan por E() en las misiones (para traducirlas).
// Uso: node cadenas.js ../../index.html > /tmp/cadenas.json
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const js = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
const trozo = (a, b) => js.slice(js.indexOf(a), js.indexOf(b));
let codigo = [
  "const esc = s => String(s ?? '').replace(/[&<>\"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));",
  'const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };',
  'let S = {prog: {}}; const VISTAS = new Set(); const I18N = {en: {}, pt: {}};',
  trozo('const L = (es, en, pt)', '/* ══ runner.js'),
  'module.exports = {MIS, instancia, semillaDe, VISTAS};'
].join('\n');
codigo = codigo.replace(/const E = s => [^\n]*/, "const E = s => { VISTAS.add(s); return L(s); };");
fs.writeFileSync('/tmp/_cad.js', codigo);
const {MIS, instancia, semillaDe, VISTAS} = require('/tmp/_cad.js');
// las funciones (enun, pistas dinámicas) se ejecutan con una instancia para registrar sus cadenas
for (const m of MIS) {
  const inst = instancia(m, semillaDe('trad', m.id, 0));
  for (const k of Object.keys(m)) if (typeof m[k] === 'function' && !['gen', 'data', 'predict', 'sol'].includes(k)) { try { m[k](inst.p); } catch (e) {} }
}
const dinamicas = [...VISTAS].filter(s => /\d/.test(s) && [...VISTAS].some(o => o !== s && o.replace(/[\d.,]+/g, '#') === s.replace(/[\d.,]+/g, '#')));
process.stdout.write(JSON.stringify({total: VISTAS.size, cadenas: [...VISTAS], dinamicas: dinamicas.length}, null, 0));
