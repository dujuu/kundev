import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Lleva al visitante a una sección de una página, esté donde esté.
 *
 * Un `routerLink` con `fragment` no sirve cuando ya se está en esa misma URL:
 * el router descarta la navegación y la página no se mueve. Por eso el salto
 * se resuelve aquí. Si la sección está en la página actual se baja hasta ella;
 * si no, se navega a la página y `anchorScrolling` (ver `app.config.ts`) hace
 * el desplazamiento al terminar.
 */
@Injectable({ providedIn: 'root' })
export class SectionScroll {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  /**
   * Manejador de `click` para un `<a href="/ruta#fragmento">`. Respeta los
   * clics con Ctrl, Cmd o Shift y el botón central, que abren otra pestaña.
   * Devuelve `true` si atendió el clic.
   */
  go(path: string, fragment: string, event: Event): boolean {
    if (
      event instanceof MouseEvent &&
      (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
    ) {
      return false;
    }
    event.preventDefault();

    const currentPath = this.router.url.split(/[?#]/)[0];
    const target = currentPath === path ? this.document.getElementById(fragment) : null;

    if (target !== null) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Se actualiza la URL a mano para que la sección siga siendo compartible.
      this.document.defaultView?.history.replaceState(null, '', `${path}#${fragment}`);
    } else {
      void this.router.navigate([path], { fragment });
    }
    return true;
  }
}
