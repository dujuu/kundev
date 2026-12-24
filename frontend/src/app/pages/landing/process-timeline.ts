import { animate, onScroll, svg, utils } from 'animejs';
import { isInViewport } from '../../shared/motion/motion';

/** Dónde queda la "punta" del trazo en la pantalla: a esta altura del viewport (como fracción de su alto). */
const TIP = 0.6;

/**
 * Línea de tiempo de "Cómo trabajamos": el trazo naranjo se dibuja al ritmo del
 * scroll (hacia abajo crece, hacia arriba se desdibuja), cada punto se enciende
 * cuando el trazo lo alcanza y el texto de cada paso aparece la primera vez.
 *
 * Se llama solo desde `useAnimeScope` (navegador, sin `prefers-reduced-motion`).
 * Sin JavaScript, en el prerenderizado y con menos movimiento, el HTML ya trae el
 * trazo completo, los puntos encendidos y los pasos visibles: aquí solo se
 * "arma" el efecto.
 *
 * Reglas:
 * - Un paso que ya está a la vista al cargar no se oculta.
 * - Los puntos siguen al trazo en los dos sentidos; el texto, una vez visible, se queda.
 */
export function setupProcess(host: HTMLElement): void {
  const track = host.querySelector<HTMLElement>('.process-track');
  const line = track?.querySelector<SVGLineElement>('.process-line line');
  if (track === null || track === undefined || line === null || line === undefined) {
    return;
  }

  const steps = Array.from(track.querySelectorAll<HTMLElement>('.process-step'));
  const dots = steps.map((step) => step.querySelector<Element>('.process-dot'));

  /** Enciende o apaga cada punto según hasta dónde llegó el trazo (`progress`, de 0 a 1). */
  const light = (progress: number): void => {
    const trackRect = track.getBoundingClientRect();
    const tipY = progress * trackRect.height;
    steps.forEach((step, i) => {
      const dot = dots[i];
      if (dot === null || dot === undefined) {
        return;
      }
      const rect = dot.getBoundingClientRect();
      const lit = tipY >= rect.top + rect.height / 2 - trackRect.top;
      dot.classList.toggle('is-lit', lit);
      if (lit) {
        step.classList.add('is-reached');
      }
    });
  };

  // Estado inicial, en el mismo turno que el resto: pasos fuera de pantalla ocultos,
  // puntos apagados y trazo vacío. Después, el scroll manda.
  for (const step of steps) {
    step.classList.add(isInViewport(step) ? 'is-reached' : 'is-armed');
  }
  track.classList.add('process--armed');
  const drawable = svg.createDrawable(line);
  utils.set(drawable, { draw: '0 0' });

  const viewport = window.innerHeight;
  const rect = track.getBoundingClientRect();
  light(Math.min(1, Math.max(0, (viewport * TIP - rect.top) / rect.height)));

  animate(drawable, {
    draw: ['0 0', '0 1'],
    ease: 'linear',
    // El trazo avanza mientras la pista cruza la línea del 60 % de la pantalla.
    autoplay: onScroll({
      target: track,
      enter: { container: `${TIP * 100}%`, target: 'top' },
      leave: { container: `${TIP * 100}%`, target: 'bottom' },
      sync: true,
      onUpdate: (observer) => light(observer.progress),
    }),
  });
}
