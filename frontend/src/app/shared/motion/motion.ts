/**
 * Preguntas sobre el dispositivo y las preferencias del visitante.
 *
 * Todas tocan `window.matchMedia`, así que solo se pueden llamar donde ya hay
 * navegador: dentro de `afterNextRender`, de un manejador de eventos o de un
 * código protegido con `isPlatformBrowser`. Nunca durante el prerenderizado.
 *
 * Las consultas se crean una vez y se reutilizan: `MediaQueryList.matches` se
 * mantiene al día solo, así que no hace falta volver a preguntar por evento.
 */

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const FINE_POINTER = '(hover: hover) and (pointer: fine)';

const queries = new Map<string, MediaQueryList>();

function matches(query: string): boolean {
  let list = queries.get(query);
  if (list === undefined) {
    list = window.matchMedia(query);
    queries.set(query, list);
  }
  return list.matches;
}

/** El visitante pidió menos movimiento en su sistema. */
export const reducedMotion = (): boolean => matches(REDUCED_MOTION);

/** Hay un puntero preciso con hover (mouse o trackpad); falso en pantallas táctiles. */
export const finePointer = (): boolean => matches(FINE_POINTER);

/**
 * Los efectos que siguen al puntero (como el parallax del mouse) solo tienen sentido
 * con un mouse, y solo si el visitante admite movimiento.
 */
export const pointerEffectsAllowed = (): boolean => finePointer() && !reducedMotion();

/** El elemento ya está, aunque sea en parte, dentro de la pantalla. */
export const isInViewport = (element: Element): boolean => {
  const rect = element.getBoundingClientRect();
  return rect.top < window.innerHeight && rect.bottom > 0;
};
