const $ = (s) => document.querySelector(s);
const n1 = (v) => v.toFixed(1);

// azar fijo: los dibujos salen iguales en todos los celulares
let semilla = 7;
const azar = (a, b) => {
  semilla = (semilla * 16807) % 2147483647;
  return a + (semilla / 2147483647) * (b - a);
};
const repetir = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

/* ---------- Girasol ---------- */
const petalo = (largo, ancho, punta = 0) =>
  `M0-34C${n1(-ancho)}-48 ${n1(-ancho * 1.12)}${n1(26 - largo)} ${n1(punta)}${n1(-largo)}C${n1(ancho * 1.12)}${n1(26 - largo)} ${n1(ancho)}-48 0-34Z`;

const anillo = (cantidad, desfase, largo, clase) => repetir(cantidad, (i) => {
  const giro = desfase + (i * 360) / cantidad + azar(-2, 2);
  const l = largo + azar(-4, 3);
  return `<g transform="rotate(${n1(giro)})"><g class="p"><path class="${clase}" d="${petalo(l, azar(10, 12), azar(-3, 3))}"/><path class="vena" d="M0-50V${n1(14 - l)}"/></g></g>`;
});

const semillas = (total, radio) => repetir(total, (k) => {
  const i = k + 1;
  const r = radio * Math.sqrt(i / total);
  const a = i * 2.39996; // ángulo áureo, como en un girasol de verdad
  const clase = r > radio * 0.86 ? 's3' : r > radio * 0.7 ? 's2' : 's1';
  return `<circle class="${clase}" cx="${n1(r * Math.cos(a))}" cy="${n1(r * Math.sin(a))}" r="${n1(1 + (r / radio) * 0.75)}"/>`;
});

$('#cabeza').innerHTML =
  `<g id="atras">${anillo(21, 8, 99, 'pa')}</g><g id="frente">${anillo(21, 0, 93, 'pf')}</g>` +
  `<g id="disco"><circle class="disco" r="47"/>${semillas(260, 45)}</g>` + $('#cabeza').innerHTML;

$('#girasolito').innerHTML = repetir(12, (i) =>
  `<path class="pf" transform="rotate(${i * 30})" d="M0-3C-3.4-6-2.6-10.5 0-12 2.6-10.5 3.4-6 0-3Z"/>`) + '<circle class="disco" r="4.6"/>';

const ronda = (n, radio, escala) => repetir(n, (i) => {
  const a = (i * 2 * Math.PI) / n;
  return `<use href="#girasolito" transform="translate(${n1(radio * Math.sin(a))} ${n1(-radio * Math.cos(a))}) rotate(${n1((i * 360) / n)}) scale(${escala(i)})"/>`;
});
$('#horas').innerHTML = ronda(12, 84, (i) => (i % 3 ? 0.72 : 1.08));

/* ---------- Ingredientes ---------- */
const en = (x, y, r, dentro, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r)}) scale(${s})">${dentro}</g>`;
const bola = (x, y, r, color, brillo = 'rgb(255 255 255 / .28)') =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${color}"/><circle cx="${n1(x - r * 0.3)}" cy="${n1(y - r * 0.34)}" r="${n1(r * 0.34)}" fill="${brillo}"/>`;
const hoja = (x, y, r, s = 1, color = '#4f9a4b') =>
  en(x, y, r, `<path fill="${color}" d="M0-9C7-6 7 5 0 9-7 5-7-6 0-9Z"/><path fill="none" stroke="rgb(20 60 24 / .45)" stroke-width=".9" d="M0-6V7"/>`, s);
const rama = (x, y, r, s = 1) =>
  en(x, y, r, `<path fill="none" stroke="#3f7a43" stroke-width="1.4" stroke-linecap="round" d="M0 13V-13M0 8L-5 4M0 8L5 4M0 2L-5-2M0 2L5-2M0-4L-4-8M0-4L4-8"/>`, s);
const cherry = (x, y, r = 5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#d63a2a"/><circle cx="${x}" cy="${y}" r="${n1(r * 0.66)}" fill="#f0705a"/><path stroke="#fbd9a8" stroke-width="1.1" stroke-linecap="round" d="M${n1(x - 1.6)} ${n1(y - 1)}v1.6M${n1(x + 1.6)} ${n1(y - 1)}v1.6"/>`;
const lasca = (x, y, r, s = 1) => en(x, y, r, '<path fill="#fbe9ae" stroke="#e6c874" stroke-width=".5" d="M-7-2L4-4 7 1-4 4Z"/>', s);
const nido = (color, sombra, r = 27) => {
  const aro = (k) => {
    const q = (r * (k + 1)) / 8;
    return `<circle r="${n1(q)}" fill="none" stroke="${sombra}" stroke-width="1.3" stroke-dasharray="${n1(q * azar(1.6, 2.6))} ${n1(azar(2, 6))}" transform="rotate(${n1(azar(0, 360))}) translate(${n1(azar(-1, 1))} ${n1(azar(-1, 1))})"/>`;
  };
  const borde = (i) => en(0, 0, i * 40 + azar(-9, 9), `<path fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round" d="M-9 ${n1(-r + 3)}C-4 ${n1(-r - 5)} 7 ${n1(-r - 4)} 11 ${n1(-r + 5)}"/>`);
  return repetir(9, borde) + `<circle r="${r}" fill="${color}"/>` + repetir(7, aro);
};
const queso = (d, color = '#fff3cf') => `<path fill="${color}" d="${d}"/>`;
const corazon = (x, y, s) => `<use href="#corazon" fill="#fff" transform="translate(${x} ${y}) scale(${s})"/>`;

const copa = (vino, brillo) =>
  `<path fill="rgb(255 255 255 / .85)" stroke="#a9b6e4" stroke-width="1.4" d="M-15-31H15C18-8 11 3 0 3-11 3-18-8-15-31Z"/><path fill="${vino}" d="M-15.4-17H15.4C14.6-3 8.6 1.4 0 1.4-8.6 1.4-14.6-3-15.4-17Z"/><ellipse cy="-17" rx="15.4" ry="2.6" fill="${brillo}"/><path stroke="#a9b6e4" stroke-width="2.4" stroke-linecap="round" d="M0 3V27M-10 28H10"/>`;
const rodaja = (x, y, r, cascara, pulpa) =>
  `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${cascara}"/><circle r="${n1(r * 0.8)}" fill="#fff6d6"/>${repetir(6, (i) => `<path fill="${pulpa}" transform="rotate(${i * 60})" d="M0-1L${n1(-r * 0.3)} ${n1(-r * 0.68)}H${n1(r * 0.3)}Z"/>`)}</g>`;

/* ---------- Platos (dibujados sobre un círculo de radio 34) ---------- */
const COMIDA = {
  burrata: () => queso('M-27-8C-30-26-6-33 10-27 30-22 33 4 24 18 12 32-14 30-23 19-31 10-25 2-27-8Z', '#8fbb55') +
    en(-20, 17, -32, '<rect x="-11" y="-5.5" width="22" height="11" rx="4" fill="#d79a4b"/><rect x="-8.5" y="-3.5" width="17" height="7" rx="3" fill="#f3cf8c"/>') +
    `<circle cx="1" cy="-2" r="17.5" fill="#efe9dc"/><circle cy="-3" r="16.5" fill="#fffdf7"/><path fill="none" stroke="#e2dac6" stroke-width="1.6" stroke-linecap="round" d="M-5-9C-1-13 5-12 6-8 7-4 2-3 0-6M-9 4C-5 9 4 10 9 5"/>` +
    cherry(22, -14) + cherry(24, 3, 4.5) + cherry(-23, -9, 4.5) + cherry(9, 22) + hoja(17, 15, 60, 0.9) + hoja(-14, -22, -50, 0.9) + hoja(4, -25, 80, 0.7),
  polpette: () => queso('M-30 2C-32-20-14-32 4-31 26-30 34-12 31 6 28 24 10 32-6 30-22 28-29 16-30 2Z', '#cf3f26') +
    queso('M4-31C26-30 34-12 31 6 29 20 18 28 8 30 2 18 12 6 4-6-2-16 0-24 4-31Z', '#fbeab8') +
    [[-14, -12], [4, -17], [17, -2], [-1, 2], [-15, 9], [8, 17]].map(([x, y]) => bola(x, y, 8.6, '#8a4a28', 'rgb(255 214 160 / .35)')).join('') +
    lasca(-2, -8, 20, 0.7) + lasca(12, 6, -40, 0.7) + lasca(-12, 2, 70, 0.6) + hoja(-3, 13, -30, 0.8) + hoja(19, -16, 40, 0.7),
  carpaccio: () => repetir(8, (i) => en(0, 0, i * 45, `<g transform="translate(0 -18)"><ellipse rx="13.5" ry="10.5" fill="${i % 2 ? '#c4405a' : '#d2556b'}"/><path fill="none" stroke="#f0a9b2" stroke-width="1.1" stroke-linecap="round" d="M-8-2C-4-5 0 0 4-3M-4 4C0 1 4 5 8 2"/></g>`)) +
    [[-5, -3, 20], [5, -4, -40], [0, 5, 95], [-8, 6, -70], [8, 5, 50]].map(([x, y, r]) => hoja(x, y, r, 0.95, '#5c9c3f')).join('') +
    lasca(-13, -10, 30) + lasca(12, 11, -20) + lasca(13, -13, 80, 0.8) + lasca(-10, 15, -50, 0.8) + rodaja(24, 19, 7.5, '#f2c724', '#f8dc5a'),
  berenjenas: () => queso('M-31 0C-32-20-12-30 6-28 28-26 33-8 30 9 26 27 4 32-10 29-26 26-30 14-31 0Z', '#c9391f') +
    [[-13, -10], [9, -13], [15, 7], [-8, 11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#4a2a5c"/><circle cx="${x}" cy="${y}" r="10.6" fill="#c9a06a"/>`).join('') +
    queso('M-19-9C-14-20 2-14 8-20 20-22 22-8 17 0 24 10 12 17 4 12-2 22-18 18-15 8-23 4-23-4-19-9Z', '#fbe3a0') +
    `<g fill="#dc9b3c"><circle cx="-8" cy="-7" r="2.2"/><circle cx="10" cy="-9" r="1.8"/><circle cx="5" cy="4" r="2.6"/><circle cx="-7" cy="9" r="1.7"/></g>` + hoja(-1, -2, 35) + hoja(9, 2, -50, 0.8),
  lasagna: () => queso('M-29 10C-33-10-20-26 0-27 24-28 34-8 29 10 24 28-24 30-29 10Z', '#cf3f26') +
    en(0, 0, -8, `<rect x="-21" y="-16" width="42" height="38" rx="4" fill="#b8341d"/><rect x="-21" y="-17" width="42" height="34" rx="4" fill="#fff0cd"/><rect x="-21" y="-19" width="42" height="32" rx="4" fill="#c94a24"/><rect x="-21" y="-22" width="42" height="32" rx="5" fill="#f3c35c"/><g fill="#d98a2b"><circle cx="-12" cy="-13" r="3"/><circle cx="6" cy="-16" r="2.2"/><circle cx="13" cy="-4" r="3.2"/><circle cx="-7" cy="2" r="2.4"/><circle cx="4" cy="5" r="1.8"/></g><path fill="none" stroke="#fff3cf" stroke-width="2.4" stroke-linecap="round" d="M-15-5C-9-9-5-3 1-7 6-10 10-10 15-14"/>`) +
    hoja(-2, -7, 30) + hoja(7, -5, -50, 0.85),
  ravioli: () => queso('M-28 6C-32-14-14-29 6-28 28-26 32-4 27 12 20 30-22 28-28 6Z', '#f6dd9a') +
    [[-15, -13, -12], [6, -17, 8], [19, 0, 20], [-1, 1, -6], [-18, 9, 14], [8, 17, -10]].map(([x, y, r]) => en(x, y, r, '<rect x="-9" y="-9" width="18" height="18" rx="2" fill="#f0c763" stroke="#fff3c4" stroke-width="2" stroke-dasharray="2.2 1.6"/><circle r="5" fill="#f8dd8f"/>')).join('') +
    [[-8, -5, 30], [13, -10, -30], [3, 10, 70]].map(([x, y, r]) => en(x, y, r, '<path fill="#fff6d8" stroke="#c98a35" stroke-width="1" d="M-6 3C-5-5 5-5 6 3 3 5-3 5-6 3Z"/>')).join('') +
    '<path fill="none" stroke="#d98a1c" stroke-width="1.7" stroke-linecap="round" d="M-24-3C-14-9-8 9 2-1 10-10 14 10 24 4"/>' + hoja(-9, 19, 60, 0.7),
  telefono: () => nido('#dd5530', '#a92f14') + queso('M-11-6C-9-15 6-16 11-8 15 0 8 9-1 9-11 9-14 1-11-6Z', '#fffaf0') + '<path fill="none" stroke="#e8dfca" stroke-width="1.4" stroke-linecap="round" d="M-5-5C0-9 5-6 5-2M-6 3C-2 6 3 5 6 2"/>' +
    `<g fill="#6da143"><circle cx="-16" cy="-12" r="2.6"/><circle cx="16" cy="9" r="3"/><circle cx="-13" cy="14" r="2.2"/><circle cx="14" cy="-15" r="2"/></g>` + cherry(18, -5, 4.4) + cherry(-19, 3, 4.4) + hoja(3, -3, 40, 0.95) + hoja(-3, 2, -55, 0.75),
  carbonara: () => nido('#f7dfa0', '#d9ae58') + repetir(9, (i) => en(18 * Math.cos(i * 0.7), 17 * Math.sin(i * 0.7), azar(0, 90), '<rect x="-4" y="-2.6" width="8" height="5.2" rx="1.2" fill="#c8553d"/><rect x="-4" y="-.7" width="8" height="1.4" fill="#f6c5ad"/>')) +
    bola(0, -1, 7.6, '#f7a71c', 'rgb(255 255 255 / .5)') + repetir(16, () => `<circle cx="${n1(azar(-20, 20))}" cy="${n1(azar(-20, 20))}" r=".8" fill="#3b2a20"/>`) + lasca(-10, -13, 30, 0.8) + lasca(12, 12, -30, 0.8),
  risotto: () => queso('M-30 0C-31-20-12-31 5-30 27-28 33-8 30 8 26 27 6 32-8 30-25 28-29 15-30 0Z', '#f6d987') +
    repetir(70, () => { const a = azar(0, 6.28); const r = 27 * Math.sqrt(azar(0, 1)); return `<ellipse cx="${n1(r * Math.cos(a))}" cy="${n1(r * Math.sin(a))}" rx="2.1" ry="1" fill="#fdf0c2" transform="rotate(${n1(azar(0, 180))} ${n1(r * Math.cos(a))} ${n1(r * Math.sin(a))})"/>`; }) +
    [[-12, -11, 0], [12, -9, 120], [-3, 14, 230]].map(([x, y, r]) => en(x, y, r, '<path fill="none" stroke="#f0794a" stroke-width="6" stroke-linecap="round" d="M-6 5A8 8 0 1 1 6 5"/><path fill="none" stroke="#fbb79a" stroke-width="1.4" stroke-dasharray="1.4 3" d="M-6 5A8 8 0 1 1 6 5"/>')).join('') +
    [[17, 11, 30], [-20, 9, -40], [2, -23, 80]].map(([x, y, r]) => en(x, y, r, '<path fill="#22304f" d="M-9 0C-6-7 6-7 9 0 6 6-6 6-9 0Z"/><path fill="#f2a24a" d="M-6 0C-4-4 4-4 6 0 4 3-4 3-6 0Z"/>')).join('') + hoja(1, 0, 40, 0.7) + hoja(20, -3, -20, 0.55),
  lomo: () => en(16, 13, 0, nido('#f8e6b4', '#dcb868', 12)) + queso('M-29-3C-28-22-8-29 9-25 22-21 22-6 12 3 2 14-10 20-20 15-28 11-30 4-29-3Z', '#6d2148') +
    queso('M-24-5C-23-19-7-24 5-21 16-18 16-7 8-1 0 8-10 14-17 10-23 7-25 1-24-5Z', '#74412a') + '<path fill="none" stroke="#43200f" stroke-width="2.4" stroke-linecap="round" d="M-18-9L-6-18M-19 1L4-16M-14 7L10-11"/>' +
    [[-24, 14], [-17, 21], [-8, 20], [18, -19], [25, -12]].map(([x, y]) => bola(x, y, 4.6, '#7b2b63')).join('') + rama(-2, -6, 60, 0.95),
  milanesa: () => en(18, 17, 0, repetir(6, (i) => en(i * 3 - 7, azar(-3, 3), azar(-35, 35), '<rect x="-1.8" y="-9" width="3.6" height="18" rx="1.2" fill="#f4c64e" stroke="#d99a26" stroke-width=".6"/>'))) +
    queso('M-28-4C-30-20-12-30 4-28 22-27 30-14 24-2 18 12 2 14-6 18-18 22-26 10-28-4Z', '#cf8a35') + queso('M-22-5C-21-18-9-23 4-22 17-21 22-12 17-4 11 6 0 7-7 11-15 14-21 6-22-5Z', '#d4452a') +
    queso('M-17-6C-14-16-4-14 3-18 13-17 16-10 11-5 8 3-1 1-6 6-14 8-15 0-17-6Z', '#fff0c4') + '<g fill="#e2a748"><circle cx="-8" cy="-7" r="1.9"/><circle cx="5" cy="-10" r="1.6"/><circle cx="-4" cy="1" r="1.5"/></g>' +
    hoja(-20, 19, 60, 0.95, '#6fae4a') + hoja(-13, 23, 110, 0.95, '#5c9c3f') + cherry(-24, 12, 3.8) + hoja(1, -7, 40, 0.8),
  salmon: () => queso('M6 12C4 0 18-4 25 4 33 14 22 27 12 25 4 23 7 18 6 12Z', '#fbe7a6') + '<path fill="none" stroke="#e8c868" stroke-width="1.6" stroke-linecap="round" d="M11 13C13 5 23 6 24 13 24 20 15 21 15 15"/>' +
    en(-4, -5, -28, '<path fill="#ef7f57" d="M-25-9C-14-15 14-14 24-7 28-2 26 7 20 9 6 14-14 13-24 8-29 4-30-5-25-9Z"/><path fill="none" stroke="#fdc9ac" stroke-width="1.8" stroke-linecap="round" d="M-18-9C-14-3-14 3-18 8M-8-11C-4-4-4 4-8 10M2-11C6-4 6 4 2 10M12-10C16-4 16 3 12 9"/>') +
    [[-22, 14, 20], [-16, 19, 35], [-10, 23, 12]].map(([x, y, r]) => en(x, y, r, '<rect x="-9" y="-1.9" width="18" height="3.8" rx="1.9" fill="#5e9f45"/>')).join('') + bola(-24, 5, 4, '#f0932b') + bola(-3, 24, 4, '#f0932b') + rama(-3, -6, 62, 0.8),
  pizza: () => '<circle r="39" fill="#d8933c"/><circle r="38" fill="none" stroke="#eab765" stroke-width="3"/><circle r="33" fill="#fbdf8d"/>' +
    [[-14, -14, 8], [13, -10, 7], [2, 13, 9], [-19, 8, 6], [20, 12, 6], [1, -24, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf0"/>`).join('') + '<g fill="#7f9cc4" opacity=".75"><circle cx="-6" cy="-5" r="2.4"/><circle cx="10" cy="3" r="2"/><circle cx="-10" cy="20" r="2.2"/><circle cx="22" cy="-3" r="2"/></g>' +
    [[-20, -5], [-4, -16], [15, -20], [8, -3], [-8, 6], [15, 21], [-3, 26], [25, 5], [-24, 18]].map(([x, y]) => bola(x, y, 3.3, '#3e3a86')).join('') + '<path stroke="#c98330" stroke-width="1" d="M-33 0H33M0-33V33M-23-23L23 23M23-23L-23 23" opacity=".55"/>',
  tiramisu: () => en(0, 0, -7, '<rect x="-24" y="-22" width="48" height="49" rx="5" fill="#fff0d0"/><rect x="-24" y="-24" width="48" height="45" rx="5" fill="#7b4a36"/><g fill="#8f5b44"><circle cx="-18" cy="-18" r="1.4"/><circle cx="17" cy="-19" r="1.1"/><circle cx="19" cy="12" r="1.4"/><circle cx="-19" cy="10" r="1.1"/><circle cx="-13" cy="16" r="1.3"/><circle cx="11" cy="17" r="1"/></g>' + corazon(0, -1, 0.34)),
  dubai: () => en(0, 1, 12, '<path fill="#3d2013" d="M-24 14L22 24V32L-24 22Z"/><path fill="#8db84b" d="M-24 17L22 27V29.6L-24 19.6Z"/><path fill="#5a301c" d="M-24 14L6-31C12-31 15-28 16-24L22 24Z"/><path fill="none" stroke="#a6cf5c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M-16 9L6-20 0 12 13-10 12 16"/><g fill="#d9b25a"><rect x="-12" y="8" width="6" height="1.8" transform="rotate(30 -9 9)"/><rect x="4" y="-3" width="6" height="1.8" transform="rotate(-20 7 -2)"/><rect x="3" y="16" width="6" height="1.8"/></g><g fill="#79a63c"><circle cx="8" cy="-24" r="2"/><circle cx="-6" cy="2" r="1.8"/><circle cx="16" cy="6" r="1.8"/></g>'),
  fragole: () => queso('M-13-3C-16-16 0-23 9-16 20-14 19 1 11 5 6 14-10 13-13-3Z', '#fffaf2') + '<path fill="none" stroke="#e9dcc8" stroke-width="1.6" stroke-linecap="round" d="M-6-4C-4-11 6-10 6-4 6 2-2 2-2-3"/>' + bola(9, 9, 9, '#fbeec3', 'rgb(255 255 255 / .7)') +
    [[-19, -15, -30], [1, -25, 10], [21, -14, 50], [-23, 7, -80], [-9, 21, 200], [23, 14, 110]].map(([x, y, r]) => en(x, y, r, '<path fill="#dc2f37" d="M0 10C-8 5-9-4-5-7-2-9 2-9 5-7 9-4 8 5 0 10Z"/><g fill="#fbd56a"><circle cx="-3" cy="-2" r=".8"/><circle cx="3" cy="-2" r=".8"/><circle cx="0" cy="2" r=".8"/><circle cx="-2" cy="5" r=".7"/></g><path fill="#5c9c3f" d="M-6-7L-1-8 0-12 1-8 6-7 0-5Z"/>')).join('') + hoja(10, -3, 40, 0.6, '#6fae4a'),
  panettone: () => [[-14, -13, 10], [6, -18, -14], [20, 0, 22], [-20, 8, -8], [-3, 17, 16], [15, 18, -20]].map(([x, y, r]) => en(x, y, r, '<rect x="-9" y="-9" width="18" height="18" rx="3" fill="#b8702a"/><rect x="-9" y="-10.5" width="18" height="16" rx="3" fill="#edb25a"/><g fill="#7a2f3a"><circle cx="-3" cy="-5" r="1.6"/><circle cx="4" cy="0" r="1.4"/></g><circle cx="3" cy="-6" r="1.2" fill="#7fae4f"/>')).join('') +
    bola(0, 0, 11, '#fff1c9', 'rgb(255 255 255 / .8)') + repetir(14, () => `<circle cx="${n1(azar(-9, 9))}" cy="${n1(azar(-8, 8))}" r=".8" fill="#7b4a36"/>`) + hoja(8, -8, 50, 0.7),
  tinto: () => copa('#8c1f3f', '#b23a5c'),
  blanco: () => copa('#f2d469', '#fbe9a4'),
  sgroppino: () => '<path fill="rgb(255 255 255 / .85)" stroke="#a9b6e4" stroke-width="1.4" d="M-9-32H9L6.5 4C5 8-5 8-6.5 4Z"/><path fill="#fbf0a8" d="M-8.5-24H8.5L6.3 3.4C4.6 6.6-4.6 6.6-6.3 3.4Z"/><path fill="#fffdf2" d="M-9-24C-12-31-5-36 0-34 6-37 12-31 9-24 5-21-5-21-9-24Z"/><path stroke="#a9b6e4" stroke-width="2.4" stroke-linecap="round" d="M0 7V27M-9 28H9"/>' + rodaja(13, -26, 7.5, '#f2c724', '#f8dc5a'),
  sinalcohol: () => '<path stroke="#e24b4b" stroke-width="3" stroke-linecap="round" d="M4 10L14-36"/><path fill="rgb(255 255 255 / .75)" stroke="#a9b6e4" stroke-width="1.4" d="M-14-24H14L11 28H-11Z"/><path fill="#f79a4b" d="M-13.4-14H13.4L10.6 26.6H-10.6Z"/><path fill="#f9c25a" d="M-13.4-14H13.4L12.6 0C4 4-6-4-12.6 1Z"/><g fill="rgb(255 255 255 / .55)"><rect x="-8" y="-10" width="8" height="8" rx="1.6" transform="rotate(12 -4 -6)"/><rect x="1" y="2" width="8" height="8" rx="1.6" transform="rotate(-14 5 6)"/></g>' + rodaja(-13, -24, 8, '#ef7d1c', '#f9a94a'),
  sorpresa: () => '<circle cy="1.5" r="37" fill="#c98a12"/><circle r="36" fill="#f3b722"/><circle r="29" fill="#f8c93f"/><path fill="none" stroke="#fff0b8" stroke-width="4" stroke-linecap="round" d="M-24-13A28 28 0 0 1-8-26"/>' + corazon(0, 2, 0.4),
};
const plato = (id) => `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle cy="2" r="47" fill="rgb(10 18 60 / .28)"/><circle r="47" fill="#fffdf6"/><circle r="43.500" fill="none" stroke="#274690" stroke-width="1.700"/><circle r="40.800" fill="none" stroke="#eeb02c" stroke-width=".9"/><g class="${id}" transform="scale(${id === 'pizza' || id === 'sorpresa' ? 1 : 1.12})">${COMIDA[id]()}</g></svg>`;

/* Carta oficial de la sede Granada (menupp.co/storiadamore), revisada el 26 de diciembre de 2026 */
const SORPRESA = ['sorpresa', 'Sorpréndeme', 'Que escoja Juan por mí.'];
const CURSOS = [
  { nombre: 'Entrada', guia: 'Gira la bandeja y escoge.', boton: 'Quiero esta entrada', icono: 'M8 24H40C40 33 33 39 24 39S8 33 8 24ZM15 24C13 15 19 11 24 12 25 17 23 21 21 24M27 24C27 17 31 13 36 15 36 19 34 22 32 24', pregunta: '¿Con qué empezamos?', platos: [
    ['burrata', 'Burrata', 'Con tomates, pesto y tostadas.'],
    ['polpette', 'Polpette d’amore', 'Albóndigas en salsa pomodoro.'],
    ['carpaccio', 'Carpaccio di manzo', 'Lomo en láminas, rúgula y parmesano.'],
    ['berenjenas', 'Berenjenas a la parmesana', 'Al horno, con mozzarella gratinada.'],
    SORPRESA] },
  { nombre: 'Plato fuerte', guia: 'Ahora, tu plato fuerte.', boton: 'Quiero este plato', icono: 'M12 9V17A4 4 0 0 0 20 17V9M16 9V39M32 39V9C27 12 26 20 27 27H32', pregunta: '¿Y de plato fuerte?', platos: [
    ['lasagna', 'Lasagna bolognese', 'Ragú de carne, bechamel y parmesano.'],
    ['ravioli', 'Ravioli de queso brie', 'Con peras y miel trufada.'],
    ['telefono', 'Pasta al teléfono', 'Pomodoro, burrata y pesto.'],
    ['carbonara', 'Carbonara', 'Salsa blanca, tocineta y parmesano.'],
    ['risotto', 'Risotto di mare', 'Frutos del mar y vino blanco.'],
    ['lomo', 'Lomo Navidad', 'En salsa de uva, vino tinto y romero.'],
    ['milanesa', 'Milanesa gratinada', 'Pollo, mozzarella y salsa napolitana.'],
    ['salmon', 'Salmone alla griglia', 'A las finas hierbas, con puré.'],
    ['pizza', 'Pizza de cuatro quesos', 'Con salsa de arándanos y nueces.'],
    SORPRESA] },
  { nombre: 'Postre', guia: 'Escoge algo dulce.', boton: 'Quiero este postre', icono: 'M8 22L30 10C36 11 40 16 40 22ZM8 22V37H40V22M8 29.5H40', pregunta: '¿Qué postre pedimos?', platos: [
    ['tiramisu', 'Tiramisú', 'Mascarpone, café y cacao.'],
    ['dubai', 'Torta Dubai', 'Chocolate, pistacho y knafeh.'],
    ['fragole', 'Fragole', 'Fresas, chantilly y gelato.'],
    ['panettone', 'Copa panettone', 'Dorado, con gelato de vainilla.'],
    SORPRESA] },
  { nombre: 'Para brindar', guia: 'Y la bebida.', boton: 'Brindemos con esto', icono: 'M15 9H33C34 20 30 25 24 25S14 20 15 9ZM24 25V38M17 39H31M15 16H33', pregunta: '¿Con qué brindamos?', platos: [
    ['tinto', 'Vino tinto', 'Una copa para los dos.'],
    ['blanco', 'Vino blanco', 'Bien frío.'],
    ['sgroppino', 'Sgroppino al limone', 'Sorbete de limón, vodka y prosecco.'],
    ['sinalcohol', 'Algo sin alcohol', 'Igual brindamos.'],
    SORPRESA] },
];

// estos salen humeando de la cocina
const CALIENTES = new Set(['polpette', 'berenjenas', 'lasagna', 'ravioli', 'telefono', 'carbonara', 'risotto', 'lomo', 'milanesa', 'salmon', 'pizza']);
