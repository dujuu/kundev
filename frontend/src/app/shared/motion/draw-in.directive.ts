import { DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';
import { createTimeline, stagger, svg, utils } from 'animejs';
import { useAnimeScope } from './anime-scope';
import { isInViewport } from './motion';

/** Líneas que se dibujan con el trazo (las demás partes entran con opacidad o escala). */
const STROKES =
  '.visual-ring, .visual-frame, .visual-divider, .visual-line-thin, .visual-mesh line, .visual-box, .visual-box-accent';
/** Las formas con relleno lo muestran después de dibujarse el contorno. */
const FILLED = '.visual-box, .visual-box-accent';
/** Nodos y puntos: aparecen creciendo desde el centro. */
const NODES = '.visual-node, .visual-dot';
/** Piezas con trazo punteado o con su opacidad propia: solo se desvanecen. Un `createDrawable` pisaría su `stroke-dasharray`. */
const FADES = '.visual-flow-line, .visual-pulse-ring';

/**
 * Las líneas de una ilustración se dibujan una sola vez al entrar en pantalla y
 * los nodos aparecen con un rebote leve. Después no se mueve nada.
 *
 * Va sobre el `<svg>`. Reglas del sitio:
 *
 * - **SSR:** la ilustración prerenderizada está completa. Solo en el navegador se
 *   deja en su estado inicial, y solo si todavía no está a la vista.
 * - **Menos movimiento:** no hace nada, la ilustración queda terminada.
 * - Los nodos necesitan `transform-box: fill-box` en el CSS para crecer desde su centro.
 */
@Directive({ selector: '[appDrawIn]' })
export class DrawInDirective {
  private readonly host = inject<ElementRef<SVGSVGElement>>(ElementRef);
  private observer?: IntersectionObserver;

  /**
   * `rootMargin` del observador y fracción visible que dispara el dibujo. Por defecto basta con
   * que asome (30 %); si la ilustración espera a otra señal (un paso de la línea de tiempo que
   * aparece más tarde), se achica la zona con un margen inferior negativo, p. ej. `0px 0px -40% 0px`.
   */
  readonly appDrawInMargin = input('0px');

  constructor() {
    inject(DestroyRef).onDestroy(() => this.observer?.disconnect());

    useAnimeScope((scope, reduce) => {
      const root = this.host.nativeElement;
      if (reduce || typeof IntersectionObserver === 'undefined' || isInViewport(root)) {
        return;
      }

      const strokes = Array.from(root.querySelectorAll<SVGGeometryElement>(STROKES));
      const filled = Array.from(root.querySelectorAll<SVGElement>(FILLED));
      const nodes = Array.from(root.querySelectorAll<SVGElement>(NODES));
      const fades = Array.from(root.querySelectorAll<SVGElement>(FADES));
      // Cada pieza que se desvanece debe terminar en su opacidad del CSS, no en 1.
      const fadeTargets = fades.map((el) => Number.parseFloat(getComputedStyle(el).opacity));

      const outline = svg.createDrawable(strokes);
      // Anime.js avisa en consola si recibe una lista vacía: no todas las ilustraciones
      // tienen cajas, nodos o halos, así que solo se anima lo que existe.
      if (strokes.length > 0) utils.set(outline, { draw: '0 0' });
      if (filled.length > 0) utils.set(filled, { fillOpacity: 0 });
      if (nodes.length > 0) utils.set(nodes, { scale: 0 });
      if (fades.length > 0) utils.set(fades, { opacity: 0 });

      this.observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) {
            return;
          }
          this.observer?.disconnect();
          // Dentro de `scope.add` para que el scope pueda revertirlo al destruirse.
          scope.add(() => {
            const timeline = createTimeline({
              defaults: { ease: 'outExpo' },
              // Sin `transform` en línea, el hover de los nodos vuelve a ser cosa del CSS.
              onComplete: () => nodes.forEach((node) => node.style.removeProperty('transform')),
            });
            if (strokes.length > 0) {
              timeline.add(outline, { draw: ['0 0', '0 1'], duration: 900, delay: stagger(40) }, 0);
            }
            if (filled.length > 0) {
              timeline.add(
                filled,
                { fillOpacity: [0, 1], duration: 500, ease: 'outQuad', delay: stagger(40) },
                500,
              );
            }
            if (nodes.length > 0) {
              timeline.add(
                nodes,
                { scale: [0, 1], duration: 600, ease: 'outBack(1.6)', delay: stagger(50) },
                450,
              );
            }
            fades.forEach((el, i) => {
              timeline.add(
                el,
                { opacity: [0, fadeTargets[i] ?? 1], duration: 600, ease: 'outQuad' },
                700,
              );
            });
          });
        },
        { threshold: 0.3, rootMargin: this.appDrawInMargin() },
      );
      this.observer.observe(root);
    });
  }
}
