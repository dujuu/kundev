import { animate, createTimeline, onScroll, utils } from 'animejs';

/**
 * Secuencia de entrada del hero (≈ 1 s) y salida ligada al scroll.
 *
 * Se llama solo desde `useAnimeScope` (navegador, sin `prefers-reduced-motion`),
 * así que el prerenderizado y los visitantes que piden menos movimiento ven el
 * hero completo y quieto.
 *
 * Antes de que esto corra, `landing.scss` oculta las piezas con
 * `@media (scripting: enabled)` (hasta 0,8 s, para cuidar el LCP). Para que no haya parpadeo, el orden aquí es:
 * 1) fijar el estado inicial en línea, 2) quitar la ocultación de la hoja de
 * estilos (clase `hero--ready`), 3) crear el timeline. Todo en el mismo turno
 * de JavaScript, es decir, antes de que el navegador pinte de nuevo.
 */
export function setupHero(host: HTMLElement): void {
  const hero = host.querySelector<HTMLElement>('.hero');
  const drift = host.querySelector<HTMLElement>('.hero-condor-drift');
  if (hero === null || drift === null) {
    return;
  }
  // Si la red de seguridad de `landing.scss` ya mostró el hero (el JS llegó
  // tarde), el visitante ya lo está leyendo: no se esconde para repetirlo.
  // Tampoco hay secuencia en navegadores sin `@media (scripting)`, donde nada
  // quedó oculto.
  if (getComputedStyle(drift).opacity !== '0') {
    return;
  }

  // Partes del cóndor de píxeles (un `<path>` por color y banda). `data-dist` es la banda
  // contada desde el cuerpo hacia las puntas de las alas.
  const condorParts = Array.from(hero.querySelectorAll<SVGElement>('.hero-condor path'));
  const actions = hero.querySelector<HTMLElement>('.hero-actions');

  // `y` está en unidades del `viewBox` del cóndor (640 de ancho): 16 ≈ 10 px en pantalla.
  utils.set(condorParts, { opacity: 0, y: 16 });
  utils.set([actions], { opacity: 0, y: 12 });

  // `hero--ready` retira la ocultación inicial de la hoja de estilos.
  hero.classList.add('hero--ready');

  const timeline = createTimeline({ defaults: { ease: 'outExpo' } });

  // 0 ms: el cóndor se arma desde el cuerpo hacia las puntas de las alas, una banda
  // vertical tras otra (90 ms entre bandas). Solo `opacity` y `transform`.
  const maxDist = Math.max(0, ...condorParts.map((el) => Number(el.dataset['dist'] ?? 0)));
  for (let dist = 0; dist <= maxDist; dist++) {
    const band = condorParts.filter((el) => Number(el.dataset['dist'] ?? 0) === dist);
    timeline.add(band, { opacity: [0, 1], y: [16, 0], duration: 500, ease: 'outQuad' }, dist * 90);
  }

  // 600 ms: botones. El título y el subtítulo entran con CSS puro (ver `landing.scss`).
  if (actions !== null) {
    timeline.add(actions, { opacity: [0, 1], y: [12, 0], duration: 700 }, 600);
  }

  // Al bajar, el cóndor sube y se aleja. Con animaciones ligadas al scroll en CSS (`landing.scss`,
  // `hero-condor-salida`) lo hace el navegador; este `onScroll` es solo el respaldo de Firefox.
  // Se animan variables CSS (las usa `.hero-condor-drift` con `translate`/`scale`) para no pisar el
  // `transform` del seguimiento del mouse ni el del planeo.
  if (CSS.supports('animation-timeline: view()')) {
    return;
  }
  animate(hero, {
    '--condor-y': ['0px', '-70px'],
    '--condor-scale': [1, 0.8],
    '--condor-opacity': [1, 0.4],
    ease: 'linear',
    autoplay: onScroll({
      target: hero,
      enter: { container: 'top', target: 'top' },
      leave: { container: 'top', target: 'bottom' },
      sync: true,
    }),
  });
}
