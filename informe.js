/* =====================================================================
* INFORME DE REPORTE E INVESTIGACIÓN DE EVENTO — formato aprobado (caso 2026-004)
* Se arma en el navegador con pdfmake (texto real, no imagen) y se le agregan
* como anexo los PDF originales firmados con pdf-lib. Numeración de página continua.
* Integra Prevención SpA — Daniel Zunino Urrutia
* ===================================================================== */
(function (root) {
'use strict';
var C = { az: '#206b1a', az2: '#518c4d', na: '#f28c28', na2: '#d57b23', ve: '#2e7d32', ro: '#c62828', tx: '#1f2733', gris: '#6b778c',
borde: '#c9d3e3', lab: '#eaf0f8', tira: '#f3f6fb', decl: '#f5f7fc' };
var W = 505;                         // ancho útil (A4 595 - márgenes 45+45)
var LH = 1.2;                        // alto de línea de Lato
var MED = null;                      // medidor de texto (se inyecta)
function s(x) { return x == null ? '' : String(x).trim(); }
function vacio(x) { x = s(x); return !x || x === '—' || x === '-' || x === '–' || /^(no s[eé]|pendiente)$/i.test(x); }
function ni(x, fem) { return vacio(x) ? (fem ? 'No informada' : 'No informado') : s(x); }
function dma(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '-' + m[2] + '-' + m[1] : x; }
function aFecha(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
m = x.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
function siNo(x) { x = s(x).toUpperCase(); return x === 'SI' || x === 'SÍ' ? 'Sí' : x === 'NO' ? 'No' : s(x); }
function frase(x) { x = s(x); if (x && x === x.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(x)) x = x.charAt(0) + x.slice(1).toLowerCase(); return x; }
function titulo(x) { return s(x).toLowerCase().replace(/(^|\s|-)(\S)/g, function (a, b, c) { return b + c.toUpperCase(); }); }
function rutF(r) { r = s(r).toUpperCase().replace(/[^0-9K]/g, ''); if (r.length < 2) return s(r); var c = r.slice(0, -1), dv = r.slice(-1);
return c.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + dv; }
function fonoF(t) { var d = s(t).replace(/\D/g, ''); if (d.length === 11 && d.indexOf('56') === 0) d = d.slice(2);
return d.length === 9 ? d[0] + ' ' + d.slice(1, 5) + ' ' + d.slice(5) : s(t); }
function quitaComillas(x) { return s(x).replace(/^[“"«]+|[”"»]+$/g, '').trim(); }
function tiene(d, t) { return (d.tipos || []).indexOf(t) > -1; }
function lesion(d) { return tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto') || tiene(d, 'Posible enfermedad profesional'); }
function docOAL(d) { var a = tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto'), e = tiene(d, 'Posible enfermedad profesional'); return a && e ? 'DIAT / DIEP' : a ? 'DIAT' : e ? 'DIEP' : 'DIAT / DIEP'; }
var FEM = /^(Muñeca|Mano|Cadera|Oreja|Rodilla|Pantorrilla|Canilla|Espalda|Nariz|Boca|Cara|Cabeza|Nuca|Zona|Pierna)/;
function parteTxt(n) { var m = s(n).match(/^(.*) (der|izq)\.$/); if (!m) return s(n); var b = m[1], dd = m[2] === 'der';
if (b === 'Dedos mano') return 'Dedos de la mano ' + (dd ? 'derecha' : 'izquierda'); if (b === 'Dedos pie') return 'Dedos del pie ' + (dd ? 'derecho' : 'izquierdo');
return b + ' ' + (FEM.test(b) ? (dd ? 'derecha' : 'izquierda') : (dd ? 'derecho' : 'izquierdo')); }
function esLK(d) { return tiene(d, 'Ley Karin'); }
function edadEn(nac, f) { var n = aFecha(nac); if (!n || !f) return null; var e = f.getFullYear() - n.getFullYear();
if (f < new Date(f.getFullYear(), n.getMonth(), n.getDate())) e--; return e; }
function antig(ing, f) { var i = aFecha(ing); if (!i || !f) return ''; var mm = (f.getFullYear() - i.getFullYear()) * 12 + (f.getMonth() - i.getMonth());
if (f.getDate() < i.getDate()) mm--; if (mm < 0) return ''; var a = Math.floor(mm / 12), m = mm % 12;
return (a ? a + (a === 1 ? ' año' : ' años') + (m ? ' y ' : '') : '') + (m || !a ? m + (m === 1 ? ' mes' : ' meses') : '') + ' al día del evento'; }
function rico(t, base) {
var out = [], re = /\*\*([^*]+)\*\*/g, i = 0, m; t = s(t);
while ((m = re.exec(t))) { if (m.index > i) out.push({ text: t.slice(i, m.index) }); out.push({ text: m[1], bold: true }); i = re.lastIndex; }
if (i < t.length) out.push({ text: t.slice(i) });
return Object.assign({ text: out.length ? out : '' }, base || {});
}
function parrafos(t) { return s(t).split(/\n\s*\n|\n/).map(function (p) { return p.trim(); }).filter(String); }
function viñetas(t) { // líneas con • -> lista; si no, párrafo
var ls = s(t).split('\n').map(function (x) { return x.trim(); }).filter(String);
if (ls.length && ls.every(function (x) { return /^[•\-·*]/.test(x); }))
return { ul: ls.map(function (x) { var y = quitaComillas(x.replace(/^[•\-·*]\s*/, '')).replace(/\.?$/, '.'); return rico(y); }), margin: [0, 0, 0, 0] };
return { stack: ls.map(function (x) { return rico(quitaComillas(x.replace(/^[•\-·*]\s*/, '')), { margin: [0, 0, 0, 3] }); }) };
}
function lineas(txt, size, bold, ancho) {
if (!MED) return Math.max(1, Math.ceil(s(txt).length * size * 0.5 / ancho));
var n = 0;
s(txt).split('\n').forEach(function (par) {
var pal = par.split(/\s+/).filter(String), lin = 0, cnt = 1, sp = MED(' ', size, bold);
pal.forEach(function (p) { var w = MED(p, size, bold); if (lin && lin + sp + w > ancho) { cnt++; lin = w; } else lin = lin ? lin + sp + w : w; });
n += cnt;
});
return Math.max(1, n);
}
function altoTexto(txt, size, bold, ancho) { return lineas(txt, size, bold, ancho) * size * LH; }
function sobre(n, x, y, w) { return { columns: [{ width: w, stack: [n] }], relativePosition: { x: x, y: y } }; }
function tituloSeccion(n, t, necesita) {
return { esSec: true, margin: [0, 14, 0, 6], stack: [
{ columns: [
{ width: 17, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 17, h: 17, r: 2.5, color: C.na }] },
sobre({ text: String(n), color: '#fff', bold: true, fontSize: 9, alignment: 'center' }, 0, -14.6, 17)] },
{ text: t, color: C.az, bold: true, fontSize: 12.5, margin: [7, 0.5, 0, 0] }] },
{ canvas: [{ type: 'line', x1: 0, y1: 5, x2: W, y2: 5, lineWidth: 1.2, lineColor: C.az }] }] };
}
function subtitulo(t, necesita) { return { text: t, color: C.az2, bold: true, fontSize: 10, margin: [0, 9, 0, 4] }; }
var bordeL = function (c) { return { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; },
hLineColor: function () { return c || C.borde; }, vLineColor: function () { return c || C.borde; },
paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4.5; }, paddingBottom: function () { return 4.5; } }; };
function kv(pares) {
pares = pares.filter(Boolean);
var body = [], fila = [];
pares.forEach(function (p) {
var lab = { text: p[0], bold: true, fontSize: 7.6, color: C.az, fillColor: C.lab, margin: [0, 1, 0, 0] };
var val = typeof p[1] === 'object' && p[1] !== null && !Array.isArray(p[1]) ? p[1] : { text: s(p[1]), fontSize: 9 };
if (p[2] === 'full') { if (fila.length) { fila.push({ text: '', colSpan: 2 }, {}); body.push(fila); fila = []; }
val.colSpan = 3; body.push([lab, val, {}, {}]); return; }
fila.push(lab, val);
if (fila.length === 4) { body.push(fila); fila = []; }
});
if (fila.length) { fila[1].colSpan = 3; fila.push({}, {}); body.push(fila); }
return { table: { widths: [104, 138, 96, '*'], body: body, dontBreakRows: true }, layout: bordeL() };
}
function cajaRedonda(contenido, alto, opt) {
opt = opt || {};
var w = opt.w || W;
return { width: w, stack: [
{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: alto, r: opt.r == null ? 6 : opt.r, color: opt.fondo || '#fff', lineColor: opt.borde || C.borde, lineWidth: opt.lw || 1 }] },
sobre({ stack: contenido }, opt.pad || 9, -alto + (opt.pad || 9), w - 2 * (opt.pad || 9))], margin: opt.margin || [0, 0, 0, 0] };
}
var CAT_TXT = { 'Acción insegura': 'ACCIÓN INSEGURA', 'Condición del equipo': 'CONDICIÓN DEL EQUIPO', 'Condición del entorno': 'CONDICIÓN DEL ENTORNO',
'Organización': 'ORGANIZACIÓN', 'Factor personal': 'FACTOR PERSONAL', 'Factor del trabajo': 'FACTOR DEL TRABAJO' };
function letrasArbol(arbol) {
var ns = (arbol || []).filter(function (n) { return s(n.txt); }), map = {};
var hijos = function (p) { return ns.filter(function (n) { return (n.padre || '') === p; }); };
var raiz = hijos('')[0];
if (!raiz) return { ns: ns, map: map, raiz: null, hijos: hijos };
var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
hijos(raiz.id).forEach(function (n, i) {
var L = ABC[i] || ('Z' + i); map[n.id] = L;
(function rec(p, pref) { hijos(p.id).forEach(function (h, j) { var k = pref + (pref.length > 1 && /\d$/.test(pref) ? '.' : '') + (j + 1); map[h.id] = k; rec(h, k); }); })(n, L);
});
hijos('').slice(1).forEach(function (r) { map[r.id] = map[r.id] || '?'; });
return { ns: ns, map: map, raiz: raiz, hijos: hijos };
}
function cajaCausa(n, A, ancho) {
var hs = A.hijos(n.id), fondo = !hs.length, principal = !!n.principal;
var col = fondo && !principal ? C.na2 : C.az2, fill = fondo && !principal ? '#fff6ec' : '#edf3ed';
var etq = 'CAUSA ' + A.map[n.id] + (n.cat && CAT_TXT[n.cat] ? ' · ' + CAT_TXT[n.cat] : '');
var marca = n.tipo === 'P' ? '[Permanente]' : '[Variación]';
var pill = principal ? 'CAUSA PRINCIPAL' : fondo ? 'CAUSA DE FONDO' : '';
var pad = 9, wi = ancho - pad * 2;
var hTxt = altoTexto(n.txt, 9, false, wi);
var alto = pad + 7.5 * LH + 5 + hTxt + (pill ? 18 : 2) + pad - 2; EST.v += 0;
var cont = [
{ text: [{ text: etq + '  ', bold: true, color: col, fontSize: 7.2 }, { text: marca, color: col, fontSize: 7.2, bold: true }], margin: [0, 0, 0, 5] },
{ text: s(n.txt), fontSize: 9, color: C.tx }];
if (pill) {
var pw = MED ? MED(pill, 6.6, true) + 18 : 80;
cont.push({ columns: [{ text: '' }, { width: pw, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: pw, h: 12, r: 6, color: C.na }] },
sobre({ text: pill, color: '#fff', bold: true, fontSize: 6.6, alignment: 'center' }, 0, -10.4, pw)] }], margin: [0, 5, 0, 0] });
}
return cajaRedonda(cont, alto, { w: ancho, fondo: fill, borde: col, lw: 1.1, r: 7, pad: pad });
}
function flecha(ancho, txt, cx) { // flecha corta hacia abajo con texto "¿por qué?"
cx = cx == null ? ancho / 2 : cx;
return { stack: [
{ canvas: [{ type: 'line', x1: cx, y1: 0, x2: cx, y2: 11, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: cx - 3.5, y: 9 }, { x: cx + 3.5, y: 9 }, { x: cx, y: 14 }] }] },
txt ? sobre({ text: txt, italics: true, fontSize: 7, color: C.gris }, cx + 6, -12, 120) : { text: '' }], margin: [0, 2, 0, 3] };
}
var EST = { v: 0 };
function altoCaja(n, A, ancho) { var pill = n.principal || !A.hijos(n.id).length; return 9 + 7.5 * LH + 5 + altoTexto(n.txt, 9, false, ancho - 18) + (pill ? 18 : 2) + 7; }
function arbolPdf(d) {
var A = letrasArbol(d.arbol);
if (!A.raiz) return null;
var ramas = A.hijos(A.raiz.id), out = [];
out.push({ text: 'Árbol de causas', color: C.az, bold: true, fontSize: 10.5, margin: [0, 12, 0, 1] });
out.push({ text: [{ text: 'Se lee desde el hecho final (arriba) hacia sus antecedentes. ' }, { text: 'Variación', bold: true }, { text: ' = algo distinto a lo habitual' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: '; ' } : { text: '.' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: 'Permanente', bold: true } : { text: '' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: ' = condición que siempre estaba.' } : { text: '' }],
fontSize: 7.4, color: C.gris, margin: [0, 0, 0, 8] });
var totalAlto = 40, wf = 300, hf = 9 + 7.2 * LH + 5 + altoTexto(A.raiz.txt, 9.5, false, wf - 18) + 9;
out.push({ columns: [{ text: '' }, cajaRedonda([{ text: 'HECHO FINAL', bold: true, color: C.ro, fontSize: 7.2, margin: [0, 0, 0, 5] },
{ text: s(A.raiz.txt), fontSize: 9.5 }], hf, { w: wf, fondo: '#fdecea', borde: C.ro, lw: 1.1, r: 7 }), { text: '' }] });
totalAlto += hf;
if (!ramas.length) return { stack: out, unbreakable: true, _alto: totalAlto };
for (var k = 0; k < ramas.length; k += 3) {
var fila = ramas.slice(k, k + 3), n = fila.length, gap = 20, cw = n === 1 ? 260 : (W - gap * (n - 1)) / n;
var x0 = n === 1 ? (W - cw) / 2 : 0, centros = fila.map(function (_, i) { return x0 + i * (cw + gap) + cw / 2; });
if (k === 0) { // conector desde el hecho final
var lin = [{ type: 'line', x1: W / 2, y1: 0, x2: W / 2, y2: 8, lineWidth: 1.4, lineColor: C.az }];
if (n > 1) lin.push({ type: 'line', x1: centros[0], y1: 8, x2: centros[n - 1], y2: 8, lineWidth: 1.4, lineColor: C.az });
centros.forEach(function (c) { lin.push({ type: 'line', x1: c, y1: 8, x2: c, y2: 16, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: c - 3.5, y: 14 }, { x: c + 3.5, y: 14 }, { x: c, y: 19 }] }); });
out.push({ stack: [{ canvas: lin }, sobre({ text: '¿por qué pasó?', italics: true, fontSize: 7, color: C.gris }, W / 2 + 6, -19, 120)], margin: [0, 2, 0, 4] });
} else out.push({ text: '', margin: [0, 8, 0, 0] });
var altFila = 0;
fila.forEach(function (r) { var h = altoCaja(r, A, cw); (function rec(p, prof) { A.hijos(p.id).forEach(function (x) { h += 21 + altoCaja(x, A, cw - Math.min(prof, 3) * 10); rec(x, prof + 1); }); })(r, 1); altFila = Math.max(altFila, h); });
totalAlto += altFila + 30;
out.push({ columns: fila.map(function (r) {
var st = [cajaCausa(r, A, cw)];
(function rec(p, prof) {
A.hijos(p.id).forEach(function (h) { var ind = Math.min(prof, 3) * 10;
st.push(flecha(cw, '¿por qué?', cw / 2));
st.push({ margin: [ind, 0, 0, 0], stack: [cajaCausa(h, A, cw - ind)] }); rec(h, prof + 1); });
})(r, 1);
return { width: cw, stack: st };
}), columnGap: gap, margin: [x0, 0, 0, 0] });
}
return { stack: out, unbreakable: true, _alto: totalAlto };
}
function construir(d, X) {
X = X || {};
var t = d.trabajador || {}, srv = d._srv || {}, lk = esLK(d), les = lesion(d);
var fEv = aFecha(d.fecha) || aFecha(d.fechaDMA), cont = [], nSec = 0;
var cliente = s(X.cliente) || 'MAESTRANZA GALA';
var sec = function (tit, nec) { nSec++; return tituloSeccion(nSec, tit, nec); };
var secNum = {};
var cabTxt = [{ text: 'REPORTE E INVESTIGACIÓN DE EVENTO', color: '#fff', bold: true, fontSize: 17 },
{ text: cliente.toUpperCase(), color: C.na, bold: true, fontSize: 9, margin: [0, 4, 0, 0] }];
if (!(X.logo && X.logo.data)) X.logo = { data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWwAAABVCAIAAADi/0k/AABwLElEQVR42uz9d7gu2VUeiL9r7b2r6gsnn3NzDp2DutWSuhVRBAkwxoAxxgy/8Thg4PF4HMdhZoxtfgN4zIA94HFAmGCTRJBAVqOcWlKr0+1wb9+cT87nS1W1915r/qjvhJtagSTEref2fU6fe0KFXe9e613vehepKm4ftz5ky8d8qy/aegvp9j27fXw560pu+nm+9Sr7mj349uO8fdw+bh+3QeT2cfu4fdwGkdvH7eP2cRtEbh+3j9vHbRC5fdw+bh+3j9sgcvu4fdw+/hgPe/sWVMeXLOW+Etz+cZZ19cv+dbpxbvIldgu9+YWslyF58/K/ZDG7/0tl/X5y9Y0qIH6lO89f6ipk80HI+hXxl/eT5MZ/kC3/x7c+oy2FWOYbz6p6FnSr234bRP4MgMW1n1cGEeBVEGNiXbVEoo/OGe8jOwMFSK77Ode9Vn+0dX7t/z6hjdcJQRBjSKwDICQAsxAxQEAArPRPVrla2RIBA9FgyW5eOjYujWOIpQQmVaOGneu/TmAFBNBXXDVRIAorYCmgBi6BgYIUEBURhaleUKX1C2EFQEKkUIIQDEEAEVgGogKAJe0jhwAeECABRLYCHAQaoXYLLAiYAWJA4b2WjtKizNk6gSM2DvACAxi+EWgVIAIiogAMUiVWECEGb+DggBIgILnVjnI93l+7UX39JAF0W2y28XRLSEQgiIVx4IggIMBEEUPGEJktiCHXwscfN4gwFEISmBMAHXQyuPWdkxkJBbAAFuAyQgAmcAhqrAUoqlgSQiQYwAJx46IEsDCAVpswwwAaIAAbBQlAAlKQlACABA6gWJ1W9MY4QIHYQdsgtcgUzApDG7+BpX8pAiBCBcJgBq/DmJa+NM4YMBCqNzTCRiBCCcGiJICQApbBAsQYnTGA97HrTH0LGhhAFVERBWJhASrQBSwhCbAVFBHggEKUODKUQQxTxjwxWUDZRZ4iJVgLS4BugHHRhw8hiAZQICiDAQ5BDBtmA0BuEZN8PfEIfzZA5KaXSLIVETrwAhWUpRRPH/viRz76+DPPPb1tbOc73/bud775nTvHdwGSwHE/Kme5cTXIzYLbP0IQCSHkasVDAnwKB4hCABvVppQlIjHmpQtxPfg3yBRCsAkIvmedBQyAHkIEV7u6RQQCgy0cC4UYlIMxbj3+F0AiYoREiIIzZA6palQtHbsSISICmsB6eIElOAVnMAr0QsdYCAIAhVYXVMGuhwjAsAQ4OA+vUAMFcoAFiYIBNYBDJDAhMXBGDYDSl2SDcunhLeob+VeJyLAOhkEhdK21JXIBABdBhJqBKWNhSDWWqTMEUmiESv/l14DSwycwDDawBJtLyLiZgaUIxnKgUDIi8gxxPTKygGNYgYUqQ1k3MiK+DSJfFyBCctNIpINwaebKxz754Y9/+qPPHPtCu7fmpYTyyOCO7SM7XvvIa779z337fXfePVofMX2cYAbTRjgtWzJk+iMGEUIgFQSgvDB//tLK5YKKxBoAwsJim27iyO4jY2gs5jMnpl72Nkh1wmKLrow3J47s3D9kXUJmujdz+uqFwkgwCMSsqBkjXT82MHZw5+GaZBnXV/3M6Sun2ygiVXdPSvEKCIsJ2V077x9rjAKloJjvzV6ZudrOe41mLbEu7+T1xtDOnQeaaNbRUITFtdlz82eiycX2sxMSduoA9iYI2EXLyvv27Z+anmoXrVozyYs1AJA6iZ0YHhpoNAeTAQt2yBLUrNYNYCheWjo9uXKlR2VkFoKVCujt9pEd+4b2NFFT+Lml6VNTJ6VGlCSEZOfo3t2NPUF7rfbylZlzNqGV1dWJkW0To7uytH5p5spSb8XbvD6U9PIWACNMkrBkY/Vt+4f2jaYDimKuM3dheXKxs5CmAgoKhtqQ8/aRXbvGDw6aQQc28nUOIl+3nIjIJlgwk6oQcYzemAQIIhIlOutiDK1W+8nnnv7dj3zsmRefO3HyxaRu2alzNUtOCL3YOzN55tTV0x/46Ptf/fCr3/HWb3j7W9+6fWh7HY0IsXAZsopoIAGlgPT3WABEFEMkJuavaM3cnCBUVdJ1LoEgkALdzz//2ff+3s+3uUMJ9YkSSQ5sv+uf/90fCSg++uJH/+1/+zc+KeCI2VG0xWo8vP3Of/bD/+SekaMtrH34hY//5/f9J98MPcmVTShCEqx06DUPvv4f/41/OsGpoDedT/5fv/x/nlg6p01j2PjgWThL01AEW9b++nf+7be9/u2LxdXf/8z7j515emZpsutLFeQdnyYNa2sH9x2+/9D9f+Ht37YNYx879tFf+OB7V3kVmQYqidn3vI1JzTXKsmzWm52F7qsfeuR7/tL3/Pvf+tmXzr7YGMmEy1hGCg2rZnS4OTTYbDaGx+rj3/G277hr/H4nYomVWh/83Pt/7rd/LtvR7HAgCwpSlsHY+r37H/wXf+P/CCgy0DNnvvhvf/Vn16iDzLRX8m9967f/0Hf9YEL64oVnfvQ//Kh3MUlcFmv/61/7Jw/d/fAvP/7LXzjxhZasckM5i6oBohxMdyXeOXHfj/zQv3LpQaD95IVP/djP/evYlB4Xrp4A8N1AHbN7cO+P/6//OjF7DAbN+lumX6dNVn8miFUfSmddjD5CCdFrKSogXLx06cknn/z4xz9++vyF1Y43Lnng7oeSmiUrIFESIZBxbKn0+eLSwsc+/pGPf+YjB39p36OvfezPf+Ofe9W9DzvjAvsBDLCDBsBX+cEmkLFhIgJQlqVzrvr4qw9EqFp6KoiKaMAd6bR4LQxGb6KSADCxdqVz9WLnAjV2vTx9olvrFLUciZJxxqfeS1HPyyy00QvIr7SurtjlHudakxjEpUlREJv05MLpq/n0YDZC0NLleb3biWtoEsHFUuF5pb2aBJuVwSRaoP3vf/X/+dRzH8VgQAJYDA+PN0Kts9bTmnnu4jMnzhyfnr76D/7K/2JTu7SyIqOxF9e8KdN6ihQIWirBmLX2SqvVFhNNnVuy3MvWkkHNQ8/WEu0VrV7Z6sxwTp1e2aDBC5cu/Z3v+3uv2vGwQnK0OrTcrXd7aexyUKNpQlzjtZ6f7ExdXrly9/CRAM1Nr52urXE7JEh2Nj59/JOPPvbIY3seCmksm2XX9lqCbY1U69xF2ck7rW7LjlLuep5yTYJJTKJZoT5vFslw1kVP0Z5cvdBOV8uGxpQW4xogtZHMJWbez0y3Lo+PjdfRvF2d+XpgTK1JytJbaw1rV3u5z7/whS988Pc++Nyx53bs2DE2NvaaR1/HVIe3xGoskwggVbEALmFHhfaOv/zCUm3ZNfjy5NWzv/aLH3z8g3cePPLn3/Pt73jLuw5OHMqQsWXvo91SySQiVa0SRmtt9cEfEEcArWIRhQjE2zJPuiEJSBAZrEDkbrE6uXBpd2NkculqzDRmMWYgBMsmpKKWYIlAHc1PT57NXXBNV1CZ1mohiDriullor5ydvHjo8F0WqlY0DVLkmhgWiOeje48+sO++IR3szXbu2blnae7CqdMvNscHeYgWW6s7hnb+8N/8wUTsT/zET6wsLQ8PTxSL5fnzF1da3SN77vzOt36XHcPV/MKTp57sSYssO7AtcOfuu+/df3/R8nv27zOBa0mtOdTsxV7wXpTvu/Oh17/u0c9+8fGzF08m9SR1tZevHP/C8088uOMhB26je37uNI9pbIYQQ73RyETzjoej+cXl1YV2NlwzKFDTWI/elpqZXmhrO3z4icfv+e6j3sWQhmBD8FLaUBoW2Dc88IYj+w8sYqFlVz5/8nM96hZalFJGm8Ukaxf5qPUBnYuTF7yjwBTJZAODyqXPS9dI2gutkxdP3TP2wNaaDG+prN0GkT8VPAhX9IewGHDJPpI/cebkhz/74Y998mMvvnjcEJXdcnznxODYCHnDwVmqEYg9WDdjTe+9p2iSRCMHH40gSRJ26IXusRPHjp888R9/7j++9Y1ve9sb3/6mR9/cSBuMlKuKqZIPIUns8lLr/PnzRHTHnXc0m5lEsLkpNnzFEFOg61KiRLvSyZIaAaRQDq3Oysmp43v2jU+uXFErao2ywEBUhRlslCkgtIvVqfkrJuM8+iLkh+44WOThzMXzNWdEcPzM8XccfqsiIQaxgiSSKIwq3X/P/d/z2F8ZQbMGmyH7yBc/DNEYy1YnZ0tRpWYHRtA8sGP/lZkp5Gggq0kaO+He3ffc9ZcOFei81Hvu+LmXWp1lWzOeopTh1fc88uff8B0GSQ3JDK7EohAONjUwbGK2e/fu1x54ZCm/eOzM05TWuqGT1bKVzqpCV7B2tTN5YfaCWmmXXZsNbN++k33vQutSNrxt7Wrr2eMvvvHIo4AHhUi9aPKc1CZp2rDPnv3i8zMv5rbwpuRMyVI3Fl0pEmTf9uY/19LlDq0+Ofe5z774CaRCbDPbbK/SvXe8arwxboA2epOLV70Jnm0oy0MHDimXF06fFRs5MaeunIuvxnqR63Yk8rUQU0SwgUSEGKyxbKCCoghpalURRa9cvjI3Nzc4OHjo0KEss0QISsJeoWfmzz9/4tiHPvr4U89/8ez0OXZUa9QtpYPNkU6vJ16ppIRSEkv9tLVPqAtJlFhKL60n9Xo9qSdCMUldYg2iiBcfwvTK1C+9/xc+8LH333XHXe94w9u/9c3fvm/bgTRNJeLCxcnTp8+cOH5ydbXlfRgZHbnj6NF9+/beceeRwaFEFYagAhEQAaREpBrXo5jrmZE+vvRrGtWZhlIKZc2yukTtdToH9u3tdHprduX5y89sPzjYTbvo8nhzomeLTi8nsQBVqhCDODd3aWllzja4nUfLtUfvfWR+fv7SxcsxBiWdnLoQkTMsKygSC7OAIFDRiAJFF+owpEjvuPNVjXRgvjM7MJS2Q2+pPftT//4n33Tfm771HX/+vgMPKKIpjK7qHdsONVED3CrKGjUkiIA9M1jYAJI0MOiQGCh5bxGLoscNxy7t9orVtcU2Vi5NXUxqiXEpWmitFRPjuyNCQHlpZWqutyQGdWqQz97+2LvOX3nx+VMvodGkZnrs8vEpWdjN1onY6C2LIUT4ZAiXz5/7nU++7y1veQsSERIxJkQNFAnqkGyjiSms/fqv/WJRtqIlw9nqfHtv8/5vfv2fG0bm0D27MjXTmjEDrsuRor72vod7q60rz55HA4XEE1fOzmN1BKMM6RfzmLaQIbfaLfg2iPxRHRWCsEFibPWiEyNN7cLC6rlzF06cOHH1ytTCwmK9Xtu3b9/2HRP33HPXnn27L01e+N2P/N4nPv+xl06/1Avd4KKrZwr4CCljFN/rBgl2MBvSniWxffBY50FZhbW05MijkQ003VBOPV8iFJ4VRCbhlFMURbG62nryqaee/MzT7/u5D/yF93zHqx9+zdWr0yeOnxZRIlvLGl7Lxfm1Lyw889RTz46Njew/sPfwkf179+4dHxkyBiBIZNBXWimTzWKT0EBzaN+OfTPzc7OLSwud+U9/8VMLq3PO1Hdv2zO5Ot0ue5UODWBASnSvzl1RCkLkqGbFHtx2GDngNRtIJdLCyvTUwpXh8cOiolEZzkBApEwvvPTSlZen6x712PjB7/t7O4b3fsu7vuVXfv8XZmamzKAjNosr87/x/t84uuvIuQfPvOm1bzoycCjbVjcwDKr+kBBFilCCCtSBIAZwrI4pcFTSoBpUbCQaGBi6cOHcv/sv//fV5YtlGZz4WtJ409vfcu/995UIAJ+bPL+at5sTQ51ubNranqFdC7MXUpcQx5J7C/n8il/elg4TKUgMwToXVde6qwNjjYvLF8yLjJr40gsZZSIigC1MQP7hpz40Oz/lGqYoytQZW9hvfOu7DwzsrSPxaF2cujC5OBV31okEpewa3Z5zEzmkBli0yu6V5anDI/uFbkciXzNHlMjGFIWHcrvdvXLlyuVLV48deyl46eU5lGvpYJpkly/NnD1z8fkXjw8NNy5fvfTpL3x6JV8xlA7XG0kjpZq1SdZMmjVT3za4PaHMaCPvIgPzta8wqwBiYBKyGmS0NvHYA2/xGryUQUtfdr3Pi6LwRVkURQi+3e7s2LNr0AyfPnVpfm41Rhi21qbOOQCJywCUPi+KYmZmemZm8umnnh4eGdyxbfxd73rH9h0TztqvDD6uFd/2eu3EpIONkaIrCV3O17pnls91u8WOodEj+46unFqdLmaTpC6sRCpG2+gev3yqMIjEBDcyMHZg5E4UJjGJagTp/Or82StnD4zv9ioSwUiligiZz89c1tVLWYDL3bcvz0wMT3zX67/78J0Hf+fj73vq5HMFxEsY2DlwpXPh1Idf+vgXPvroXY/+pXd878DQePzK3yYi8qVfnF+a6rXQDGMTY73CH9i3723vfOve5h6GKOL03DQsCl+UvTA4WN+RjBwc3V2LRvLCJclS5+q52ROH9702EgsYyhTJUVI3TlUXukvLZ1YKU3gbEAG1LAmANSwsl1OfeeYzJcS4zIW07Jm7D9z3La975y6MGRQ59MLU1cgSyq6IjjYm9o8e6DU6g4PDndCBTTp578zF828ceSwSmLcoi26DyJ9gybYKBqempo6/dOrcuQtXr07GgKKnzeZgozYMoCiKGLgspFYf6HZ6RVGkSePNb3p7hD9z8Vx9oDY0MtwYGla2lqxT5zuhZjPxoJuFkaICCBMR2Rh0wCb1wSFlYktsSJGrRlXVKCIxz3Mi8l6abtCSJSI4TtM0hBiCj1EILk3TmjW2NGwoxFxE5uYWTp54afuOiXfv+kZV/EEo10aj6fM40hhvmqEXTxznqMY6sVlC6d6JPS+fPQGvJqWgkVgJsYfu5NzVaIKwetHx8ZEasm3btjVq9dViVbxSyZcXJ3soImJUEiEVAAaCPTv3H3no6DCntmtGh0YtbAE5MLb/b3/X37mEq7//qU8+/9KxcxdPN5r1dMgt+6WPPPWxK5dm/7e/8a/uah41IAtjjGXDppKqgoyx1hgLY8gYgJmZDRtjDIcoUoRX3/ngW97w2BPHPv35Y08MjA+fPXv23/zUv/nhv/i3v+OOb5nF/JWpKyYxNjVZg8Z3jA64gXv23z3UGFiKPWbKpXt55qLf94g3CIAQi6fUul0ju2dnZ3JTruVrZAprMyJONCFlBiuKL57+7EsXni/SYCXJ0kYvlze8+g2HBvY4xIAyQl++cDodqLmmQa8YHRgdwnCSmqHm8Npqiw26vjc1Px2BCBDDfv0yI3960hmGErz3v/7rv/6pTz4xPr5tfGxHljbHR4eL3JelV1Vmq4parQGVxNUAEZKUE2V54OjDAihBSoYyK0M51UQLtsRUEbE3/kowJJAyQxXEAiGoR4QADnAgMQoDONMEGOn6z1EAKAsFmCk1jgAbo0qUKFz6PEoUCQDVao1Ou8NMxFhXqslNc+Y+8wqqFAcKFejGQSANGBvYNrJz6Hc6vwPDxhhSHsmGtw9uc0iMcMw9SNkggc1leWV5hrQgZ5nNWpj/1Sd+odteA4UsSZFIXuaXFi51kIvR+kA95FEAI5aDffXR13zv2753DIM1pDU0J7uXfu9zv75GS8mIK2IcSYb/p+/8m8+/+MwnP/fRHvXskCtNOD5/8pPHPzP0uqGdGCBQURREREQKiGie94iIsP6HuP8fkagaoV3jux49+Ib5xZlnn39Gg9okWVtZPXnm+Oodb7o0dXl6Ycpk7FEGS6u29d8++2uFX9LEqDdBNE2TF0693H5tKZYjIwYMDg/HjrzxoTc8+/yzz1w4NrSt0e72LGN1dXWsvpMkrmI5YP53PvHbWgc5J2zaq90ju+9++2NvDegoyIBmytn51oI4tLprqWmy8uOfeTyWPpSlYQ7kOUlfOnV88W0rCbkhUxeKFfN9G0T+BGu1AdSvmnQ6HaaVXicSmbHR7Y3GQJqm17NTWgUX0m8bq7qpNjaDCkf6DCqTgvVW0gzGhsJr88v4psyY9n8+r//KfpVZFb4MIhJiUI26IScjscaqkOofUHsk1tpuWYauTuzePT4w0vYtcUpC20d3jA6M5WvdBDZzLs8DGBFxfnVueW2RRxiOE5dembpy+eVTWvrmtpG0kRZlJ62bCzPn2+gyI/clG4FhJlGGc8xAClOgZ2DnWwu//6nfn+5e1lTX2t0dg4f+r3/1jju3H55fnH364lNi1DSSTru4ODNpkAFMoAq3iVkBVWViYqZ+Z65epypmmETSBEkimRUHITKoNWucmhLFhcvner4Hp0FjJJy/dO7F559n5LXRumtmRQwl9aaXJ1ewZhoZp5kxaK9261rfPrTz7Y+9/cUzL4S1PHNJZq1PGLFMHA0i++0XPn5u9rwdqxUS89IPD4+955venYBbWEkQBfH81IVW3o5OmVJVMz85//7j71cNtmnMiImkMfrltcXZpbmd23YUiBrKpk2VwPr1VuX901Xi7a8tay2Ui8KHUC6vnnU2HRkdGRsbG6g3Nl54oIo4Nr/ZvBI9ufHRVnTgKqSoVGfAtZL5dRi6AbzcenVZoAoIKAAcY4hRRKr2FiJmIgJpt9dbryVH58xXzYmEGAnGxGQi27ZjdOepq6ucAGrvPHjXEA1JAQg5kxQUYwg95MdOvbSmOdukjAiFTAzt2bdzYqCWXFy8sNhZAItJ7OTi1IWly4dGx2IsGQIEZVYjZyePf/j5Dw6Ty1fyO+94cMeO7aO7xmcuXk1SO57VbIrJlav7h3eBpNVZq6cDFLhmmoNurIYhRU8gEqNEkRhFSEQgUWIUxFh1oEgUkRhFqw+jaACB4IkCiwgh5t2WFw/Q7NJcp+yYYQreO1Mbd2MHD74KnF+avTBbrimCp3xyyV9auALLUTUEEW+iR4Obrz784Md23338/LFshAxLKtFQbp1fw/wnPvdpb6nVaiUDdRgD1fbKwieXPmq7umNg22vueeji5LlWt6MDBsb6wBMDo4cO7iPWK8uXp4pJm9jSh+W1hZPnTz+w7cEIYSah/ibE+nXlFWC/hgFD1rf36oUJCo0MJfESjZQpGUCJqNlsNJtNa0wV8Gu/mLbpN0EKbPKm6+9eHxFky7bQl5b0ZaF9cajIH5QTYwDGEJEV0Si6eYnK1riZ2Zm5uYXt28fXv/iGlvTNq8BGebBqGDUxSXxGpSu6+aAZqtlaHY3x5rZzxXnrEoR4aNdBC9OkpuvZpJHY0lMeQyiOHz+eZs28iLFnY49f/eBj/+O7vscg/qff/JlPfPEjjcEa1PpCL52/dNfoHocal5YtAESPY889d/6F09wJMZc3PPbWv/X/+6FDew69fPJ4lAjHJZU//wvv1Tx4KbYP7ez08t5iube571VHHkxhVaAM9mxL64JVIhWgtPBMYFUBiQYmb5LccZ7AkymZPRhsC5vkTnKo5cGs5th4FBcuXyLPacgMJ52F/G1vf+t3v/07C6y+933v/eTxzzcS0wuegk5fnR4fG49dCoFGBkZ8JxQtP4zhd732nVdOn6eOD7lQSUnNcSjPTZ6Znp5N0wEvOUo7nNbbS61f+4VfttHGUg7s2Hvn3YenF+Z8R2zimLNYyCMPP/zd3/ydFuYDn/qd3/zE79RdI1dRby6dv6yPKsE6Yyv9AL2y4UgfX7Z6oPCfTRCRr/DfNm+ThmisEYjXMmjw0SfOdUJ7aXnxM5/+9Id+78MzVxeagyOOTPSeXbJzZOfY2PjA4KCKel9uhAkbqUT/ga3HkKybCJLVXFmWEM9syjIAYKra2Kgq9ClB4YmNxBiKkGUNYxyAGGOfnLjJxfV5WpDoZv87rK3+JwFZ70OMIUaAeMeOnU8//fT73//+N7/5jd/2bd927733pqkB4HO1jlZXO8ODjX4cRQStBKtShTEGaU0HkuVaVpokZswudkoG7Rk7+Ezn+djF3olde4d3DqGBRal3G3bBYt7v3Tm+emF2dXZtZbo1OL694QbbS8VYb/wg7gjojZXbRzoTPpes1gxr+aknj7/jntcN6vBAPuJDYAXUaiTjWTwydjYmKdK/+q1/c8fArs8998TlucvLcyvFShmLkKQ149yuof377j7wrke/6bE7XgV0RAKTHdbBRitp9rLcCRhZMWhbSYq6JYroWqklvfpQMVbMeQKkGxpit2MsbTuz6FLr1opOzNdS8Gx3+vzFczU/gFkw7EjR2ImdO7Crg8Ex3Yurz47uGI6MpYXF00+/zHfdm3UGVWqSs3ThYpai8Yb73/KJkU+cu3reJNSIsLmpSdItcukYKp2RQjkW0mpQZgJTUFHrbDY9v3Dy1LlMhtJeErvaWWk37q+NYMTA1spBnTKuqGmQ2KKZi9PzCws7x7dpVGdSIqy70twif6YNLJEiFolJDWij3+Eredf++KDnj6iL98sEkeuJCAK8D85ZBiJigWK1XHryuace//CHPvPZz6wsrxWt4uCeo0PZmHgabU7s23twYGDcFwGAdS7GuAlGWxrwaANZtoCIalSNxApIFDHMGyr1XllsnGxWr3WL3MBkWYPgvI+qao1h4i95pUpbadFrvrJKbWLMiUpALl68mGXZ2Nj4nXfeMT4+HmPsdbohFN1e7z3v/sY77z0MAfr1mwiSSMEjBIQLixfOT13slN16sy4id9515yANznZmz5w5kySumdUfOnSfQp+/cKLVaRMRRx1M66M7hi8sXRHHq608Nc3ObO/RBx49PLTfQJ+/9OSlmQtUSzxUJO6e2LFvx84z58+s+pZHBJiJ2LBR64vAyiPN0cOHjg7SYI5eB+2rq1dnVueCevWxVms0ssHxoe3b7HgTjQZqA2gCRUdbnbj6zMvPtOKatxyZra+//uAbRtPxemo9eu249PTLz6xpuxvzrJl1Vzr37rt7/7Z98wuLl6Yulq4MNobC79u/b9vAtmdfflZVjTGqSt7es+vu/WMHe8hPXn55enHWw6fNWmets2di+/Dw2MWpKWFTFEXC5q6Dh8fqzSbSE5dPTC5PB5Y0TZu2dseew0Hk2KVThSt6oWctlXlRs/XR2kjeLfJekSTJfffcd/zlFwFmNiRa9Hq7d+45vPMwgJnW/MlzZ+sDjTIElJzFgUfufaTpagkMQ02fVhNlvakfjRFbPd8IYbBAk6of6ZYZ0J85ENl04ZBbXGRRxFpqOjG/Mn/1I5/80Ic++ftPPvtEUAlBhhojJiaDyeiesf0NN3j34fskUpbWc+9jDMZYEnlFcOdrIxFJEpsX7dLngDSazUY9GxoeqtcbWb228b1JlpZlOTe3MDOzWOQ+z8vEZYODw0Uv/wOAiKwrX0SCt5ZqtVpZeudsnuftdls1ZrVEJJQ+/5Zvec87v+ltqhJ9kaS2KrQqIUJC1TO8/jcQHUyJMkES4BM4AjEQoQESEA1sQGkUCbk2OoBlOIEwTKbWeFhGbgqPksgFRIUqxIIJRkDSV8sSwzCoREmgaqEbuAi/pmvd0OlpDqOWiZULH5tJM3bjrsbODDZFIoBHrgiKGKEKFiQGtoZaAgNApGSmFto5RBAT2FJ7DRoEUKLMkHaxliHpoeOQAMygypUugirroAARCAERQRAMnAERKEN9DXkNzYBYxG7NJBaKEEuUxroO2g7WwYZYpKbZg5YIOboMw4BCUqRDGOhpp0lNC64uP8Cv90WyqAAg4gAwbI7CISGQ9945k8D1LSRuqL7Rlve+YsUiQuUv5eAAAyGQ+bMOIuuNIZu0hN7EIxMAWu3iiS888f7f/a0vHHtydnmqHVvpQBJE6mmTxZK32wZ33bH37j3bDnJwqc1y33Npaq0JIWJLJLK1CeVWIMKGVleXG41k994dR48eqtXSoeGBWq0e1rXnUCZjisLHIABfujR16uSZqamZNKkl1m1WYb5aEAHAYMNWVUMsVdUYa60BpN1dyepJUfbGto38le//nvGJodL3Muc23EwAjiCHBEArb2VZmiABRBFVFECIgYgMGzAzOGgQiarqDCuRwASIgyFoKHyaZhAgFnBWEDwCw0YECxM0pFTzkHV3RPEoBVLEXJkuX7544sSJq1OTFy5feOnll8rYa5fdXtFNE8vMAh2oD9Zdbf/2va+6477xoW133ffgoUMHBmvNGlyJSHCMBGrKTrtZb4AJIt1uO2sOlECBXgMG0GfPvfixT3+8V/acIUhs1NIiFM5aItPpdK01xlgBxagiIhFExlpnGfChkTW/8y98547mHo8QAAdrgZ4Ulh1BY5n/2m/9+vmFi66ZsKNep+uCdVlNLHsjecitsYbIwZrSvucb3nV036GaSQADRICLvKuqzlrjaj70mMiYrISPiLn6OqUR4Td+79fPX7wwNDzc6XUBCAkrqvrUdQE5KawAJIErTY59y2Nvet29j4oQ862EJl/XIHKTn0yS9/I0c0ym1+8aidVXhuAnJ6deev7Ec8++fOy5F1vdFdewtmaiCYEDwMP1IUuJ47qTdKQ2lnEjNXXS/hPY4DvoFq6FuE4Jsh6J+FDeffcdDz18b6PpFpfm0zSVKFHiBvYpmNkakxCZ1NS63eKjH//E5NWpWlon+hLPSW+RxxpjiqJgpizLil6+YXFqjd04PS950JKSGLV8+dzxhx554Jve/Y677jjStA2FSlRLiaW0ErywAfp7V19CsuXaqfp7S/ZFAMu61ynjGm/huGVRaj/MqcgzU2hPiaoY5PLypc88+enf+/0Pvnz6+FpntdVqEVFaqwlFIamyxX7EJBJLdRGJEgc3PLxnz669b37s0Xd+w9seuvfhjOsJ6j6PLqlU6VWFS4VQGhKOdZgVnfvp9/7Mj/3bnwjkLcORYZUIYTbWmigiEWCKqqoSUVnHUGJSKUqrZsfYxM//x/9y39GHLVJALCoHs34lfmF17ru/73uePPl0OpxEDiGWThMDI2zEaBELa2wsIwVQwf/xp/7f7/7Gb8soUdVql+qbvKDfFxOhAIV+jzUi5Mzsib/8/d8zOT0VK61s38xVCOFGVQErSC0rIgspd1fzv/VX/9a/+qc/OoBBA+KvVRD5Y6rO9OsmEmu1uqiP0IgSMAFlu+h87oknPvqxj33uc58bbo6/6t5H773/gfpAnUjbvZaQKAuUB5I6IsVAGlgDsViogM0GaPBXLLVgiWCiw4cPA1heXpYo3vutJwzAWM57PdXc2tRkBiS1WiIav7SF+iveDWYS0aIotn7eB7+xMoJGW086+Yqt0+La4s+892d/7YP/9d57737PN37zO77h7Xuae7yWKaVEDAGiKpP2gy+qXsKNghMBDNqoWgEU1ouMvKUiEPvrkXn9n3T95wgQEJWo0CJS+K+//cvv+733nTj7YuDAKbTOzXpDVasSmMCARNUKiRIYSFRIlDwQ7Upcmzv74gunn/3F3/iFt7/+bd/3Xd//yAOPNbNmULWVlme9CGoUUFYKGWUzc5M2Q1JPYNQqsTpjKu4bLKIRZJhUIyKpViiSMHOscaT5zuLkwsw9R/ue0Ib6O02ECJDVa0kjTZqZHUzI5CrKygw2xCCiKMYaA4douDCD44NC/Ti6j86qClDfOELWTVj7iyNCXr5wYnptOhuvsbWRoYRAAImWvRtN9kiY1bLCkLByZJlvLSlYNoxdv66qM1+VL74xiUhgdiXKEvnJ6VOPP/74xz/+8ZMnTwYfiCkdbCTNjKJrrfWcMQmaAFiZlJMCiOKjRFVmA1ZiAqRKE24m2fjShw+ejb700gt33nVkZGSwXmv6UKhqlLieDImqJKklGIBmZ6cvX7o6PT1TtcN81TgiEpgpSuj2eoh9s/V+UFbROiRlKHvL3aRp2t1WbaiRDmUFlb/7sQ997InPHN5/5Bsee+N3fsu3333ojgFXT01WRRYKK+vYpxtVYSKu/NA2aoasDAobFyDVS9D3ULcbebuAVE2/6RcC5L43tzL3E//2x3/rQ79ZcuEGTDShRBCFJUvo64ANEcRW1s1CQqRkDBRKkYTzUDZGBjTwamfltz/9Wx/9/Id/6K//nb/8nd8/nm1Tsg4gDSQiJMKV9yrNry6fPnkysWwT8hSqpmK1VsFSqXWp8o6LVlg1QsjAOutYWCO31lpPPP3kOx97D4NdBDODaGMGhTGZNZlxiTU2OgsJtK5TJBLD0VotuiUEHEwR2oBRJBtvtXJ186hytDfrBIkBRWiEHD/5Ui92M5cICh+CEohICH2MvK7TwUA19JWHiixLz507c2nqwt277v5aLvTarxI+vsQXMGjd1KdarAQhsYg96onoR5/4yK9+8FefP/3CpStXiCjNaslAwope6K62W2O1hqggWAiTcLWBFKW3ZKx1zla+2gIEAf9BdMQxRGZ78uTp2dnZbdvG9+zZk2au0WisWysKAC/eWLO8tHDx4uXWSmt1pRWE6RWUa7d82LKVH2E2KloURdHt3Tw0tbDW9LoFUkSCIPZUhneMqNK52fNXfufSb7z/1191973v+oa3f+u7vmnXtv1AHbAgbJ2Q0pe60DpBtG7byFvxnzd9+3jDIlavSwbFx7xbtH/kx/+PD3z4/clImtWzTtlix8Y4I4IIVfXRcySNzMKqBIJajQYwkUgtKLK39UwSX0gnG04kLxdbSz/xn36sp8Xf/b5/yAAxOyXRqjouIBHYk+dOnb1wTuDLqIEFahWqEqr5Eqi8S8mqRiWFhursI0yAiEAz88QXP7fJlgkDBBbHAMRLWUgZQq7RBCqDlJHUwhgYAy2ljERsiGFgxPLGLaFr3ocq+Kiay8FMlX4xCnD89AllCKJJrCmrE1YgKolqRV5dU+ajdYUkKbskuTp58cyp4/fvupP+AJHv1xKI6LUgQluXPl8//ckHWEuqlQOPgfbQ+ewLX/zk5z7+wQ//7tzKXKHdyJKNWLAxxhR5aZS7vU7Z6ZqUramTMphZpdoI0yyLETGEEEOSJOQ4hsgqWvVl3siA3HjKJNf9q3VWFWnS6HbCyZPnz5+7WqvXksQmyeYokU6n68uyLAMRERNTlpj1/ElRORJuIUcYajfJF91CwVDYXCjEVeaS57k1m3hEW6xYlQRsWCNY2DAMk41KAYBLoAi5ykde+MSHnvrYT//az7zjLe/81rd9+0N3PTxaHxOIhavU5WaDnwKIdR0lrtHvCrgiTtymjE3WXxNa/0oyhv7bb//X3/vY++2Yi7UQOKBhoGy8NdLvDCi4cMzG27v33/mt3/jNq+3W+z/+wUszl0zTkuMoIQRvUfqiNICP3mU2s9TttN/7K//xHa9/66OHXw8IYIgSAgzEI3gUL0++3DU926yVKBiGxZKC1AvEM5RglaIvPEVmawwbMgB89ACz4VozWWwtnrz88r277yFNEiVUOSAFpuClE0xHrE8dgQKcomqVijEA1lRCQXYmQUmxFIIQ1PSNQajqYBASgwgC1FaUKYECwqq0p2dnk8wGjSostA7rgEuoW5RQgnKSJCAAgZRVQJXhi8AY5EX7+Innv/mt31jH8J849/GHASJ00wFocr2xMKH0eeJct2zXk4ZHnF2d/cTnP/nBD//u86ePzazOiI2KIrEwRGptgIBF1pd1e7XVNmuIrq8xJala8tGPXUVVTWmIKU0dkyGkf+CbwAAGB0ZjiL1u0Wp1zVZfZWViInJEBP3SKphbPGO5lhORGOL8/LwP3ma1L4XdZh2VBBQ2FiIANGlwYmC2WPyF3/ql9//O777qrofe9g1vf/c73314+xGqWlTAQAzQavM1IN60qu+f1YYyeN25/qZXJ93Y+uznP11Q2UhNwSFyUGIoWJnFAhAOzrrYKyYGxn76x//N0d1HA+SxN7z+7/xvf3e2vWAY1nCVoWwEj3lZWOdszS2szv/m7/zmI3/vtQZG1dJGHY0AxKn5yYWV1bGBQQ1byxnCEK6aCAQxSulRG6pUhcLKSoCIEIi002nNzM88uO8hYyz8JsQTiXCIHEABsNViE9rk4HWDgxUWKOl1T5NuwXlVhImcv3B2bn6GrVWmEIPSxjdLlAjBQLPRWss1KpsqvqnyS2aIENLUtaV99sJZi+RruXHvK0tn5Np5CLyJIOvtJ4QIMc50UfQSeenqsff/9w8+/rHfP/bic1w3STNJh7O8bKdJRt6japBgNgAxkRKAdrvdTtsUHZRpHUQUsXquVTjQXmzFGHbv3jk4OOzDH86N8D6oCjM7oq1O8cR0g2Uhv+JuIDeJha5FkG6v1+108zw31ty6bFaNYDMbk6Wu/5Vsmo2mqjrnkuE0FOHzJz//ueef+K+//Utveewb3vzGN7/x0TcOY2gDNQhEWmkfNxzSqFrtX44n4+T09MtnT9YbGbMBAisLuHqphPrSlTIv1MfXPvbIgd37E6QWes899+3ctnNqedokjqwjjVvZqyjEwolJvQ2nT51aWFvYMbgT3Mex6hl00Xv6mafTmg0hbl2HpCzVZakyG/ZFo+li0JtWzFZaa08/9+zbX/0OwK3P6uItf76iPcFsrV7RxrpfJ5ygDEQCAfLCC8dmZ2bTsZSIg/fszHrJjxr1JkvX97wlS8oagjEMQPu3FEbR8UV9oHnq/NkLc5fv2HbX1wOIyA0vhfRBRDa61jwkQi4sXv7c05//wO9/8PSFcydPn+DUjh/cHrT0FLuxa2vG+8KomP6gwqoU0q8KxxhiiCRmfS8SqAAqKtYYY61hrtdrc3NzS8tLnU5vfGL3H0Khm5iJBFwpKYi2AsdXwYrLzeK1/lGWvt1qra2tpWnK/Eodd6wVw38rdjZWslcistZwZpLUkNjz0+dO/teXf/33fu3eo/e98y1v//b3fPu+0f2CSEpMhkjRr9ToRkSzUbB8hetZWl2MCEFDUQSTUSQ2wiwsJMz9dL1Wy5aX2xOjOxyyBDYCZbtIbMqBWBkBBoa2gEjN1YjJe68hLiwudjprPLhTr9V4X7l6eXlpmYmSxOVl2HJKrGABKdTn4Y4jd525crFeS4qiAFWyL1TNOFWh7dljz3RCp25TU8EMVQke/yHt8Lz1VVLVyuTg/PmzIYYUaSUs3AAgUnRbXYj2OuU999w3Mzvb67U1lsxGt/JZzAF6dXbm5XOnj2y7y3wdgMhWZZVUoiZEhkSUAZLCLeVLx0+f+MgnP/qhTz5+5vJ5OJNkbnjXoJKUYa2SD1gSRCRErKg6VJhIpXKlI5XY95JgQlWxJCIQiCwMgBhCBEIIAGamZ+r1Zt6TifHtAwMDPvgvx01bb4wgSBQi69V+2tTEXQ8it/75W5S44l2SFEXhnNMNxQaJrsfiSeIGBwezLGu12r1eF2lmrbXOMZFovC5mqX55rVar12qt2AkaybBUpwkYw8awMhQIUlRo6AZMVh+IEl46+8LLp1/6b7/yy2983Ru+5V3f+qr7X7W9sUPAFkmAt5zQ+nSeSu+/jqc3h5EzF852i7ZLbdBcteK8CVCldRWdsoZgDWpJLUUSEQ1cPa3HvGqoY6iqXHNzvQZrLUVimOWlpdWVVdpJrH1QM0QBdOnSpanpKWYuigKEdQxiMKIKyHbbrYfvvu+uo3ecu3hJyyrB4Y29oSreOccvnzw+PT+5Y+d4UfRSW+s/rGvDENoiLa/ucDXUWERVRbSqnW1p7Lxxg1EGgVgjQiGdyakrzhnDRlSvWU9E4hVCluwbHnvjs88++8wzTw0O1fO8a5N0PevhSCgldLvl88df+sZH321hiMh776z7Kne3r4V0Zj0jFIasV7lsD73Lc5c/9rHf/9wXP/uFZ57s+p6n0jSN11KydcFF1THWFwIIKYhVtD9vSVW0irW/POVbkmSNRkNFO+2eL5acTdkYZy3oT/y+imhUVZH+BrjRK3zNTXfOGJtltdKXrPDehxiZWWL8ktT2rQRsmyO+mRXKTApRwdza7C/9xi/+7uMfePC+B9/4ujd90zvffce+u1U1JVjYjalaX/LO+1hGRGU1MOuyqAqCvW55t1lBwgTrkAlKUh5qDDnjnEmIYSBbQx5VtWQiG2J2xqpqRDSwbKhfXac4OTnZaXfq4w1O0Ct7G7u09GvTDLWHDt7x0IMPf+D3/nvuc87s+pbQL2sbZmHkPj934ey9O+/mqsG7H5Bdn85U0jvphzGvzBDStd+1hRQXBcva2srU5BXr7DWopFopEgy7Xi8fGZ543UOvO3vinGOX2YxTlOsPQgiJs2kz8eJPXzhH/RcIzjnon9pIZH0VC/epUJlszzx1/NgTX/zc4x//0PnLp2zKzhnT5Hpa8+LTJOn0euwMEVel2I2VulUCXj0wQ5We4bosgzYiEWxxAyqD7/QK45LdO3Y3a/UkyQxDEYX4q+Wrv+pm/+u/0TljLTnHxlC8BSgY7osPjTWpNb08z3tFFV7dmGd9hUX2a1xOIoupYWhgqMzzTx/71BPPPvGLv/kLb33zW1//0Ju/4eG37hjeFRErVuVLPnYvZdBARNZyAG3YqQgBJFVeUQlSKrGWSM6caMTSwkLRKcRodUO2KiNE1VorMfpu6Ma81W718m6SptVLHkP0Es6dO1flbp1Wz6Zb+AiCKoMNwPfefd9rHn5Ns9acX13MMkusXNVxFURMDHacd3rPvvDsu17/zrptbKkI8CvErX2hHYHWRSX65W1SzKTQU6dfnpy66pypAkw2kHUVrwRANJY6PDB871337dq+q+yVOhiZuWrdEIIC3SLPbJOz5OyF81OzM0e2H/hTmc5c94owbagbxSM8/sSHf+o//duTl07BSn28RqwB4jXm7WJiYnit3TKZhShRFaGCdEOO0McOrRhpXd9bqFIZCaQqG5rNKBGbnS9DA8ONrOGytNloOmMqjSIbXtebys3rvX/4CHKTo9VuOeuKokhSk22tvOg1nOgGIpZloSrWchmDUpTN4AWRJXIQ9kJBaKvvyU01A/10U0g2Ek8lRMcmQU9KO25jGaaKKz/3uz///Olnt4+OjT00XLeDJQpB2EAfuZYq5s0QS1SFyRA7SKBXvHUCFD6axKdJbdfOg/tW12rNxBiKEnkLLIqKNVZEfCdsGxgfH5lITLrx4AQxqj957mVKETTY1CgJbZ5kJc1gEt49vnvv6IGJ0R0LayuVar4fHKgCQmAiLcrOuQtny1DUbUMrKkUAJiO8laapwmu+2X3WW4QhNzscEF46c2qt19JB2hLr0XoonWgeGkl9vD4+nozt27k3oURjn6KW9dwqq9UoYi1vTc9Nnj5/Yv/EDseZqtLXmHrVvsJLVXkeXOt8QL4obM30UHTRfv03vq55zz963+O/8dFPfLRodygSkQHYNLP5dkdEjUeDrYlV+Ctxs0TK0XKfOlQBEKHCkUxYK9eClpY4BiQ2JeljR1TSCAJt3zGRJImQBIqq4iOIyDBEgjEksj4gTqUsfZKavJcvr6wkSVKr1Zxz1hhiMsYyc/AVI7CFsSJRVRK+rnO/OtI0FZGgoR8ur39NUfak71wWQ4jLywuLi0vO8cjI6NDwULNZN8bEGGOQGKVqt6s6Prz3pDHE3KY2UqFOIovSekmbJJogHCAxraerK0LOUB9NVAAiuyVmAcBKogBb0+v0QgzkrI9AAKyHIBlDVrPf8va3/Q/f9n13Du5r6XyOVorMYMCAQfDilQgwdD0LxpsqGBAqkRSFvvukWlpni4Q1mhAgJq0DZjwd+In//0+WsXSGIFrpOK/LHpiIFJbNcG0wQw0KVZUoEfGl0y+8fOWkJNFZ5yUoK/dHCmqapb7bjWU5Mji2d2z/GLYfOnD05MVzUAs167ov9HWzzAMjjTNnj0/OXW3srFt2JlLFYRphIyz9zd/2A+2vemMhgJCj6CF/4eyJHknCFjcYQYQYtIxJ6V5/92u3YeTgtoND9aFuZ4UzXu+jAlR9N084GWy6Vmfhc09/6i2PPkrKlhJsjgn5mtCf2VfenQWikB5K7RtWR1/zOToLmFvM509OHT8ze1om8rvecqhoFZfPXV2dyfuJu0uYUxuBEAFojMq8gaBV3HHdL4zMkSVoEASYKiLtxylCUKIQym6npzNxZGSEHXPC5CyJiFRWG/03vxKARREfCpAJ0c/NzRBT5RiSZTVmttYwm2ZzYD3MQd+ltTIrcjfXblStLmUsy7LM83wj4o2hlHXD5CSxRCDWEOP09NW5+ZmBgcbQ0FCjUc/SelbLgo8hSPDRe1ENpAKmyNKV7sL8tLelchAgeBFCpWIoQrtVrKjRJLFeclbIDW4mrBtaJvHkQxqIiOuMvEAKDNqx8eHtO0cGh7LuQPfnP/xzx3Y+eM+ue4/uv3uCtwsWhzGRouE5Vuoyg75wAesbiYChpq9vBUAiEFZQ9cktm7kAAokIDnYurAzWRiMKB2KoAcn1uygzCBAGbR2EbiyXvpxbmW/la5JEGNuv+66HaXm3k9gkiO4Y235w15EITVwqFVMHvSHGlBhlfnl2anbyrl13qUZVSwBJ3MihdV0eQusawq8QPqRaSwLxCAEyv7JECZGBaL+IthU+E5dIKz5890ME2TO+e6gxFHodWI0V1b3poiiACMWZpUmial0Lf41JV28KIizrpoQMiRCgLBBy+Dbal8PZk1dfeOnM8StzFxfa86XJ60O1cthjLNmxfc/AYmf6/EycU5SF+CIQmIwSg0AqRJsxM6O/6KsAXoXWZeZ5hGcGOaKoVQuDEkS8GOmFrl/pzc1NJbWsMTyY1WuDzQHnrHFOVcsiVpE3gOB9jIFYRSIblihlKFW12+uZqv2TeW2tvZV/GRgYGB0ZaQ4MxDLeQkSkzEZUu71e3uv11wyQuMQYMFsiCsEba6wxZenZmKIo8ry7srKcpun27bsGB4a9j0Sm6mwj4kiCxAYqVorlk1dORJt7m1cgAkBYlAKsCHk2qJBYFa6SUfWzdAG46v4UlsgCUzVgKGxhjiSNscau3TtHRwfyYq0T2q3eolU6d/z0wMuP7xrZu3ds/317Hzq4445DjSMJahnqCdiBDQwEIHiqWnvlSzLuW+9aGUsxxloOKErkAmIo9/3crwcRgTDYwipkvY1QnTNnzp/q9tppdhM9YYjRURQv995x18TAhCLumNjeF4xvtNlv2f/JoN3uPnPsmbc89JZ+WfpLGSZvNB9ucCJf2mC5H0XKpcmLly9frlLXKH5dmrMBIxyC37dn7+5duxySiYmJNE3LdiEe5Nw6p3vNLzt1/uzkytT+4YMgYeKNjO5rnROp9pMS+QIWLi5deunSifPLZ4/PPTvdvupqJpe8tr3mrFnuLZpaIsYj4/Hx0ZE9I2vTq6tTqysz7dhG4WPkWK1IA1YVUtYbCa2+s0zwUgQuxAYDimUpikq9V2qghDgREWRJFkNYWJjzUVKXDAwMDA4OOue4cgHdlJyIdaYKmI2zqqYSlbFha8x1Go3gfQwhblRVbkqIGpskiZdSRSoystoYQ/QMJmI2LKrWWGOtFkUIPkkSQMqyJCp73S6UmW2SZFAmYiETYzQMIemFPHDhTc+bXEhgEigrR0CDemPJWDZEGrDecyjKAlpXWDIrIZgysg8KDGJwPGluHxo5MEE1VpRz+ZRLKJpgrdpaljfKNfQ6vQvnLlx+8vSxHfWdd+y9696997/q0Ot2YrtBRkgNbNXtGqERfbmwir4yBVuRgucvXvjpf/czy/kKp1TGnrFKGhmG4nUVdDATACb3v//D/+2ePfcxTIxBTCxQPPvSM+Cba+Ecm9Arirw8euBgpUHfu2OnJeabEc9KsImJVl44/kKO0iJjEgY26u63vBza1Nd++RbtFvbUyZMzMzNVhnuLMh41m83du3cDGB0dcUlSGVMbmM0qKFFVzVGSS1cvvXzm5O7X7Ktt6ly+tolVhgBaIH/i9OdPL59+efHEyanjy+VCmZVlLU+2m8jBF2U0QSHaUEGuxFDb0mDTZOTgyPDese1reWuh1b60lC8VvdUIBSTWkyQUReKyDakTE4tKZX2urAU6HV1xJvHdwOpY+0JsNabXzlWDg8l9AWVidmwArK21V1db42PjQ8NDWykw55xEYTZZlrXbHTasqkniNsRaW1cnGyOqWZY55wpf3PS2hOCtNcxccRwbewsbrn6geknTtMKjfjVunUgLMXR7vaGhEWMSiVoVulRhrVUEALVmTYwGG4P1SoBW/YsGRIYyhkgU7aujGCRqICZ6iBcoR2IvBGW4YezZP9EYqddHGz7xRdINJgBAQ4QjIAHIQytmHMrQHEpt3bY65Vr7wvmXr3zsmU+NhP/62B2ve+t9b3n1kVc3uAHYavrO1tJZVTXrv926mTZYY4mgqiXKdq/9xBeemGnNwQV10TgliUQUt1Q4iMkaGyX63I81hle6yxExlLGW1ErkV+evPP3CUy5LwBQkKvffm8oz3RDVG80UxcG9+1OkJXqHDhxsZrWCtChLViRJsm7crYDAWLJ64tSL0/NThyfqkXiLWnKLTuRLk/F8S8fT9ezDw7/00ktlWTYG69XDrS6WsVHuobzIx8fHR0ZHCy0aWfPAgf0nrx5LEhe38LlEBAixZrVkZm72C8eeestr3lYDC4TpayijsbdUS8bgTDIzPfvsiWenMbnkl6mJpOk8ckEEIcmcFy8k1bzJioZTIqXSR2+sseNuqFnfuXN0ZWplYWq+tVhKC91OCYsy72Zpam747cqhVa6cmT1l4oVeyzu1pH0VdIyU2WyiMTY+OCF5YFiQAHazgvMKMSbxl5RCVIKrivUgucaSbLNi6j2AIhRf3b3uc4LXZgGVItcY2pqcRwZFbAzmY2XSyt69H1ZHQqBQRrV1KEFywCDZiYndE82RxtB4U6yqFZBE8gLfr9owbTY6sTUMFQpFTNRlWQ257t21Z7fbdXj3wYnxidKXmauzqlJlWLJxbKE1dIvOguS6TMUk3BysmSb3YpuTdSnw+kTx6p5ba0lYUzEplygjQiNpVv96eeZyEUuumm1veHaJS4pWr2lr+3ftCSgj5K4jRyeGRy+tzLKtBnJcE/HkZWENrbRWpuemD04cEggRyxbjlT/ooZs0tIObXZiPqqlLPAIx3Ri+WWsPHDhYdWkF9YcPHQ6flMymMV7fZkWVCj6zk/NTCipR2OubyPlrEkQUpNZG/u63/MU3venNx2defOrsU6dmz0y1L0WVouiaxCQ1p0LRBCFlQiCrxIY0khCJal6qsjVAqO+tHdp9uLfcXZxcXZ5eCV2gjTKUqeENQK3erlIDu3K+KFgSNq5SSTOEhB2lgclT7rXLZKuSA11LeqsoMd0UIL6M2j7HGPI892VZOT/3M6wtT8iAibqR4pdUhX25ZJzCKEgQCaRMalkSkkDVpG4NDJAKgSqDX6lGYDICh2AgDgWABmr7sOPO7W7AJLUsRr+CJVVEH5QRWag/oYtIAbUVC0s5a09cQC3URmRoz+CeN73xTUfGjx4ZODqAIYsEYlhdVXK5fswN3UCRbGEilaAAO4LRsijVqyZerCi8qYaKbbCwzFpdv4mBfUTlcBkjRKFnzp3qFm1XdwE3STo0SvR++/Y9B/fsrexOtw9O7Nm1+/TsZefSvqZzC7sRNRqbrK22n3r2qUfvfUzXM68/tGO9gKvA3OrChQsXjDWG2Us/DLlBMJk8+OADTFzdkyNHjzhnqC/WXq8ybyV9HZ04c3K2PbO7udfeJBBiuVmv5/rkpC3h1SuMqtCbfQ199ZFIZYnFrHYbb6vteu0Dux6Yx/LLV1587vxTlxbPTy1NtldazaGmt2Ww0RsRw31vFoQ0cyJUhiIg9gjOxYzJJm7X6O6J/RMLU0vlWli9strr9owlo7ZqhAAYpAK1laVE8NBoQKLCajVY0RARgwZHDLGs3FeuKCofl1tdL7GCRLVCk5tHLoYIoj4vStUt3Mo1MmeRqBr7cn0yqpGVpc/myJZvkS3fu75RKFekAkNuMA5ap+IrzNIKIvu1xkomHQmqEII3Ejl469XAjWNox+D4ntFsxEkj5Mg7vuXF17IMQOV01i9gR0JkA2OEWdmFZPVqe2dj++Gdh+8/cO8De+87NHBoAA2HZBjjVlOQAyOIYHN+z8161frmzXwjI2mhNWuHmw03ZGfXpklESCMFxSbNQH07ZRGN4rWW1OrIREJUIaOTU1d98IkauYHlYEWZ55Z42+j4cL0BlAlcF8WuHduiL1PK2LDINdBj0yQWqg4vnjwRq5HCAMMwmY3eTr2urt2H8q9snxfIhStnr05fSlL2objVIG+2tPfQwX7wRjQyMtpsDpaxuJUbc0S8dOXC2Ytn99y350aSW66V9sT111+2mtetI4KIMPP1zffXYc0N4PiVg8j6t1WOVQ42QsYwcXTvoTftfeNyufjSxeePXTo22b18aelCz3TEFvVBq5ZAUhS+8LlaZpchFY2hlLyMhc0yTqLJkvGJHS7Y9sHl5cmFpSvd2PGwoAgOIGXHzpJlQ2CuOsz6vD8FFqmG0QkxwRq1UDaGQoxMVPY61KxviD425IaAKEmE5/4qMbhGTIR1sbZa6yQEY+xWpQBDrkHoCtu1islZWIjIGCgzsQIhILeZsRk6RVnZkVcIwsqIIFHS9fwPQkTdosxcJsaEa5p0xFg2pu+C1e52nbMRKiRRghuiwbFGY3ttx+Ftpc29LducRwnVu2usDQxLxhCpUtHJiUwjG5RCucdohUHb3NPY95rXvf6u3XffsefoMJoMTmAcjEPKSECmunrTbyZxDDKaEhyREvfTQyKpZl/L+otH1YguIgM9vGfPe3/mZ+yQ+53H3/9T/+knVUEpU3WTdAOUFUQUwYGzpCYdtbAiEi2WeksvHz8ZejEZuPkKbaT1Tmvt0NEjAb4BF5Eb+B3jY/XMWSbWyq+5/xyFYK0JUeDw8pmX59Zmtw/uzJAZ9Kv7aVrrt2ZU7m4kRMLEQpVbJHHf24kZWjksrPej6qb6rBoNCnry2c/Or03WJ+pdnyuxXqesVwAYHBt1zdRDPIJCdmzfbmwtxmpcrKwnMpvf2Kxny4tLp06dePN9b1Iw4IBSxINZYQxqWwElj2ViEgNIBG/tAzdVAxMYEUCEGLCP0RnTn/OsN9HVXf/xDcyRfSXZzHoMb5BsRIcNNMeS8UN3HHnTHW+5Ei+9eOn5F88/f2n50tzKYpdyZTSzoRxFEIlByBJZoxzBVIo3BG8Eap3hxr768K59e+4Ji5PLk2cXtYOYw0BCLDRUagXDVTtTv3ovqByAgcpbdXOQZT8bl36P+HX6qPV0RhAZZmsES1tabIXoJlH6DbH69eUkAECvKNjBJWQsEWtUH8kbi34zqTIqJS40qq77cQkTiRGQhDQEFEndKlcBCKJoKPPAqg5qCXXksYACTQzsrI/sHpzYOcYN6kjbmzKaUOkaNmKZ3lpvoNG0xhXdcsAO9dZ8uVC4Mj2y48gd9x197V2v3tPcu88eztBkADGmxiUw9lat8cqgKj66eVPxxnDZrettuDE8esdYG52dY9uN2ChgUaHK1niLCrQv61AWa8T2xyfDXLh08czpc81GM6rcdCfsFF07kH7u2c//9b/310OvkBAb9frM4rxzrvIU2qLvqt5JImK2vLS6Mj03u3/wEPUnVJCIiESSWye9VcBFsm4kvbm8Kk5Fq+siipAOugvLs2QlaEn25j0KSlhcWfgn/+KfNqieUBK8L9SDqbParg9kN4rTAAg0Rj174XwVlUTfTp2tQmYB5QgCsp4JUIfUJIoYAGeMD2CFqeyoVJWVSQt4RWAwg5yx3SJPXLbh7Xgtr0F/gHTmFokTe04kowwWrmYahw/d8e5D3zrlZ46dP3Zi6vQLF16cX57npjFJ6RLRENR4GEOGo5JUCncuPcEq59GnA+n4kZGx3SOL00sL00vFMqQHXwaOsDFaOCOWwVb6vhUbUj3ta0zEQhiBQIyg8EBlUMmA7XNdBGVT+UwEBm0NL3mTm2CmyMIszCJ9+SdvVTfdUhRAAiORogRlibV6WuR54XOwqob+GwgORnz1h0UgVYiRS09q5Vq5OLV4ZXFtTrgEBSNCFjDGUygRJQIZ7A6e2LNjaEfTjai60OO2j15t/9yM9O3dWJjV1pLMFU6CZkVWi/W99fG7D9718KGH7tt53yCGUtRqaBpYg8SCjaFNx2Z8WaY763H+Ky0ThXGoJyARR8igAlVovCFW5r5B/RZfEoAWlhbysmdTE2/2WwKDMoqQl6fOn756XqOQqLGmDLE5MghSH6Ne3xKtRGQsra4uP/n0k48eeYxAgkok2P/7S9r3szCh79fezzXXM7MqcCgR2kX7+OlTgdQxid7qJolLzPMvPRtLkHKSJEG9q9vmcF0kkNzcCTGp2ZdPnJhfm981uFNCgEvWuisvnX4xjxK4NpAO3Hfo3tRaAB79ofFeJbWOgKhgRCExcC1ZDVq+fPI4RIvcD9ZHjh69y7KV9SKGWQ+5hSo10kZOxDddFF+5x6qDCy6W0Rg7YIYcXEQcdmP77zzw1jvbVx698tyFY8+de26+O7u4PCtJiIkX68UQjIIQud8eEqxxjr33UXqj28d3De3Yfmhiba49f2m+t1SWqygLBbxGhWiVoxi10ZTeloAFSgCkTIxKDhhYKhHRuoS5rHrDlCS6wttcNTBfWxHijWG9zGwMk2GOHLgKgl4h7+VQ6dOrTh+TkA9FUXZKX8hyaK2uzc/PG+Zt23ZBq4FELB5sqDQ96yCqTOSDX/Nr56+eXisWW92VyEFsqVwKhcihmwsPIBs2ZsBtP7g9Hcuy4ZokYbmY6zsLWaJI/ZWtbIWNsBHrQkKF0R6G62N7x/c9dt9j9+29ZxyjQxhoYtAi7cXQMM2AyP2Bvtfx/F9xi+hW1z9Z9z3NUG/7XuIShutbXPY7Z+WmkV1lDa8QIUTEM+fPrbZbtgmkdFMSsBpYx0ZraZa3u6l1ZVmOjg0VwUNv3MkF651b7MwXv/iFzl9q19GwYGKt3CfoyyiaCsum0wBvkbNRvzFGIO0yn5mfCyLKVBbB2eSmP6rbaw8MD0ET78UwU6BIRbdV1GvpLYo/NDg8dHly8tKVy7vu3ZPULOCmZmd+8H/+4ZmVRZcNH9x9+Bd/9ucP7NgtkOml6ZMXTiZpbXm+9bpHXj82MMwkEQEIAaHQfH5p9u/8g/95cnLSsr33nlf9u5/6mZ0Tu4kQ+/C4IYhmgeG+iPkPKxKpuvUtGAyyFq7CrQYaNbhh1HbXhl99z93T97x1uj3/9MnnXrz0/Ex5daW3UqKgGnsX1aGgIvclIkdjDJMmWMwXLdmsmQ1mA4PjA7ETZq/OzV1aK9cU4rn0ENQ4EYahFkrTNKHZGAXge77bKRObWmN6IpRlhffGWle3rbCy1llca60sry0vLs0rBZBA7dDgRFWhAFBrNNYvi40dKKvxtklaSS+2ru/rbkPk0LIrK/nyWndNSXq+UxS9XtEm1qLoASALFV1ZWsqy+kBzKHU1BUfK7PDOyMXq6uri4uLCwmK7XFn0C5KWnKk6jSgCCp8DDtlujOwcGtk1mgwk0kDhyhV0YxkpklXLloj7OnFR1TKGQuo8IC0MmKH7dj/4wP4HHzzy0JidaKKZwiYwNrIzicIakyo02bIqrh1HsMXzdYP0BdXqNYmSGFuiyhRE+2KXzVpB6cvEJUVRREiEVGcYRWKIhg0MeYq4WVOSEiKUHXt4MAWE5186FhFFIpvkxoiagFp9oCzLqNQrfJrWYghJrb7W6cZQstu0ONgi7grMRAy2fOXqpeXVubGhOwsUfZacmJhwCx2dRIkaDVsiytGL2lcYWbhCC2ZiMpZsT4rA8oUvPnll8mpSywLpBqRuZUP6L16SlCGEIIasM9aqdQn1R+9szpyQLTDNZfBX56aPnXjp4XseATkLXWqvdKWIVsuy6xG7eavQvPDFb7zvV37yP/yUraVSmm/75m//2z/4Q3smdq72Fi9ePBMNjY6PFOi1Y6s0RbvXCs4j0xK5g70yfyXvdouiiGUYGhoaGB1NGyMWyRiSVwhMv/q5M6y8XjplVTLEVg1IBCGFHW+O3v3IXQuPvHMyn3ru3DPHTj4/X8wvd1ZyU5jMDdaSIrRFIhlnDClrjLFdthPYgeEhdWH3wM7dh3etzq9OXZzuTgEZfChjId28t+QXh5JxKwsD6VAzHRgaHYSoj4VHUZoeWeoU3bX5panO5NX5C6ury9YykRJHkBDc2nKLyFUlz7RI1/MSW6dGjRqjQ6Nu1FVj5W6FIACiCWcnTy30Zkopo4aIqBxBAopU0753kVIhRS+2V9YW68mACa5Za06u2l63NzU91ev2ur2uJBrrElwpJkZTQhU1NA/Q+K6xHbu3cWaRoUDZjR1vgzdiQJlJKUALSBDxsGQdsw1mQBsHxvc99OrXvurQQ3vM/kEMNzCUwJoAK0wKGINgiMjQelCw2cjypfPeQ4cODQ4OLrZnTIPJ3jK5WxeDMAGJsT301lpLoEDMYKiUN0+xqQrrgiAQzPTi9OTMFZdRtLc8sc5ap96oO5jOylohSqJZkgYpyXDVBtXt9pzbPFHRwGyIDZEuLs3Ozc3sHzoYUYYYYwwxBA1qrzea2yyxiUhizWprqYO20b6VAxN7+FjGoXRU+um2Xpm5WmjJFkGq8T63yE2SrNvqsiRsbFHkpc/VhayeqYZrcWQ9gxNxNqk3m5cuX3aUMaiEt1mqqVbhHyWwqU3JffqLH//5//Jzq73VwdqgazR/4wO/OjhW/4vf8Rf+1Y/+85eOv1CGMm2kD736AU1jOmDVSTKQJAO2h86//L9/8jOf/ESn0wmlr6R6Sdr4vr/6w9/znX+5B3Widh2ar7ukrwZEKjNU3ZyJKUoMsKoRCgA34JxaS2YY9QPZvgfvfXjuzpkXL7/04tUXr65dvbR0pdVa5kbD24IjsTFEpBRBFCUudxYkiLMuGUjGR0ea+2vLiyvzF5fKKWgnxDxAdL4zS96tlssjMrrcmakltSRJ0jRd9FO9PF9cWJheml4oZtOBNJ1Igy+UwobeQaMAlhURCNpZ5xTSTqedSt1aMzYybsgSCW+69d7AclHo+s5avuoyV8bSZY5Z1VTz+LyKaowAE9uoXqVslR6i3W4yf/ZSu9POssxkJqlRZESLYEhtgNHBwwPb9o8Nb2vk0imTMmgnaCg1RIvIotT3RjDRUmT2hrs2Q23v9n137bvr1QdetWtgx4TdYcDDGDewJIxSLRMZUjZ9qWWVxlep7qZt8wYRcsssbnxs3DqnHRURQ3L9QiIB4L1nNc8892yrWK2n1QRcf+rUC2Q8MYEJGnAdsbpRDqegJApR6JWpi+cunrWpVSNCNyFWWTkjVyx1B5uNPQeOJsQaxbHpxWJuZSmShBCtdetF/Woin6oGYmsMWmurTz/z1ENHH1o/gQ1unm6mghEfJDXQoO/95Z//3f/+AdrcPhFDzPP8wO7D/+ZHfjqhNCKeOXe6DCE1LiKASWijGLcZlbByr1tsH9s57IYbST3Pc1NzMytTy/kKU1+Se0NJ2IrCJfbZ548tFSsT6WglxoksgUUgwuIy14ud1z7y8Pd8z3f+7K/9Z03QLTvveM87vvU73vOpL3zi8U/896GRwdXW2l9891944KEHnn7hyYLK/h+U//69/+E/vPdnQ1kePXr4H/3jf/D4449/+MMfrtVH/uWP/+j+/Qff8ZrX1zj9Q0pn1hEEGya/W0JSIYJaBgtCNXeqgWEAifZG7Pi2Q7sfOfS6lbh6bvrcCxefefbKF1fzlcgiRtUJjIqJiqgJZw0TQmjla2vlKhsM7qk3R2p8OF252l6YXsyXCwVSqhVlnCvaqWZJSKSj1przi6d7vV6MwinsAHVkjXI1lgz3kzxSAUdAK3MCH8N6JTuk6YDGMpicXYyh3Ixk12sf1ylrmSIh1NIMJftQKKtKII5EkaEwRKgGOwIGMUaiqA55LKihXbQry+vAgIWdqE/s3jWwrVYbdwV6K7RCqRTSBWCtS0xaFB7RmggbjO25eqxlqNWk8cbXveWO3XcdGj88itEMro66g2NYh8SCQQZOQQFbg2rd8Pm8afxx0zGkIPDeHfseeeiR9//+pVozE/Gyzv5F3tyams2mV3/h8tlf+c1fftujb7aML77wzHMnnlHjq4kV662uW8n/LUo2qgZx0+T85Gp3hZvRJE705ro+Z2zw/o2ve9M//Dt/f6Q+lHd7sfRrvdW/8Q9+aGp52nvfbDbX/WXIwABRBQqIgbB88bmn/tpf+msMSwZkwMy2KmyTALLhk1hphZuNJHZClphTZ18+Vc0QZKrSHBHpdMr7jix6Cc6kArk6cxUGIsLE1QCuGxGBFBNDE//in/6LBw8+KEW0xpbw//nX//N/+ZX3Jk231X+LyBJAJGwQijIvw/T85LmLZ4fvfHUKo0peYhGLqFJo3u6tmpFhUt17cF9Z5jarlRz2Hd5/eOeh/770gXSwFqwGG/ffceQ9737Pf3jv/xvasSQNFD00L3uH7jqsGvft2/fqNzz67PEXu/BJRu2V3oWrl9PXvPUPrzqDm5rh9LUT/Tq5GtrSqK6qCWUKGcXYCEa8Cffsuedde95+IZ49M3vq2Oljz194caWz0oqr9Yl6MCU4dno9ETW2ErZLz7fY2vpEY2Jk+/DBkdZse2VqZXW6owuAQ9CyB2fWZxFQnQHkUioFa6toSUV5ozTJ6/uMbklSFZG55KDkimA6llKYiGoSgok3ZjTEITWoG+PbvTRLSCmSRLLQwMiJY+XfKZVmnRhQI8bHGAm5RhigSSbj5nhtYN9AbTRrDtYiyl5cVQqqIj6okOOM1WnO3EVmakUnH01Ht8WRhw8/9ODdj+wZ3jtiJuoYrGPAwTro+syHqiuEmKp5u+v/VeU6uqVOmm9SkdGNSewO/APf9wOff+JzS8sL6VhW+I7JLCdspN88oyJlyNlSGbs/+R//9a+//5fyPJ+cm05qzjWdWooxrvPYQrqO6ULQCFEpPSkLNCAeP3s8R8HCdc4k5LhZvTNQFKuHdh/dO3igiQE3WI3Ly3dt23lp+rxLEki0fZ2oUYWRJEI8ExuEhF84/fLcyuLY8FjJ6kkhxFHYQVlIIUpCrMoVRyHKbF0ZC9tIKvioBCZ9MzqL4eGh6s5fmbt4dfaKS62xRkUYfB2CqIq1trvaSRvuoaOvOtg4ZOEEkYDX3POaX5Jf9F7IQokMGMxQBhODRAMhgsPc4pWTp0689s7XMoyJVskgoZpLyAabSUBv0NYXV+ZUo0BaRTdYLdBzjjtld2RsXEOGzBWQTi9vew9n1No8+O//H/+nx978xi8+9+Qzx577az/4Q9Nzs9nEcA8R1vZ6+SvT7X+Ys3i33K9rSumVGrWqi1SaGE8NMO3YtefhXa9tfUP72OVjx84/8/Llk+2wslyuDIwN2NS2izVyrByUjRhqUc/YkAzZ4frA2N7h7lJreWpp4Wo7X8nJF0QmtVn0vnIhMZZJwErrMhPGprfdOojQpoyMKQQU1oq3va6u5t24LlvAcmdp46o2J/VyWYSuMUY3h0swC0DMlEBDZd6pgLAAUI7KIhTECgzQwPCewW37tqdjSaiVgfNc12KMZIQBA0VMEMhqQsG6wjbj8Hhz2+GjR+7bf88j+x8cwcgABgk2Q9MhMepYIax07ZOWV2ir+Arl3gTUkd1/+K5/9r/84x/58X/RWes1BofavbW6SRUeEjeL70xKCJDz81eYiBrOZFm706Yowfssy/qKEgVILFlDVojBcNbFEAAWyLEXjyW1hBMmooTtjdUcAXsfGGZ0aDxFzSFxfeiUocaQKBEZiVu7papOYURIpKDGRJb5xYWx4fEtLlBGJFQmKVEhqhHEwkZh2cH0S3n9AcD9v7lfHbNMhgT6yc99+tzFcwMTTTakykwkEq7pCQAzyMBsGx5vpoMJMgaXUWG4bhs1m3kT1SpQ1YdZqy5gEiJlBHZQH4+//BL9OQQtfSjIIvq4urYYd+5UJwpqo20So1FiKVBtd7spEgkxcVnw4stQyxpFrxgeHptrt2IgRHLsnv7i53/sX//Y5PKkTd1f/LbvXVpe/sgTH/NeRWO/bnadp+wfEYh8BXAjZpAnBoCAwqO3e9/et+37htnO1Jmps59+6bMzvdml1ZlmNlhS6W2IQGABRSEfAHZsranty3bv3dnc325NFu2Zbmcu73XaVcurIwtBpWelre2nCkD6b/WN9UUX8rKYXi6WWosamaKBWtUICrGakqviN4bckNia0aSKvyM28l5lQiJk+5wlBZBEFuGoAWAk27Dr0LahXcM8YKnGgXyIeYheY2QFV0gEZ8TGDrSLsfrEgbHDb7jnTUe333l44GgCl8IxiGEsuOr/Z6mUZiqEPyLjPAYS0JCtf++f+y4pyp/+T//P5Nxks1njHKJRSJioYvfApnpj0lpDVROYXi9PbNPnxd7t+4lofnFBaL31lwlqVaKGwGmfg5qem5qcnCQRUo4+6M3SGYJqoSa6XRM7M6QGm60po6MTFI1RF8stug8SrcqxRgCk1ly+euH4ueMHDx9SVmUFExNHFRVRZVVSpvWGQ1Q92bGPRlUnMQMIEgB4CaWWDPTQnpq94lILkhBBIkp8E7kKIBHbxnfWbb2KnpkMgUYGR4aao3P5jHAVqTFJQN8kCaSx8r20xlyZutpDr0ZpKb5Wy5JorbFlKKZmp8pOb3zbBIxlMhmnyLu7RncSTC1paknw1EwHE6TDtRHpap0aa2UXJWqcPv67H5qbvKpcbNs28bd/4Ad+/X2/8Xsf+u3B4THVYFENFLjl5vMnAyLE5GB7ZVlLahaUwI1jaE9j511H73n40Gsm166+ePmF588fu9K6nLuyMOJtGbgnLAooxYJiz3eMtem2bN/YRGd30V3pdhZ7S5PLsRfLbiQyCTmCssKs48jW2cA3vCVUaiAD0RCkDVgiqniUSMUmzbblbkUKYAMGk0apcKTS53ClSY0cvCkrbIBBfS9N7B0f2zFONcpN0eOyKMsIsQJSY8S6yC5aF6wRdjG5e9/99x24/4HDr9qJ3U0MNzFUQ71q5FWoQqBKCpZrx+z+ER3KTGxC2XD17/+u7334VQ/92u+877fe/5utpdXAgZ1ymsAQk1EmwxZAp+VJMVjLynan7PTe9Po3/LN/8k9Onzr9v//IP99YijGW0aiIxlw1ZWezADl/9uL05ZkAcSyhDDeVb7CqLa1DNjEw4ZCs88PCwHBjxMTExERD2NJ4KcRK64M7YhnybvGpT33iu971F1fCKrzCqwQJogCpUlTEPheLqJuN3KT9QSbVkqrmaYUilrkXxAzZ6ZMnEcR3CxW17FQVREKbHveqYKNS6GhtJEUqiBKjM46hw42Rkdrw1cVLWgoTMQwRGVgiIgizFY1WmIWfe/rZYy8ce+0DD1nHRbtTtvLxie1TV6Z/8G/9cG+t84/+8T8eG9+mJTor3eFs6HMf/exIzBLU6pz1lvIg8r5ffN/xzz47f2Uua9a7RW5LriHdt213d7lbH01Cu/iX//SfT8/NxE7Zi6tUJCh8VG+Uid0fLYjcqlP2xs/L+vTGNDGKaGEsmDSwGktUN/v3j+x6eOSR3oPF80vHzs2fffHCc+dnz674mLM2RxuFFJJIySikKGOES9x4MjI6sm3fxLb9E4vTy7OX57QVi25lsU1OjVEYwXq1hbbEuBtsvPbtO6if36vtO7Ap4npl59raBRMQiTgCab2W5z0vgZlVVUl7oYAAI6BBjO1sju0eb46lahVWu6FXIgiRNYbE1F0qnYgukiKt+cb9B+5/4PADh7YfvHvkXofEwjkkCdJEk36C3Wd/TNW5ueG5VbUZVlvYH2I8svn4oiScQqVOzQePPHjvP7jvr/3lv/rJJz7+0Sc+8uKJ5yN0pd3KiyKr14PEbrfLMBNj46Ywr7/v9e9+1zf+hT//5xuufve+ez/8gY+9eOK4YdNoNjrtVp+kbIKZpeAE2cLU0nhzTKyPLOtNOv0BRNWMuOpBtNd6dx64e9fo7gR2XVOhBuborkM7GttUlZOtg41BxMIhsgfgrF3LW1NT88t+1QYznA2P1sezmgtarls9cn/KsvaXzcaiWSeJCIC1RlXb7c6OgR0WvJYvr8yvjDfHas2MRBmOhSNviuvKsp8Oj4/YI3vuSpGWRdFImwwWyM7hHbuHdy+szarrMwBVHwOtPwhVZRUyJpWBmcszjQcGjecB00BDa2Ygq6dhtURpFmZW3v3Ob/1Hf/+ffeTDHz13afL4U8dlofg/f+xH3d9PPvDff/fylauHdxw4vOPAvrF9y3knGciG3RAX9AP/ww+gCJ979rNl9GO1kYnD26auTDJbNaamzFHJ8rXdllt8Yb7MUS9/iIdAFIjw2BhDL9R3VAWA4Fk8o0TIka9hecFPr/iFY+efP3bu+Yszl2ImXdvxzksqkYUEiMYIW7EOqRUXS12eXlq8PF+seu30Z6UlwqxMwnwj2NGGqyVvlV2uGz5X7Oz1DIPZ8lkl+BAUSDMnGgNF1GAHefuhieZEsz5S78V2ST0yxGwBLnJPZIisjYnpmobU943tvWPnHW+45w27mrsnMG5ha6hXzSwGzEj6Y2z1mtNX7YOIUl9Hj81usJumr/wVP6vN0Ev7eXE/RSQCWuhElJdmLy8sLJy7cOHq1auz84tFUWS17N477927d+/46PjRQ4drJqsh9QgRYXZpfrW1Njw8srKyaJ3bxAjD+7cdqKO5troy156OptzCsfGmga72b3tZykA6eGjbQQRNrIFCKESElbA0OTNJRFv1ZgIGGyGASkCCFwgc1+/cdSchXpg5F8gX6vsN2bBcDfSF8MZwR+1TpJXRdHXOMYZ6vZHn+cTYxI7a9qXO4nJvsVRPzBRhNanAaIOY35gKwsr7th3IbN2CgygRVR4256fO9kxbnfTNGxTQ/mUQElUhBPLca+HAzgODjRrZeHryZEElXIoAaYfUJQOjw4ODQ6qS53m7lReFj6Xft2dXPa3Pt+bml5bv2X+XhVyYvrDme8yuYep7d+x2RBH5pYXLUWXn2D5mPnn5dLPZDKt+rDaye8ceqFRJ3NcEiAAQBEWVJlgGI5pN+pP75q4eIaKM8AoJ8CV6y1g+NvXCUyefurByfiEsLfrFkgvbrIAEBsaAQtTEpE6NzWXx6sLc5fnuIpADHtYbq8aAblJyW5/GpH1pMwKv5z5yTePpBu4Yiqg02gxKXOFLIZhEKdHmKHYc2jOye1xq0pZubqJJVGOXiUxMEm0Uq2WKZmqbIxh59d7XPrjvVUd2HxxAs4FmDVmGxPZfoCqs0Jt6eitY+g1sG4TmHyWIBNosDDMJ4CV6KdXCwTF4NV+tp5klY0BQLcsyS7P+QGFQ7nPrElp3e7dgQRBE9KdEkcAwbOpBimBF2G/4pWFLv6yuN1g7ZBFCQilT5QUrFBRBEQiq0LzoZWlt/RoskAoYKIGg0BT1AgpQCiiiAiWKquWKUfUBloyttayNlnqV9TscETJkAVGgVrgs8+B8apIIYRinKSkF1o2R6X1yA0pAAlslSswoCm8tB40RHqY/VYO2lD4BNnACZQQNyrFmqobTFCAPoEQ0SA1IVVfzVrM2CEgueTV9gYgdWBE8Sh+1YWoOIohAsiLtOjVSNcQQCZEDQBYpAcvacWSaSCUUFIWsFWN1U9H8Jw0igEQUQOVbbRGJYPvdWOtjw9dTfQ2qSqFEXiDvottFvoTlY5efe+bks9PtqUtrF7wtlUQ4uMyBNWiIvhhpDnI0LiTtpWL24kJ7Ie8t9lDCaTVqZB3j+zsMM5ikP9ulIjX6H6/v70REsmmEwRyFQmREVh+BGsyoGxjLDh/d6RosBnn0XSnSoXpkdFtrDWvZM+XWFsnekQMHdxy5/+hDd07cvQN7tmFbQNlAHVADs2WQn6wHbnpj1UU3Rocr/3GASFyfXL3+bkVFUNVqrIuoqmSm8i7RUJaGiJIEjFCUecibjWaEGrAXX5a+ltUYXPh8Q3MBk1gQF0BSzZPRis++zheq6r1W0kocxor+60SVtjho8MbWIDnYYH1IicISEqEq4KxYUiq9JtYZH6um+TJ6Y5xUrf8bvTLXmgNh3ehug6gpQyRijTGBQUJeStXIbCgaI1Wr+SYTV7lU938CQRURIEKMkdkww/sSkGt1s/0IiDVRBShqUGMtPOAq4XGAtYXPU5f53BtjxRBYq/bbEL0zrvLfT8GdspskmUFl9Gxavm2Nq3EaCrHMsAAhj0Vm0tKrOFgQQ7jaOnwpzn4NRSLXaYqBLeyvYiPR37LrRoVERIFECIN76LWks6bLT5x/4sTUiTOXTi5258wgddESI9H5jrSds410OKGadKhYC4uzq2tza725DlaBLuCQOOM0sWRFtb8rVi+kcpUDR0ZJoiTVeDfLBqIao0johWAyREYy4txoUt9dH9w3YJpsKGoMElHmsVkbVK/ttU7TNuq5G7KDd+6++9EHXn9k4o4ROzaIkQRpA42q+M2b7+jGc5KtrP51JMWNdt9/tCZ5N7O9kpsqTfSrKSf3oVG+rCuRW16yfBkCJ+knOBufXS9fyh/kTup1w9tfuaDxZWP3TZwZrvt1VT7OX+ZdWP+hG445zFvOf+vtlxufKd1KgKpfY4M9b/qAKsfdLZxW9b8550tY7qI92bt8dur0M2eemly6NL02EzOfN8roIilb44Inw9a5uvZk5cpCd76zOLOKxf6m7ZAY9HMiVq68v0iZFZHFU9BNfVpUlVhtkQmSATOyY2Rs/3i2vVakRVHzRezBlxwpQ936NF8sh+zgcH1k38iex448csfOo/sGDhrYIQynqCVI18WUX+4dwJdn9Xj7uH38sRZb/9SBCICtnFlPOyX5CBHEJSxcaV89df7kC1eeP7X4UodbOXlOybsoRoOLKGnEjmiXesvd2asL7blOsZZrSwFKyJIyK1c4Qn16XKBBKUSWYGKvBOqwDXCGHXvGJ/aO1cebbenlJohhMFli3+lwAZdnNd946MAjd2y/86E7X7072zmOJoESWIOUYYzAkMO6Nx9uI8Pt4zaI/HFGIlW5q/pfJlaoJy8QgBaxJMAC5qfaF56/eOz5M8/Pd2fn/UJIg9ZhU6uFakkN1zCRW4vdpdnlpdnlcrVADtOXbDBvBCMQjkE4eKOlBQbRHEvG9owPjQ80Bxq92M21EEPOpb5U7QE5mpwd3n7o/kMPHNl2x6HRO8cwPoBhCxpCbV1RanqdlrWJtY4M3waR28dtEPljxZFrT73/+cp4NZII1FfGvxBCkaMzF2fPzJ09MXX85ZmTZ6fPrfhl1ELSyBJjQoypzSzZEHxnsTd/bn5trh0WFQqTQgJIYQ3KNWAItREMbB8a2T9WH6lTDaWEkGvmHLGEnuceOe/2DO557d2vvXfv/TuH9my3OzJkDpmDNbAGNoHbJOnRV9xXgHh7Fd4+boPInySI9Bu9wZFQtegKKqNJUXgP38JaD/kyVs4snHnp8gvPXXx6uTff6rUFZdrIYKFGYylNM5QvF/OzCzOTs6FTGacBDs0hO7ZjfHzXWDqUeROijSWVIRfuOudd3aWj2fD9B+598OD9903cU0ezgaEMtRQp9x2hicEENutTptcvR7ZotW8zHbeP2yDyJwYi/d5tJRZY3dAGChgCCkJaoPz/2ju3niaCMAy/38zsoYV6wiNRaBs5pBqCJkYvvPSPm3iJiUADgUgC0dRSAlaUtruzM+PF7rbFiqfEIPZ7rnvRJrtPJzPvvF8MrZEYWMC18K7+/s3qxuvdg71WZ78nTrSKZahEEEY97SsfsWs2moetQwBTN6em702TJEindQSyURQZo5UuVkuLlStzj+eWa7O16/KaAvkIAoQ+AgVPghyIIBxc1iZP+eCoQQ99VhHuiCXCsETOWSJIb81aZNsOWbUWbBptkpA96PTQ9hhHBN1D9AlHKzsrm7v1+tu1tjnuhJoKQipp4sT3PaWEJWiTwBISOGMpcTKhq4VLs3dmqrfmn9de3KDpEkoSqoQiQagsByBcPzY3/G0p779Jr0RaygpxWSIMS+S8GYkWuNEsQ5YSs7AOiYXRiBMYCeqi12w3N5sbL3dfbbW2Pn5pewWKbFeEsL41sZNdT/bUJXX5YeXBs8Un5alyeXImQBhiQiGQkJQG1Ya+0FD78Tfl6bZvxKEpcJKfQoYl8u9r5lT6RmSZZZs4LUkqqDbaDTQ/2EZ9a319Z61xsPc5Oe7YrieC2t2l+7cXHi0sV4uVEiaLCAsoKMjT+Y6z0kmjgw3TdVO6J5zeLmOJMCyRiyaRvkq6piuE8EgZ2AhaIzaII0Tb+5v17dVOclKtzC+VnxZQLKAo4AIEPjwFKX6wDvoVibiztlQFP5EMS+TCSCRt5bD58ARtjScU4GL0fPgnOCa4CEZhQiBUebMgDfLpWXaYJcKwRMZXIvmVANGfsZvu1FokbnDDQuW7tgBsf+HhnRrn83sS+dnnGeYiocb2l6eXsoelkleuCAGBrF4gbSMRee1NrppBFRC/9gxLhMnmFQgQsjZJyqZwIz9qSQ9uCZDZ4Y8gWFYIw4y7RL5b9jM8wDhfpAgxMvX+TwXC2mH+u/doHPZEGIb5e/AfI8MwLBGGYVgiDMOwRBiGGUe+AgMNpv2zZ+qIAAAAAElFTkSuQmCC' };
var cabLogo = X.logo && X.logo.data ? [{ columns: [{ width: '*', stack: cabTxt }, { width: 68, table: { widths: [64], body: [[{ image: X.logo.data, fit: [58, 28], alignment: 'center', margin: [3, 4, 3, 4], fillColor: '#ffffff' }]] }, layout: 'noBorders' }] }] : cabTxt;
cont.push(cajaRedonda(cabLogo, 62, { fondo: C.az, borde: C.az, r: 6, pad: 13 }));
var tipoTxt = (d.tipos || []).join(' + ') + (d.gravedad ? ' (' + d.gravedad.toLowerCase() + ')' : '');
var celda = function (l, v) { return { stack: [{ text: l, fontSize: 6.4, color: C.gris, bold: true, characterSpacing: 0.3 }, { text: v, bold: true, fontSize: 10, color: C.tx, margin: [0, 3, 0, 0] }], fillColor: C.tira }; };
cont.push({ margin: [0, 9, 0, 0], table: { widths: [150, 98, 92, '*'], body: [[celda('EMPRESA', ni(t.empresa, true) + (t.condicion === 'EXTERNO' ? ' (persona externa)' : t.condicion === 'NO INSCRITO' ? ' (no inscrito en la nómina)' : '')), celda('SUCURSAL', titulo(t.sucursal || d.sucursal)), celda('CASO N°', s(d.id)), celda('TIPO DE EVENTO', tipoTxt)]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 8; }, paddingRight: function () { return 6; }, paddingTop: function () { return 6; }, paddingBottom: function () { return 7; } } });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal')
cont.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ text: 'ACCIDENTE ' + d.gravedad.toUpperCase() + ': se suspenden las faenas afectadas y se avisa de inmediato a la Inspección del Trabajo y a la SEREMI de Salud (art. 76 Ley 16.744).', bold: true, color: '#8e0000', fontSize: 9, fillColor: '#fdecea' }]] }, layout: bordeL(C.ro) });
var lugarEv = function (d) { var ts = s((d.trabajador || {}).sucursal);
      if (!vacio(d.lugarOtro)) return ['Sucursal o lugar del evento', 'Fuera de sucursal: ' + s(d.lugarOtro)];
      if (!vacio(d.sucursalEvento) && s(d.sucursalEvento).toUpperCase() !== ts.toUpperCase()) return ['Sucursal o lugar del evento', titulo(d.sucursalEvento) + ' (el trabajador pertenece a ' + titulo(ts) + ')'];
      return null; };
    var horaTxt = vacio(d.hora) ? 'No informada' : s(d.hora) + ((d.horaDecl ? d.horaDecl === d.hora : (srv.declTrabajador || srv.autorreporte)) ? ' (según declaración)' : '');
var horario = vacio(d.horaEntrada) && vacio(d.horaSalida) ? 'No informado' : ni(d.horaEntrada) + ' a ' + ni(d.horaSalida);
var dot = vacio(d.hombres) && vacio(d.mujeres) ? 'No informada' : (s(d.hombres) || '0') + (+d.hombres === 1 ? ' hombre' : ' hombres') + ' / ' + (s(d.mujeres) || '0') + (+d.mujeres === 1 ? ' mujer' : ' mujeres');
var b1 = [sec('Datos generales del evento'), kv([['Fecha del evento', dma(d.fechaDMA || d.fecha)], ['Hora aproximada', horaTxt],
lugarEv(d), ['Área / lugar exacto', ni(d.area)], ['Horario de trabajo ese día', horario],
['Dotación de la sucursal', dot], ['Dirección del lugar', ni(d.lugarDireccion, true)],
d.gravedad ? ['Gravedad', d.gravedad] : null,
(d.afectados || []).length ? ['Otras personas afectadas', (d.afectados || []).map(function (a) { return titulo(s(a.nombre)) + (vacio(a.run) ? '' : ' (RUN ' + s(a.run) + ')') + (vacio(a.cargo) ? '' : ', ' + s(a.cargo)); }).join(' · '), 'full'] : null])];
cont.push({ stack: b1 });
if (tiene(d, 'Daño material')) {
cont.push({ stack: [subtitulo('Daño material producido'), kv([
['Bien / vehículo afectado', ni(d.danoBien)], ['Patente / código', ni(d.danoCodigo)],
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Marca / modelo / año', ni(d.danoMarca)] : null,
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Propietario', ni(d.danoPropietario)] : null,
['Descripción del daño', ni(d.danoDescPdf || d.danoDesc, true)], ['¿Involucra terceros?', ni(siNo(d.danoTerceros))],
['Costo estimado', ni(d.danoCosto), 'full']])], unbreakable: true });
}
if (tiene(d, 'Accidente de trayecto'))
cont.push({ stack: [subtitulo('Datos del trayecto'), kv([['Sentido', ni(d.trayectoSentido)], ['Medio de transporte', ni(d.trayectoMedio)],
['Origen', ni(d.trayectoOrigen)], ['Destino', ni(d.trayectoDestino)], ['Medio de prueba', ni(d.trayectoPrueba), 'full']])], unbreakable: true });
if (tiene(d, 'Posible enfermedad profesional'))
cont.push({ stack: [subtitulo('Posible enfermedad profesional (DIEP)'), kv([['Agente / factor sospechado', ni((d.epAgente || []).join(', '))], ['Inicio de síntomas', ni(dma(d.epInicio))],
['Síntomas que refiere', ni(d.epSintomas), 'full'], ['Tiempo de exposición', ni(d.epExposicion)], ['Tareas y frecuencia', ni(d.epTareas)]])], unbreakable: true });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal') {
var P = d.protocolo || {}, PR = [['suspension', 'Suspender faenas afectadas'], ['inspeccion', 'Aviso a la Inspección del Trabajo'], ['seremi', 'Aviso a la SEREMI de Salud'], ['mutual', 'Aviso a la mutualidad']];
cont.push({ stack: [subtitulo('Protocolo de accidente ' + d.gravedad.toLowerCase()), tablaAzul(['Acción', 'Estado', 'Fecha y hora', 'Detalle'], [150, 60, 80, '*'],
PR.map(function (x) { var o = P[x[0]] || {}; return [x[1], { text: o.e || 'Pendiente', bold: true, color: o.e === 'Hecho' ? C.ve : C.ro }, s(o.f).replace('T', ' ') || '—', s(o.det) || '—']; }))], unbreakable: true });
}
var e = edadEn(t.nacimiento, fEv), ant = antig(t.ingreso, fEv);
var nacTxt = vacio(t.nacimiento) ? 'No informado' : (e != null && e >= 15 && e <= 90 ? dma(t.nacimiento) + ' — ' + e + ' años' : dma(t.nacimiento) + ' (por confirmar)');
var ingTxt = vacio(t.ingreso) ? 'No informado' : (ant ? dma(t.ingreso) + ' — ' + ant : dma(t.ingreso) + ' (por confirmar)');
var est = vacio(d.estatura) ? 'No informado' : (/[,.]/.test(d.estatura) || +d.estatura < 3 ? s(d.estatura).replace('.', ',') + ' m' : (+d.estatura / 100).toFixed(2).replace('.', ',') + ' m');
cont.push({ stack: [sec(lk && (d.tipos || []).length === 1 ? 'Datos de la persona denunciante' : 'Datos del trabajador'), kv([
['Nombre completo', ni(t.nombre)], ['RUN (C.D.I.)', ni(rutF(t.run))],
['Dirección', ni(titulo(t.direccion) === t.direccion ? t.direccion : t.direccion, true)], ['Comuna', ni(titulo(t.comuna), true)],
['Teléfono', ni(fonoF(t.telefono))], ['Nacionalidad', ni(titulo(t.nacionalidad), true)],
['Fecha de nacimiento / Edad', nacTxt], les ? ['Estatura / Peso', est + ' / ' + (vacio(d.peso) ? 'No informado' : s(d.peso) + ' kg')] : ['Cargo / oficio', ni(frase(t.cargo || d.oficio))],
les ? ['Cargo / oficio', ni(frase(t.cargo || d.oficio))] : ['Tipo de contrato', ni(d.contrato)],
les ? ['Tipo de contrato', ni(d.contrato)] : ['Fecha de ingreso / Antigüedad', ingTxt],
les ? ['Fecha de ingreso / Antigüedad', ingTxt] : ['Sistema de salud', ni(t.salud)],
les ? ['Sistema de salud', ni(t.salud)] : ['Contacto de emergencia', ni(t.emergencia)],
les ? ['Contacto de emergencia', ni(t.emergencia)] : ['Jefatura directa', ni(t.jefatura, true)],
les ? ['Jefatura directa', ni(t.jefatura, true)] : null])], unbreakable: true });
if (les) {
var evaB = null;
if (d.eva !== '' && d.eva != null) {
var EV = ['#1b9e3e', '#5cb85c', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff7043', '#f4511e', '#e53935', '#b71c1c'];
evaB = { margin: [0, 6, 0, 0], table: { widths: Array(11).fill('*'), body: [EV.map(function (c, i) { var on = String(d.eva) === String(i);
return { text: String(i), alignment: 'center', bold: on, fontSize: on ? 11 : 8.5, color: i > 7 || on ? '#fff' : '#333', fillColor: on ? '#000' : c }; })] },
layout: { hLineWidth: function () { return 1.5; }, vLineWidth: function () { return 1.5; }, hLineColor: function () { return '#fff'; }, vLineColor: function () { return '#fff'; } } };
}
cont.push({ stack: [sec(tiene(d, 'Posible enfermedad profesional') && !tiene(d, 'Accidente del trabajo') && !tiene(d, 'Accidente de trayecto') ? 'Molestia y atención' : 'Lesión y atención', 160),
kv([['Parte(s) del cuerpo', ni((d.partes || []).map(parteTxt).join(', ')), 'full'], ['Tipo de lesión', ni(d.tipoLesion)], ['Dolor (EVA 0 a 10)', d.eva === '' || d.eva == null ? 'No informado' : String(d.eva)],
['¿Requiere atención inmediata?', ni(siNo(d.requiereAtencion))], ['¿Acepta derivación al OAL?', ni(siNo(d.aceptaDerivacion))],
s(d.aceptaDerivacion).toUpperCase() === 'NO' ? ['Motivo de la negativa', ni(d.motivoNegativa), 'full'] : null,
['Centro de atención', ni(d.centro)], ['Folio ' + docOAL(d), ni(d.folioDiat)],
['Reposo', vacio(d.reposoDesde) ? 'No informado' : dma(d.reposoDesde) + (d.reposoHasta ? ' al ' + dma(d.reposoHasta) : '')], ['Días perdidos', ni(d.diasPerdidos)],
['Fecha de alta', ni(dma(d.fechaAlta), true)]]), evaB || { text: '' }], unbreakable: true });
}
if (!lk || (d.tipos || []).length > 1) cont.push(bloqueDeclaracion(d, X, sec, secNum));
if (lk) cont.push({ stack: [sec('Denuncia Ley Karin (Ley 21.643)'), kv([['Conducta denunciada', ni((d.lkConducta || []).join(', ')), 'full'],
['Recepción de la denuncia', ni(dma(d.lkRecepcion), true)], ['Forma de recepción', ni(d.lkForma, true)], ['Persona denunciada', ni(d.lkDenunciado, true), 'full'],
['Relato de los hechos', ni(d.lkRelato), 'full'], ['Medidas de resguardo', ni((d.lkResguardo || []).join(', ')), 'full'], ['Investigación', ni(d.lkInvestiga, true)],
['Aviso a la Dirección del Trabajo', ni(dma(d.lkAvisoDT))], ['Derivación psicológica OAL', ni(siNo(d.lkPsico), true)]])] });
var tl = lineaTiempo(d);
if (tl || (d.testigos || []).some(function (w) { return s(w.nombre); })) {
var bloq = [sec('Investigación del evento', tl ? Math.min((tl._alto || 200) + 30, 600) : 120)];
if (tl) bloq.push(tl);
var tes = (d.testigos || []).filter(function (w) { return s(w.nombre); });
if (tes.length) {
bloq.push(subtitulo('Testigos'));
bloq.push(tablaAzul(['N°', 'Nombre', 'Calidad', 'Lo que informa'], [20, 120, 80, '*'], tes.map(function (w, i) {
return [String(i + 1), { text: [{ text: s(w.nombre) }, { text: w.externo === 'SI' ? '\nExterno' + (w.empresaExt ? ': ' + w.empresaExt : '') : (w.cargo ? '\n' + frase(w.cargo) : ''), fontSize: 7.5, color: C.gris }] },
ni(w.clase), vacio(w.relato) ? { text: 'Sin relato registrado (ver anexos si respondió por enlace).', color: C.gris, italics: true } : { stack: parrafos(w.relato).map(function (p) { return rico(p, { margin: [0, 0, 0, 3] }); }) }];
})));
}
cont.push({ stack: bloq });
}
var hayCausas = ['accInseguras', 'condInseguras', 'factPersonales', 'factTrabajo'].some(function (k) { return !vacio(d[k]); });
var arb = arbolPdf(d);
if (hayCausas || arb) {
secNum.causas = nSec + 1;
var bc = [sec('Causas del evento', 200)];
if (hayCausas) bc.push(cuadrosCausas(d));
cont.push({ stack: bc });
if (arb) cont.push(arb);
}
var A = letrasArbol(d.arbol);
var meds = (d.inmediatas || []).map(function (m) { return Object.assign({ _inm: true }, m); }).concat(d.medidas || []).filter(function (m) { return s(m.medida); });
var vistas = {}; meds = meds.filter(function (m) { var k = s(m.medida).toLowerCase().replace(/\W+/g, ''); if (vistas[k]) return false; vistas[k] = 1; return true; });
if (meds.length) {
cont.push({ stack: [sec('Medidas correctivas', 110), tablaAzul(['N°', 'Medida', 'Atiende', 'Responsable / firma', 'Plazo', 'Estado'], [20, '*', 52, 108, 58, 56],
meds.map(function (m, i) {
var at = (m.atiende || []).map(function (id) { return A.map[id] ? 'Causa ' + A.map[id] : ''; }).filter(String);
var resp = (m.responsables && m.responsables.length ? m.responsables : s(m.responsable).split(/\s*;\s*|\n/)).filter(String);
var cum = m.estado === 'Cumplida';
return [{ text: String(i + 1), alignment: 'center' }, { text: s(m.medida) }, { text: at.length ? at.join('\n') : 'General', alignment: 'center' },
{ text: resp.length ? resp.join('\n') : 'Por asignar', color: resp.length ? C.tx : C.ro }, { text: m._inm ? 'Inmediato' : (dma(m.plazo) || 'Por definir'), alignment: 'center' },
{ text: cum ? 'Cumplida' + (m.cumplida ? '\n' + dma(m.cumplida) : '') : 'Pendiente', bold: true, color: cum ? C.ve : C.na2, alignment: 'center' }];
}), true)] });
}
var concl = (d.conclusiones || []).filter(function (c) { return c && !vacio(c.x); });
if (concl.length) {
var CC = [C.az, C.ro, C.na, C.az2, C.ve, '#6a1b9a', '#00838f'];
cont.push({ stack: [sec('Conclusiones', 120), { _alto: concl.reduce(function (a, c) { return a + Math.ceil((s(c.x).length + 30) / 105) * 10.5 + 11; }, 0), table: { widths: [22, '*'], dontBreakRows: true, body: concl.map(function (c, i) {
return [{ stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 15, h: 15, r: 2.5, color: CC[i % CC.length] }] }, sobre({ text: String(i + 1), color: '#fff', bold: true, fontSize: 8.5, alignment: 'center' }, 0, -13.2, 15)], fillColor: '#f7f9fd' },
{ text: [{ text: s(c.t) ? s(c.t).replace(/\.?$/, '. ') : '', bold: true }].concat(rico(c.x).text), fontSize: 8.8, fillColor: '#f7f9fd', lineHeight: 1.08 }];
}) }, layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i, n) { return i === 1 ? 0 : 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function (i) { return i ? 2 : 5; }, paddingRight: function () { return 6; }, paddingTop: function () { return 5; }, paddingBottom: function () { return 5; } } },
vacio(d.porConfirmar) ? { text: '' } : { text: [{ text: 'Por confirmar: ', bold: true }, { text: s(d.porConfirmar) }], fontSize: 7.6, color: C.gris, margin: [0, 4, 0, 0] }] });
}
if (!esLK(d) && (s(d.ds44Part) || s(d.ds44Genero) || s(d.ds44Cphs) || s(d.ds44Matriz))) {
var grave = d.gravedad === 'Grave' || d.gravedad === 'Fatal', gen = s((d.trabajador || {}).genero);
cont.push({ stack: [sec('Cumplimiento del DS 44 (art. 71)', 150), kv([
['Metodología', 'Árbol de causas (metodología del organismo administrador).'],
['Participación de los trabajadores', ni(d.ds44Part)],
['Representante de los trabajadores', ni(d.ds44Repr)],
gen ? ['Sexo del trabajador', /^F/i.test(gen) ? 'Mujer' : /^M/i.test(gen) ? 'Hombre' : titulo(gen)] : null,
['Comité Paritario informado el', ni(dma(d.ds44Cphs))],
grave ? ['Sesión extraordinaria del comité', ni(dma(d.ds44CphsExt))] : null,
['Matriz de riesgos revisada', s(d.ds44Matriz) ? s(d.ds44Matriz) + (s(d.ds44MatrizF) ? ' (' + dma(d.ds44MatrizF) + ')' : '') : 'No informado'],
['Enfoque de género', { text: ni(d.ds44Genero), fontSize: 9 }, 'full']]) ] });
}
var parts = (d.participantes || []).filter(function (p) { return s(p.nombre); });
if (!parts.length) parts = [{}, {}];
cont.push({ stack: [sec('Participantes de la investigación', 110), tablaAzul(['N°', 'Nombre', 'RUN', 'Cargo', 'Firma'], [20, 160, 80, 110, '*'],
parts.map(function (p, i) { return [{ text: String(i + 1), alignment: 'center', margin: [0, 10, 0, 10] }, { text: s(p.nombre), margin: [0, 10, 0, 10] },
{ text: rutF(p.run), alignment: 'center', margin: [0, 10, 0, 10] }, { text: frase(p.cargo), margin: [0, 10, 0, 10] }, { text: '' }]; }), true)] });
var fotos = (X.fotos || []).filter(function (f) { return f.data; });
var vids = (X.videos || srv.videos || []);
if (fotos.length || vids.length) {
var bf = [sec('Registro fotográfico' + (vids.length ? ' y videos' : ''), 260)];
fotos.forEach(function (f, i) { f._n = i + 1; });
var i = 0;
while (i < fotos.length) {
var f = fotos[i], ancha = f.w && f.h && f.w > f.h * 1.25;
if (ancha) { bf.push({ _alto: 200, stack: [{ image: f.data, fit: [380, f.w / f.h > 4 ? 90 : 170], alignment: 'center' }, pie(f)], margin: [0, 6, 0, 6], unbreakable: true }); i++; continue; }
var grupo = []; while (i < fotos.length && grupo.length < 3 && !(fotos[i].w > fotos[i].h * 1.25)) grupo.push(fotos[i++]);
bf.push({ _alto: 275, columns: grupo.map(function (g) { return { width: (W - 24) / 3, stack: [{ image: g.data, fit: [(W - 24) / 3, 245], alignment: 'center' }, pie(g)] }; }), columnGap: 12, margin: [0, 6, 0, 6], unbreakable: true });
}
if (vids.length) {
bf.push(subtitulo('Videos (medios de prueba en la carpeta del caso)'));
bf.push({ ul: vids.map(function (v, k) { return { text: [{ text: 'Video ' + (k + 1) + (s(v.nota) ? ' — ' + s(v.nota) : '') + ': ' }, { text: s(v.nombre) || 'ver video', link: v.url, color: C.az2, decoration: 'underline' }], fontSize: 8.6 }; }) });
}
cont.push({ stack: bf });
}
cont.push({ text: 'Registrado por: ' + (s(d.registradoPor) || s(X.usuario)) + (/asesor/i.test(s(d.registradoPor)) || !/Zunino/i.test(s(d.registradoPor)) ? '' : ', Asesor en Prevención de Riesgos') +
' · Documento generado el ' + s(X.generado || '').slice(0, 10) + '.', fontSize: 7.6, color: C.gris, margin: [0, 12, 0, 0] });
return cont;
}
function pie(f) { return { text: [{ text: 'Foto ' + f._n, bold: true }, { text: s(f.nota) ? ' — ' + s(f.nota) : '' }], fontSize: 7.4, color: C.gris, alignment: 'center', margin: [0, 4, 0, 0] }; }
function tablaAzul(cabeza, anchos, filas, cebra) {
var est = 22; filas.forEach(function (r) { var mx = 1; r.forEach(function (c, k) { var w = typeof anchos[k] === 'number' ? anchos[k] : 180, tx = typeof c === 'object' ? JSON.stringify(c.text || c.stack || '') : String(c);
mx = Math.max(mx, Math.ceil(tx.length * 4.4 / Math.max(w - 10, 10))); }); est += mx * 10.5 + 13; });
return { _alto: est, table: { headerRows: 1, widths: anchos, dontBreakRows: true, body: [cabeza.map(function (h) { return { text: h, bold: true, color: '#fff', fillColor: C.az, fontSize: 7.8, alignment: 'center' }; })]
.concat(filas.map(function (r, i) { return r.map(function (c) { c = typeof c === 'object' ? c : { text: s(c) }; c.fontSize = c.fontSize || 8.6; if (cebra && i % 2 === 1 && !c.fillColor) c.fillColor = '#eef3fb'; return c; }); })) },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 5; }, paddingRight: function () { return 5; }, paddingTop: function (i) { return i ? 6 : 5; }, paddingBottom: function (i) { return i ? 6 : 5; } } };
}
function bloqueDeclaracion(d, X, sec) {
var t = d.trabajador || {}, srv = d._srv || {};
var relato = s(d.declRelato), que = s(d.declQue), sug = s(d.declSugerencia);
if (!relato && !que) { // casos antiguos: separar el texto armado
var dec = s(d.declaracion);
var m1 = dec.match(/^Qué pasó:\s*(.+?)\.?\s*(\n|$)/i); if (m1) { que = m1[1]; dec = dec.replace(m1[0], ''); }
var m3 = dec.match(/Cómo se podría evitar \(opinión del trabajador\):\s*([\s\S]+)$/i); if (m3) { sug = m3[1].trim(); dec = dec.replace(m3[0], ''); }
dec = dec.replace(/^Qué pudo haber pasado:.*$/im, function (x) { que = que ? que + '. ' + x : x; return ''; });
relato = dec.trim();
}
var firma = X.firmaTrab, fechaDecl = dma(d.fechaDeclaracion) || s((firma && firma.fecha) || '').slice(0, 10);
var b = [sec('Declaración del trabajador', 260), kv([['¿Qué labor realizaba?', ni(d.labor, true)], ['¿Trabajo habitual?', ni(siNo(d.habitual))],
['¿Practica algún deporte?', vacio(d.deporte) ? 'No' : s(d.deporte)], ['Fecha de la declaración', fechaDecl ? fechaDecl + (firma ? ' (firma electrónica)' : '') : 'No informada']])];
var caja = [{ text: 'YO, ' + s(t.nombre) + ', DECLARO QUE:', bold: true, fontSize: 9.2, color: C.az, margin: [0, 0, 0, 8] }];
if (que) caja.push({ text: [{ text: 'Qué pasó: ', bold: true }, { text: que.replace(/\.?$/, '.') }], fontSize: 9, margin: [0, 0, 0, 7] });
if (relato) caja.push({ text: '“' + quitaComillas(relato) + '”', italics: true, fontSize: 9, lineHeight: 1.12, margin: [0, 0, 0, 8] });
else caja.push({ text: 'Sin relato registrado.', italics: true, color: C.gris, fontSize: 9, margin: [0, 0, 0, 8] });
var anexoTxt = X.anexos && X.anexos.length ? 'Transcripción literal de la declaración del trabajador. Documento original firmado: Anexo 1.' : 'Transcripción literal de la declaración del trabajador.';
caja.push({ columns: [
{ width: '*', stack: [{ text: 'Declaro que lo informado es verdadero y corresponde a lo que sé de los hechos.', italics: true, fontSize: 7.8, color: '#33435c' },
{ text: anexoTxt, fontSize: 6.6, color: C.gris, margin: [0, 2, 0, 0] }], margin: [0, firma ? 26 : 22, 0, 0] },
{ width: 150, stack: firma && firma.data ? [{ image: firma.data, fit: [118, 42], alignment: 'center' },
{ text: 'Firma electrónica simple (Ley 19.799)', fontSize: 6.6, color: C.ve, alignment: 'center', margin: [0, 2, 0, 0] },
{ text: s(firma.fecha), fontSize: 6.6, color: C.ve, alignment: 'center' }]
: [{ canvas: [{ type: 'line', x1: 10, y1: 38, x2: 140, y2: 38, lineWidth: 0.7, lineColor: '#333' }] }, { text: 'Firma del trabajador', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 2, 0, 0] }] }] });
if (sug) caja.push({ text: [{ text: 'Cómo se podría evitar (opinión del trabajador): ', bold: true }, { text: sug }], fontSize: 8.8, margin: [0, 8, 0, 0] });
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ stack: caja, fillColor: C.decl }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i) { return i === 0 ? 3 : 0.6; }, hLineColor: function () { return C.borde; },
vLineColor: function (i) { return i === 0 ? C.az : C.borde; }, paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 9; }, paddingBottom: function () { return 9; } } });
var tom = X.firmaTom || {}, nomR = s(tom.nombre || d.entrevistador), carR = s(tom.cargo || d.entrevistadorCargo);
var linea = '____________________';
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ fillColor: C.decl, text: [{ text: 'Certificación de quien recibe la declaración. ', bold: true },
{ text: 'Yo, ' }, { text: nomR || linea, bold: !!nomR }, { text: ', cargo ' }, { text: carR || linea, bold: !!carR },
{ text: ', certifico que la declaración anterior fue entregada ante mí por el trabajador ' + s(t.nombre) + ', de la empresa ' }, { text: ni(t.empresa, true), bold: true },
{ text: ', y que se ajusta a los hechos relatados y registrados en este documento.' }], fontSize: 8.8, lineHeight: 1.1 }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 8; }, paddingBottom: function () { return 8; } } });
b.push({ columns: [{ text: '' }, { width: 230, stack: [
tom.data ? { image: tom.data, fit: [120, 40], alignment: 'center' } : { text: '', margin: [0, 34, 0, 0] },
{ canvas: [{ type: 'line', x1: 0, y1: 2, x2: 230, y2: 2, lineWidth: 0.7, lineColor: '#333' }] },
{ text: nomR && tom.data ? nomR + (carR ? ' — ' + carR : '') : 'Nombre y firma de quien recibe la declaración', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 3, 0, 0] }] }], margin: [0, 6, 0, 0] });
return { stack: b, unbreakable: true, _alto: 330 + Math.ceil((relato.length + que.length + sug.length) / 95) * 11 };
}
function lineaTiempo(d) {
var txt = s(d.descripcion);
if (!txt) return null;
var p = { a: '', d: '', s: '' }, m = txt.split(/\n?\s*(ANTES|DURANTE|DESPU[ÉE]S)\s*(?:\([^)]*\))?\s*:\s*/i);
if (m.length > 1) { for (var i = 1; i < m.length; i += 2) { var k = /^A/i.test(m[i]) ? 'a' : /^DU/i.test(m[i]) ? 'd' : 's'; p[k] = (p[k] ? p[k] + '\n' : '') + s(m[i + 1]); } }
else p.d = txt;
var col = [[C.az2, '#edf3ed', 'ANTES', p.a], [C.na, '#fef4ea', 'DURANTE', p.d], [C.ve, '#edf7ee', 'DESPUÉS', p.s]];
var cw = W / 3, cs = [];
cs.push({ type: 'line', x1: cw / 2, y1: 16, x2: W - cw / 2, y2: 16, lineWidth: 1.6, lineColor: '#9fb0cc' });
col.forEach(function (c, i) { var x = cw * i + cw / 2; cs.push({ type: 'ellipse', x: x, y: 16, r1: 8, r2: 8, color: '#fff', lineColor: c[0], lineWidth: 2.2 }, { type: 'ellipse', x: x, y: 16, r1: 3.6, r2: 3.6, color: c[0] }); });
var cab = { columns: col.map(function (c) { return { width: cw, text: c[2], bold: true, color: c[0], fontSize: 7.6, alignment: 'center' }; }) };
var cuerpo = col.map(function (c, i) {
var ps = parrafos(c[3]); return { fillColor: c[1], stack: ps.length ? ps.map(function (x) { return rico(x, { fontSize: 8.8, margin: [0, 0, 0, 7], lineHeight: 1.08 }); }) : [{ text: 'No informado', color: C.gris, fontSize: 8.8 }],
border: [true, true, true, true], borderColor: [c[0], c[0], c[0], c[0]] };
});
var mx = Math.max(p.a.length, p.d.length, p.s.length);
return { _alto: 70 + Math.ceil(mx / 30) * 10.5, stack: [cab, { canvas: cs, margin: [0, 1, 0, 0] }, { margin: [0, 4, 0, 0], table: { widths: ['*', '*', '*'], body: [cuerpo] },
layout: { hLineWidth: function () { return 1; }, vLineWidth: function () { return 1; }, paddingLeft: function () { return 7; }, paddingRight: function () { return 7; }, paddingTop: function () { return 7; }, paddingBottom: function () { return 2; } } }],
unbreakable: true };
}
function cuadrosCausas(d) {
var X4 = [['CAUSAS INMEDIATAS — ACCIONES INSEGURAS', d.accInseguras, C.ro, '#fdecea'], ['CAUSAS INMEDIATAS — CONDICIONES INSEGURAS', d.condInseguras, C.na, '#fef4ea'],
['CAUSAS BÁSICAS — FACTORES PERSONALES', d.factPersonales, C.az2, '#edf3ed'], ['CAUSAS BÁSICAS — FACTORES DEL TRABAJO', d.factTrabajo, C.az, '#edf3ed']];
var cab = function (x) { return { text: x[0], bold: true, color: '#fff', fontSize: 7.6, fillColor: x[2], border: [true, true, true, false], borderColor: [x[2], x[2], x[2], x[2]], margin: [2, 2, 0, 2] }; };
var cue = function (x) { var v = vacio(x[1]) ? { text: 'Sin causas identificadas en esta categoría.', color: C.gris, italics: true } : viñetas(x[1]);
v.fontSize = 8.8; v.fillColor = x[3]; v.border = [true, false, true, true]; v.borderColor = [x[2], x[2], x[2], x[2]]; v.margin = [2, 3, 0, 3]; return v; };
var sp = { text: '', border: [false, false, false, false] };
var fila = function (a, b) { return [[cab(a), sp, cab(b)], [cue(a), sp, cue(b)]]; };
return { stack: [0, 2].map(function (k) { return { margin: [0, k ? 9 : 2, 0, 0], table: { widths: ['*', 10, '*'], dontBreakRows: true, body: fila(X4[k], X4[k + 1]) },
layout: { hLineWidth: function () { return 0.8; }, vLineWidth: function () { return 0.8; }, paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4; }, paddingBottom: function () { return 4; } } }; }), unbreakable: true };
}
function sinUnb(n) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(sinUnb); return; }
delete n.unbreakable; ['stack', 'columns', 'ul', 'ol'].forEach(function (k) { if (n[k]) sinUnb(n[k]); });
if (n.table && n.table.body) n.table.body.forEach(function (r) { r.forEach(sinUnb); }); }
function plano(cont) {
var out = [];
cont.forEach(function (n) {
if (!n || typeof n !== 'object') return;
var tieneSec = n.stack && n.stack[0] && n.stack[0].esSec;
if (n.unbreakable && n._alto != null && n._alto > 690) n.unbreakable = false;   // más alto que una página: se deja cortar
if (n.unbreakable) { var u = true; sinUnb(n.stack || n.columns || []); if (n.table) sinUnb(n); n.unbreakable = u;
if (tieneSec) delete n.stack[0].id; out.push(n); return; }
if (tieneSec) { // el título va siempre pegado a lo primero que sigue (sin títulos huérfanos)
var resto = n.stack.slice(1), prim = resto.shift(), sc = n.stack[0]; delete sc.id;
var g = { stack: [sc, prim] }, alto = prim && prim._alto != null ? prim._alto : 300;
sinUnb(g.stack); if (alto < 640) g.unbreakable = true; out.push(g);
resto.forEach(function (r) { var u = !!r.unbreakable && !(r._alto > 690); sinUnb(r); if (u) r.unbreakable = true; out.push(r); }); return; }
var u2 = !!n.unbreakable; sinUnb(n); if (u2) n.unbreakable = true; out.push(n);
});
return out;
}
function docDef(d, X, nAnexo, anexosInfo) {
var cont = plano(construir(d, X));
(anexosInfo || []).forEach(function (a, ia) {
for (var p = 0; p < a.paginas; p++) cont.push({ text: '', pageBreak: 'before', anexo: true });
});
var total = function (pc) { return pc; };
var nAx = (anexosInfo || []).reduce(function (s, a) { return s + a.paginas; }, 0);
var mapaAnexo = function (pagina, pc) { // devuelve {n, de, titulo, pie} si la página es de anexo
var ini = pc - nAx; if (pagina <= ini) return null; var k = pagina - ini;
for (var i = 0; i < anexosInfo.length; i++) { if (k <= anexosInfo[i].paginas) return { num: i + 1, p: k, de: anexosInfo[i].paginas, t: anexosInfo[i].titulo, pie: anexosInfo[i].pie }; k -= anexosInfo[i].paginas; }
return null;
};
var asesor = s(X.asesor) || 'Daniel Zunino Urrutia — Asesor en Prevención de Riesgos (Reg. BB/P-226)';
return {
pageSize: 'A4', pageMargins: [45, 40, 45, 52],
info: { title: 'Reporte e Investigación de Evento — Caso ' + s(d.id), author: asesor.split(' — ')[0] + ' — Integra Prevención SpA', subject: (d.tipos || []).join(' + '), creator: 'Portal Integra Prevención' },
defaultStyle: { font: 'Lato', fontSize: 9, color: C.tx, lineHeight: 1.05 },
background: function (pagina, tam) {
var a = mapaAnexo(pagina, X._pc || 0);
var fondo = [{ canvas: [{ type: 'rect', x: 0, y: 0, w: tam.width, h: 11, color: C.az }, { type: 'rect', x: 0, y: 0, w: 108, h: 11, color: C.na }] }];
if (a) { var txt = 'ANEXO ' + a.num + ' — ' + a.t + (a.de > 1 ? ' (' + a.p + '/' + a.de + ')' : ''), w = (MED ? MED(txt, 7.4, true) : txt.length * 4) + 34;
fondo.push({ absolutePosition: { x: tam.width - 45 - w, y: 18 }, columns: [{ width: w, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: 17, r: 5, color: C.na }] },
sobre({ text: txt, color: '#fff', bold: true, fontSize: 7.4, alignment: 'center' }, 0, -13.2, w)] }] }); }
return fondo;
},
footer: function (pagina, pc) {
var a = mapaAnexo(pagina, pc);
return { margin: [45, 14, 45, 0], stack: [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 0.6, lineColor: '#b9c6dc' }] },
{ columns: [{ text: a ? s(a.pie) + ' · Integra Prevención SpA' : asesor + ' · Integra Prevención SpA', fontSize: 6.8, color: C.gris },
{ text: 'Caso N° ' + s(d.id) + ' · Página ' + pagina + ' de ' + pc, fontSize: 6.8, color: C.gris, alignment: 'right', width: 150 }], margin: [0, 6, 0, 0] }] };
},
content: cont
};
}
function b64aBytes(b) { var bin = atob(b), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
async function generar(d, X, libs) {
libs = libs || {};
var pdfMake = libs.pdfMake || root.pdfMake, PDFLib = libs.PDFLib || root.PDFLib;
MED = libs.medidor || MED;
var anexos = [];
for (var i = 0; i < (X.anexos || []).length; i++) {
var a = X.anexos[i];
try { var bytes = a.bytes || b64aBytes(a.b64); var doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
anexos.push({ titulo: a.titulo, pie: a.pie, paginas: doc.getPageCount(), doc: doc, bytes: bytes }); } catch (e) { console.warn('anexo', e); }
}
X.anexos = anexos;
var dd = docDef(d, X, 0, anexos);
var buf = await new Promise(function (ok, ko) { try { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); } catch (e) { ko(e); } });
var base = await PDFLib.PDFDocument.load(buf);
var pc = base.getPageCount();
if (anexos.length) {
X._pc = pc; dd = docDef(d, X, 0, anexos);
buf = await new Promise(function (ok) { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); });
base = await PDFLib.PDFDocument.load(buf); pc = base.getPageCount();
var nAx = anexos.reduce(function (s, a) { return s + a.paginas; }, 0), pag = pc - nAx;
for (var k = 0; k < anexos.length; k++) {
var orig = anexos[k].doc;
for (var j = 0; j < anexos[k].paginas; j++) {
var emb = await base.embedPage(orig.getPage(j)), dest = base.getPage(pag++);
var Wp = dest.getWidth(), Hp = dest.getHeight(), ow = emb.width, oh = emb.height;
var esc = Math.min((Wp - 70) / ow, (Hp - 48 - 58) / oh);
dest.drawPage(emb, { x: (Wp - ow * esc) / 2, y: Hp - 44 - oh * esc, width: ow * esc, height: oh * esc });
}
}
}
base.setTitle('Reporte e Investigación de Evento — Caso ' + s(d.id));
return await base.save();
}
function nombreArchivo(d) {
var p = titulo(s((d.trabajador || {}).nombre)).split(' ').filter(String);
var r = p.length >= 4 ? [p[0], p[2]] : p.length === 3 ? [p[0], p[1]] : p;
var base = esLK(d) ? 'Informe Ley Karin ' + s(d.id) : 'Informe ' + r.join(' ');
return (base + ' ' + dma(d.fechaDMA || d.fecha)).replace(/[\/\\:*?"<>|_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110) + '.pdf';
}
root.Informe = { generar: generar, docDef: docDef, nombreArchivo: nombreArchivo, letrasArbol: letrasArbol, setMedidor: function (f) { MED = f; } };
})(typeof window !== 'undefined' ? window : global);
