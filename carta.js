/* Portada, apertura y pétalos */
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
  capa.innerHTML = repetir(cantidad, (i) =>
    `<svg viewBox="-14 -100 28 68"><path class="${i % 3 ? 'pf' : 'pa'}" d="${petalo(96, 11, 2)}"/></svg>`);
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

/* Cuenta regresiva */
const CITA = new Date('2026-12-26T19:30:00-05:00');
function contar() {
  const min = Math.ceil((CITA - Date.now()) / 60000);
  const h = Math.floor(min / 60);
  const m = min % 60;
  const partes = [h && `${h} ${h === 1 ? 'hora' : 'horas'}`, m && `${m} ${m === 1 ? 'minuto' : 'minutos'}`].filter(Boolean);
  const una = partes.length === 1 && (h === 1 || m === 1);
  $('#falta').textContent = min > 0 ? `${una ? 'Falta' : 'Faltan'} ${partes.join(' y ')}` : '¡Ya es hora!';
}
contar();
setInterval(contar, 10000);

function prepararEscenas() {
  alVer($('#reloj'), 0.7, () => $('#reloj').classList.add('en-hora'));
  if (quieto) return;
  alVer($('#bandeja'), 0.6, invitarAGirar);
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
