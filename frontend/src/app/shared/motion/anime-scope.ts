import { DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { createScope, type Scope } from 'animejs';

/**
 * Crea un scope de Anime.js atado al elemento del componente. Es la única forma
 * de animar con JavaScript en este sitio:
 *
 * - solo corre en el navegador (`afterNextRender`), así que el prerenderizado
 *   nunca ve a Anime.js;
 * - al destruirse el componente se hace `revert()`, que detiene las animaciones
 *   y devuelve los estilos en línea a su estado original;
 * - `reduce` avisa si el visitante pidió menos movimiento. Con `reduce` en
 *   `true` la animación debe saltarse y dejar todo en su estado final.
 *
 * Hay que llamarla desde un contexto de inyección (constructor o inicializador
 * de campo). Los selectores del `setup` se buscan dentro del elemento anfitrión.
 *
 * ```ts
 * constructor() {
 *   useAnimeScope((scope, reduce) => {
 *     if (reduce) return;
 *     animate('.titulo', { opacity: [0, 1], y: [12, 0] });
 *   });
 * }
 * ```
 */
export function useAnimeScope(setup: (scope: Scope, reduce: boolean) => void): void {
  const host = inject<ElementRef<HTMLElement>>(ElementRef);
  const destroyRef = inject(DestroyRef);
  let scope: Scope | undefined;

  afterNextRender(() => {
    scope = createScope({
      root: host,
      mediaQueries: { reduce: '(prefers-reduced-motion: reduce)' },
    }).add((self) => {
      if (self !== undefined) {
        setup(self, self.matches['reduce'] === true);
      }
    });
  });

  destroyRef.onDestroy(() => scope?.revert());
}
