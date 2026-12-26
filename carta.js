const raiz = document.documentElement;
const $ = (s) => document.querySelector(s);

/* Paletas: ?o=trattoria o ?o=lila muestran las otras dos */
const PALETAS = ['noche', 'trattoria', 'lila'];
const pedida = new URLSearchParams(location.search).get('o');
if (PALETAS.includes(pedida)) raiz.dataset.paleta = pedida;

/* ---------- El girasol ---------- */
// azar fijo: la flor sale igual en todos los celulares
let semilla = 7;
const azar = (a, b) => {
  semilla = (semilla * 16807) % 2147483647;
  return a + (semilla / 2147483647) * (b - a);
};
const n1 = (v) => v.toFixed(1);

const petalo = (largo, ancho, punta = 0) =>
  `M0-34C${n1(-ancho)}-48 ${n1(-ancho * 1.12)}${n1(26 - largo)} ${n1(punta)}${n1(-largo)}C${n1(ancho * 1.12)}${n1(26 - largo)} ${n1(ancho)}-48 0-34Z`;

function anillo(cantidad, desfase, largo, clase) {
  let s = '';
  for (let i = 0; i < cantidad; i++) {
    const giro = desfase + (i * 360) / cantidad + azar(-2, 2);
    const l = largo + azar(-4, 3);
    s += `<g transform="rotate(${n1(giro)})"><g class="p"><path class="${clase}" d="${petalo(l, azar(10, 12), azar(-3, 3))}"/><path class="vena" d="M0-50V${n1(14 - l)}"/></g></g>`;
  }
  return s;
}

function semillas(total, radio) {
  let s = '';
  for (let i = 1; i <= total; i++) {
    const r = radio * Math.sqrt(i / total);
    const a = i * 2.39996; // ángulo áureo, como en un girasol de verdad
    const clase = r > radio * 0.86 ? 's3' : r > radio * 0.7 ? 's2' : 's1';
    s += `<circle class="${clase}" cx="${n1(r * Math.cos(a))}" cy="${n1(r * Math.sin(a))}" r="${n1(1 + (r / radio) * 0.75)}"/>`;
  }
  return s;
}

$('#cabeza').innerHTML =
  `<g id="atras">${anillo(21, 8, 99, 'pa')}</g><g id="frente">${anillo(21, 0, 93, 'pf')}</g>` +
  `<g id="disco"><circle class="disco" r="47"/>${semillas(260, 45)}</g>` + $('#cabeza').innerHTML;

let mini = '';
for (let i = 0; i < 12; i++) mini += `<path class="pf" transform="rotate(${i * 30})" d="M0-3C-3.4-6-2.6-10.5 0-12 2.6-10.5 3.4-6 0-3Z"/>`;
$('#girasolito').innerHTML = `${mini}<circle class="disco" r="4.6"/>`;
let horas = '';
for (let i = 0; i < 12; i++) {
  const a = (i * Math.PI) / 6;
  horas += `<use href="#girasolito" transform="translate(${n1(84 * Math.sin(a))} ${n1(-84 * Math.cos(a))}) scale(${i % 3 ? 0.72 : 1.08})"/>`;
}
$('#horas').innerHTML = horas;

/* ---------- Animaciones ---------- */
const quieto = !window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches;
const portada = $('#portada');
let florecer, mecer;

if (!quieto) {
  const abajo = '50% 100%';
  florecer = gsap.timeline({ defaults: { ease: 'back.out(1.5)' } })
    .from('.titulo > span > span', { yPercent: 110, duration: 0.7, stagger: 0.1, ease: 'power3.out' }, 0)
    .from('#tallo', { scaleY: 0, transformOrigin: abajo, duration: 0.5, ease: 'power2.out' }, 0.1)
    .from('#hojas > g > *', { scale: 0, transformOrigin: (i) => (i ? '0% 60%' : '100% 60%'), duration: 0.6, stagger: 0.12 }, 0.35)
    .from('#disco', { scale: 0, transformOrigin: '50% 50%', duration: 0.5 }, 0.45)
    .from('#atras .p', { scale: 0, transformOrigin: abajo, duration: 0.6, stagger: 0.028 }, 0.6)
    .from('#frente .p', { scale: 0, transformOrigin: abajo, duration: 0.6, stagger: 0.028 }, 0.8)
    .from('#sello', { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(2.2)' }, 1.45)
    .from('.pista', { opacity: 0, duration: 0.4, ease: 'none' }, 1.7);
  mecer = gsap.to('#planta', { rotation: 1.6, svgOrigin: '0 158', duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.4 });
}

/* Pétalos que saltan desde un punto y caen planeando */
function soltarPetalos(x, y, cantidad, fuerza) {
  if (quieto) return;
  const capa = document.createElement('div');
  capa.className = 'lluvia';
  capa.setAttribute('aria-hidden', 'true');
  capa.innerHTML = Array.from({ length: cantidad }, (_, i) =>
    `<svg viewBox="-14 -100 28 68"><path class="${i % 3 ? 'pf' : 'pa'}" d="${petalo(96, 11, 2)}"/></svg>`).join('');
  document.body.append(capa);
  const alto = innerHeight;
  const tl = gsap.timeline({ onComplete: () => capa.remove() });
  [...capa.children].forEach((p, i) => {
    const a = (i / cantidad) * Math.PI * 2 + gsap.utils.random(-0.3, 0.3);
    const lejos = gsap.utils.random(0.45, 1) * fuerza;
    const salto = gsap.utils.random(0.35, 0.55);
    const caida = gsap.utils.random(1.5, 2.6);
    gsap.set(p, { x, y, xPercent: -50, yPercent: -50, scale: gsap.utils.random(0.7, 1.15), rotation: (a * 180) / Math.PI + 90 });
    tl.to(p, { x: x + Math.cos(a) * lejos, y: y + Math.sin(a) * lejos * 0.8 - 50, duration: salto, ease: 'power2.out' }, 0)
      .to(p, { y: alto + 90, duration: caida, ease: 'sine.in' }, salto)
      .to(p, { x: `+=${gsap.utils.random(-60, 60)}`, rotation: `+=${gsap.utils.random(-260, 260)}`, rotationX: gsap.utils.random(180, 540), duration: caida, ease: 'sine.inOut' }, salto);
  });
}

/* Cada pieza se anima una sola vez, cuando ella la ve */
function alVer(el, cuanto, hacer) {
  const ojo = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    ojo.disconnect();
    hacer();
  }, { threshold: cuanto });
  ojo.observe(el);
}

function prepararEscenas() {
  alVer($('#reloj'), 0.7, () => $('#reloj').classList.add('en-hora'));
  if (quieto) return;

  const servir = gsap.timeline({ paused: true })
    .from('#plato', { scale: 0.7, opacity: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(1.6)' })
    .from('#cuchara-1', { x: -70, opacity: 0, duration: 0.5, ease: 'power3.out' }, 0.25)
    .from('#cuchara-2', { x: 70, opacity: 0, duration: 0.5, ease: 'power3.out' }, 0.25)
    .from('#polvo', { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(2.4)' }, 0.6);
  alVer($('.postre'), 0.6, () => servir.play());

  const dejar = gsap.timeline({ paused: true })
    .from('.recuerdo', { y: -70, rotation: 7, scale: 1.12, opacity: 0, duration: 0.7, ease: 'power3.out' })
    .from('.suelto', { scale: 0, rotation: '+=120', duration: 0.6, stagger: 0.08, ease: 'back.out(1.6)' }, 0.4);
  alVer($('.recuerdo'), 0.25, () => dejar.play());
}

portada.addEventListener('click', () => {
  if (florecer) { florecer.progress(1); mecer.kill(); }
  const f = $('#disco').getBoundingClientRect();
  soltarPetalos(f.x + f.width / 2, f.y + f.height / 2, 28, Math.min(innerWidth, 460) * 0.55);

  document.body.classList.remove('cerrada');
  portada.setAttribute('aria-expanded', 'true');
  portada.inert = true;
  $('#menu').inert = false;
  $('#final').inert = false;
  // las escenas esperan a que la carta termine de abrirse
  setTimeout(prepararEscenas, 1500);
}, { once: true });

// en el pointerdown, para no demorar el salto a WhatsApp
$('.si').addEventListener('pointerdown', (e) => soltarPetalos(e.clientX, e.clientY, 18, 150));
