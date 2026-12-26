/* La bandeja giratoria: ella escoge y al final se arma la comanda */
const PASO = 36;      // grados entre plato y plato
const PUESTOS = 10;   // platos alrededor de la bandeja
const RADIO = 15.5;   // rem, del centro de la bandeja al centro del plato
const bandeja = $('#bandeja');
const eje = $('#eje');
const escogido = CURSOS.map(() => null);
let curso = 0;
let ocupado = false;
let ultimo = null;
let giroAnterior = 0;
const estado = { giro: 0 };

const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
const mod = (a, n) => ((a % n) + n) % n;
const vibrar = (ms) => navigator.vibrate?.(ms);
const indice = () => mod(-Math.round(estado.giro / PASO), PUESTOS);
const actual = () => { const p = CURSOS[curso].platos; return p[indice() % p.length]; };

eje.innerHTML = '<div class="plato"></div>'.repeat(PUESTOS);
$('#charola').innerHTML = '<circle r="105"/><circle class="aro" r="101"/><circle class="aro" r="91"/>' + ronda(30, 96, () => 0.34);

function llenar() {
  const { platos } = CURSOS[curso];
  [...eje.children].forEach((el, i) => { el.innerHTML = plato(platos[i % platos.length][0]); });
}

function pintar() {
  const r = RADIO * rem();
  [...eje.children].forEach((el, i) => {
    const a = mod(i * PASO + estado.giro + 180, 360) - 180;
    const cerca = Math.max(0, 1 - Math.abs(a) / PASO);
    el.style.visibility = Math.abs(a) > 80 ? 'hidden' : 'visible';
    el.style.transform = `rotate(${a}deg) translateY(${-r}px) scale(${0.66 + 0.34 * cerca})`;
  });
  $('#charola').style.transform = `rotate(${estado.giro}deg)`;
  const [id, nombre, detalle] = actual();
  if (id === ultimo) return;
  ultimo = id;
  $('#nombre').textContent = nombre;
  $('#detalle').textContent = detalle;
  $('#quiero').textContent = id === 'sorpresa' ? 'Sí, sorpréndeme' : CURSOS[curso].boton;
  const n = CURSOS[curso].platos.length;
  [...$('#puntos').children].forEach((p, i) => p.classList.toggle('este', i === indice() % n));
  [...eje.children].forEach((el, i) => el.classList.toggle('activo', i === indice()));
  $('#vapor').classList.toggle('sale', CALIENTES.has(id));
  if (!quieto) gsap.fromTo('#nombre, #detalle', { x: estado.giro < giroAnterior ? 26 : -26, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: 'power3.out', overwrite: true });
  giroAnterior = estado.giro;
}

function girarA(giro, segundos = 0.5) {
  if (quieto) { estado.giro = giro; pintar(); return; }
  gsap.to(estado, { giro, duration: segundos, ease: 'power3.out', overwrite: true, onUpdate: pintar });
}
const correr = (n) => girarA((Math.round(estado.giro / PASO) - n) * PASO);

// la primera vez la bandeja llega girando: así se nota que se puede mover
function invitarAGirar() {
  if (escogido.some(Boolean) || estado.giro) return;
  estado.giro = 130;
  girarA(0, 1.4);
  // después una mano muestra el gesto y la bandeja la sigue
  ensenar = gsap.timeline({ delay: 1.7, repeat: 1, repeatDelay: 1.4, onComplete: () => { ensenar = null; } })
    .fromTo('#mano', { x: 74, opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power3.out' })
    .to('#mano', { x: -74, duration: 0.8, ease: 'power2.inOut' })
    .to(estado, { giro: -PASO, duration: 0.8, ease: 'power2.inOut', onUpdate: pintar }, '<')
    .to('#mano', { opacity: 0, scale: 1.25, duration: 0.25, ease: 'power2.out' })
    .to(estado, { giro: 0, duration: 0.6, ease: 'power3.out', onUpdate: pintar }, '+=0.5');
}
let ensenar = null;
function yaEntendio() {
  if (!ensenar) return;
  ensenar.kill();
  ensenar = null;
  gsap.to('#mano', { opacity: 0, duration: 0.15 });
}
$('#paso').addEventListener('pointerdown', yaEntendio, true);

/* Arrastre: sigue el dedo 1 a 1, conserva el impulso y cae en el plato más cercano */
let toque = null;
bandeja.addEventListener('pointerdown', (e) => {
  if (ocupado) return;
  if (!quieto) gsap.killTweensOf(estado);
  toque = { id: e.pointerId, x: e.clientX, giro: estado.giro, movio: false, rastro: [[e.timeStamp, e.clientX]], marca: indice() };
});
bandeja.addEventListener('pointermove', (e) => {
  if (!toque || e.pointerId !== toque.id) return;
  const dx = e.clientX - toque.x;
  if (!toque.movio) {
    if (Math.abs(dx) < 6) return;
    toque.movio = true;
    toque.x = e.clientX;
    bandeja.setPointerCapture(e.pointerId);
    return;
  }
  toque.rastro = [...toque.rastro.slice(-4), [e.timeStamp, e.clientX]];
  estado.giro = toque.giro + aGrados(dx);
  pintar();
  if (indice() !== toque.marca) { toque.marca = indice(); vibrar(6); }
});
const aGrados = (px) => (px / (RADIO * rem())) * (180 / Math.PI);

function soltar(e) {
  if (!toque || e.pointerId !== toque.id) return;
  const { movio, rastro } = toque;
  toque = null;
  if (!movio) {
    if (e.type === 'pointercancel') { correr(0); return; }
    const tocado = e.target.closest('.plato');
    // tocar el plato del centro también lo pide
    if (tocado?.classList.contains('activo')) { correr(0); $('#quiero').click(); return; }
    if (tocado) { const i = [...eje.children].indexOf(tocado); girarA(Math.round((estado.giro - (mod(i * PASO + estado.giro + 180, 360) - 180)) / PASO) * PASO); } else correr(0);
    return;
  }
  const [t0, x0] = rastro[0];
  const [t1, x1] = rastro.at(-1);
  const quietoAntes = e.timeStamp - t1 > 80;
  const v = quietoAntes ? 0 : aGrados((x1 - x0) / Math.max(t1 - t0, 1)); // grados por ms
  const impulso = Math.max(-3 * PASO, Math.min(3 * PASO, v * 260)); // máximo tres platos por envión
  const destino = Math.round((estado.giro + impulso) / PASO) * PASO;
  // power3.out arranca a 4·distancia/duración: con esto la bandeja sale a la velocidad del dedo
  const segundos = v ? Math.min(1.1, Math.max(0.35, (4 * Math.abs(destino - estado.giro)) / Math.abs(v) / 1000)) : 0.45;
  girarA(destino, segundos);
}
bandeja.addEventListener('pointerup', soltar);
bandeja.addEventListener('pointercancel', soltar);
$('#antes').addEventListener('click', () => !ocupado && correr(-1));
$('#despues').addEventListener('click', () => !ocupado && correr(1));

/* Los cuatro puestos de la mesa */
const puestos = $('#puestos');
const icono = (d) => `<svg class="icono" viewBox="0 0 48 48" aria-hidden="true"><path d="${d}"/></svg>`;
const VISTO = '<svg class="visto" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12"/><path d="M6.500 12.500L10.500 16.500L17.500 8.500"/></svg>';
puestos.innerHTML = repetir(CURSOS.length, (i) => `<button type="button" class="puesto"><span class="hueco"></span>${CURSOS[i].nombre}</button>`);
const huecos = [...puestos.querySelectorAll('.hueco')];

function marcarPuestos() {
  [...puestos.children].forEach((b, i) => {
    huecos[i].innerHTML = escogido[i] ? plato(escogido[i][0]) + VISTO : icono(CURSOS[i].icono);
    b.classList.toggle('listo', Boolean(escogido[i]));
    b.classList.toggle('aqui', i === curso);
    b.setAttribute('aria-label', `${CURSOS[i].nombre}: ${escogido[i] ? escogido[i][1] : 'sin escoger'}`);
  });
  $('#alla').textContent = escogido.every(Boolean) ? 'Dejarlo como estaba' : escogido.some(Boolean) ? 'Lo demás lo escojo allá' : 'Prefiero escoger allá';
  puestos.style.setProperty('--avance', Math.max(curso, ...escogido.map((p, i) => (p ? Math.min(i + 1, 3) : 0))) / 3);
}

function mostrarCurso() {
  const { pregunta, guia, platos } = CURSOS[curso];
  $('#pregunta').textContent = pregunta;
  $('#guia').textContent = `Paso ${curso + 1} de ${CURSOS.length}. ${guia}`;
  $('#puntos').innerHTML = '<i></i>'.repeat(platos.length);
  const ya = escogido[curso] ? platos.findIndex(([id]) => id === escogido[curso][0]) : 0;
  llenar();
  ultimo = null;
  return -ya * PASO;
}

function irACurso(i) {
  curso = i;
  marcarPuestos();
  if (quieto) { estado.giro = mostrarCurso(); pintar(); return; }
  ocupado = true;
  // media vuelta: los platos cambian cuando va más rápido
  const mitad = estado.giro - 170;
  gsap.timeline({ onUpdate: pintar, onComplete: () => { ocupado = false; } })
    .to('#pregunta, #guia', { opacity: 0, y: -8, duration: 0.18, ease: 'power2.out' }, 0)
    .to(estado, { giro: mitad, duration: 0.32, ease: 'power2.in' }, 0)
    .add(() => {
      const fin = mostrarCurso();
      gsap.fromTo('#pregunta, #guia', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.06, ease: 'power3.out' });
      estado.giro = fin + 150;
      gsap.to(estado, { giro: fin, duration: 0.75, ease: 'power3.out', onUpdate: pintar });
    })
    .to({}, { duration: 0.75 });
}

function seguir() {
  const falta = escogido.indexOf(null);
  if (falta === -1) abrirComanda();
  else irACurso(falta);
}

$('#quiero').addEventListener('click', () => {
  if (ocupado) return;
  const i = curso;
  const elegido = actual();
  vibrar(14);
  if (quieto) { escogido[i] = elegido; marcarPuestos(); seguir(); return; }

  ocupado = true;
  const origen = eje.children[indice()];
  const de = origen.getBoundingClientRect();
  const a = huecos[i].getBoundingClientRect();
  const vuelo = document.createElement('div');
  vuelo.className = 'vuelo';
  vuelo.innerHTML = plato(elegido[0]);
  vuelo.style.cssText = `left:${de.left}px;top:${de.top}px;width:${de.width}px;height:${de.height}px`;
  document.body.append(vuelo);
  origen.firstChild.style.opacity = 0;
  const dx = a.left + a.width / 2 - (de.left + de.width / 2);
  const dy = a.top + a.height / 2 - (de.top + de.height / 2);
  gsap.timeline({
    onComplete: () => {
      vuelo.remove();
      escogido[i] = elegido;
      marcarPuestos();
      gsap.from(huecos[i], { scale: 1.4, duration: 0.5, ease: 'back.out(2.4)' });
      gsap.from(huecos[i].querySelector('.visto'), { scale: 0, rotation: -60, duration: 0.45, delay: 0.12, ease: 'back.out(2.6)' });
      soltarPetalos(a.left + a.width / 2, a.top + a.height / 2, 9, 78);
      ocupado = false;
      setTimeout(seguir, 480);
    },
  })
    .to(vuelo, { x: dx, duration: 0.6, ease: 'power1.inOut' }, 0)
    .to(vuelo, { y: dy, duration: 0.6, ease: 'back.in(1.3)' }, 0)
    .to(vuelo, { scale: a.width / de.width, rotation: 360, duration: 0.6, ease: 'power2.inOut' }, 0);
});

[...puestos.children].forEach((b, i) => b.addEventListener('click', () => {
  if (!ocupado && i !== curso) irACurso(i);
}));

/* La comanda y el mensaje */
const comanda = $('#comanda');
const nota = $('#nota');

function escribirMensaje() {
  const hay = escogido.some(Boolean);
  const pedido = escogido.map((p, i) => p && `*${CURSOS[i].nombre}:* ${p[0] === 'sorpresa' ? 'sorpréndeme' : p[1]}`).filter(Boolean);
  const texto = [
    'Sí, voy 🤍',
    hay ? `Esto es lo que se me antoja:\n${pedido.join('\n')}` : 'La comida la escogemos allá.',
    hay && escogido.includes(null) && 'Lo demás lo escogemos allá.',
    [...document.querySelectorAll('.antojo[aria-pressed="true"]')].map((b) => `${b.textContent}.`).join(' '),
    nota.value.trim(),
    'Nos vemos hoy a las 7:30 en Storia d’Amore.',
  ].filter(Boolean).join('\n\n');
  $('#enviar').href = `https://wa.me/573214386131?text=${encodeURIComponent(texto)}`;
}

function abrirComanda() {
  const hay = escogido.some(Boolean);
  $('#pedido').innerHTML = hay
    ? escogido.map((p, i) => `<li><button type="button" data-curso="${i}">${p ? plato(p[0]) : `<span class="hueco">${icono(CURSOS[i].icono)}</span>`}<span class="que"><small>${CURSOS[i].nombre}</small>${p ? p[1] : 'Allá lo vemos'}</span><span class="accion">${p ? 'Cambiar' : 'Escoger'}</span></button></li>`).join('')
    : '<li class="alla-texto">Escogemos juntos cuando lleguemos.</li>';
  $('#cambiar').hidden = hay;
  escribirMensaje();
  // desde aquí las hojas dejan de medir lo mismo: solo crece la última
  const alto = `${$('#menu').offsetHeight / rem()}rem`;
  $('.carta').style.gridTemplateRows = `${alto} ${alto} auto`;
  $('#final').style.minHeight = alto;
  comanda.inert = false;
  $('#paso').inert = true;
  comanda.classList.add('abierta');
  vibrar([10, 40, 14]);
  const hoja = $('#final');
  hoja.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: hoja.offsetHeight > innerHeight ? 'start' : 'center' });
  if (quieto) return;
  gsap.timeline({ delay: 0.3 })
    .from('#comanda li, .cortesia, .antojos, #enviar, .ayuda', { y: 20, opacity: 0, duration: 0.45, stagger: 0.07, ease: 'power3.out', clearProps: 'all' })
    .fromTo('#timbre', { scale: 2.6, rotation: 40, opacity: 0 }, { scale: 1, rotation: -12, opacity: 1, duration: 0.32, ease: 'power3.in' }, 0.55)
    // tiembla el contenido y no #comanda: su transform es de la transición CSS que la hace subir
    .fromTo('#titulo-comanda, #pedido', { y: 0 }, { y: 4, duration: 0.07, yoyo: true, repeat: 1, ease: 'power2.out' }, 0.87);
}

function cerrarComanda(i) {
  comanda.classList.remove('abierta');
  comanda.inert = true;
  $('#paso').inert = false;
  irACurso(i);
}
$('#pedido').addEventListener('click', (e) => {
  const b = e.target.closest('[data-curso]');
  if (b) cerrarComanda(Number(b.dataset.curso));
});
$('#cambiar').addEventListener('click', () => cerrarComanda(Math.max(0, escogido.indexOf(null))));
$('#alla').addEventListener('click', () => { if (!ocupado) abrirComanda(); });
nota.addEventListener('input', escribirMensaje);
document.querySelectorAll('.antojo').forEach((b) => b.addEventListener('click', () => {
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  vibrar(8);
  escribirMensaje();
}));

// al volver de WhatsApp, la carta la despide
let envio = false;
$('#enviar').addEventListener('click', () => { envio = true; });
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !envio) return;
  envio = false;
  $('#titulo-comanda').textContent = '¡Nos vemos hoy!';
  $('.ayuda').textContent = '¿No alcanzaste a enviarlo? Toca el botón otra vez.';
  soltarPetalos(innerWidth / 2, innerHeight / 3, 30, innerWidth * 0.5);
});
// en el pointerdown, para no demorar el salto a WhatsApp
$('#enviar').addEventListener('pointerdown', (e) => soltarPetalos(e.clientX, e.clientY, 18, 150));

estado.giro = mostrarCurso();
marcarPuestos();
pintar();
escribirMensaje();
$('#ir').addEventListener('click', () => $('#final').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' }));
addEventListener('resize', pintar);
document.fonts?.ready.then(pintar);
