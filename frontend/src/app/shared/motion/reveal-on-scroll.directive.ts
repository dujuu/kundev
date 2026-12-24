import {
  Directive,
  ElementRef,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  inject,
  input,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { animate, stagger, type JSAnimation } from 'animejs';
import { isInViewport, reducedMotion } from './motion';

/** Valores por defecto del modo escalonado: cuánto bajan los hijos (px) y el intervalo entre ellos (ms). */
const DEFAULT_OFFSET = 24;
const DEFAULT_GAP = 70;

/**
 * Hace aparecer un elemento cuando entra en pantalla.
 *
 * Tiene dos modos:
 *
 * - `appReveal` solo: el elemento entero se desvanece y sube (transición CSS de
 *   `.reveal`, en `styles.scss`).
 * - `appReveal` + `appRevealStagger=".item"`: el elemento queda quieto y sus
 *   hijos que coinciden con el selector entran uno tras otro, con Anime.js.
 *
 * Reglas que no se pueden romper:
 *
 * - **SSR.** `.reveal` parte en opacity 0, así que en el HTML prerenderizado el
 *   contenido quedaría invisible. Al renderizar en el servidor se marca como
 *   visible: los buscadores, y quien navegue sin JavaScript, reciben la página
 *   completa y legible. Lo mismo vale para los hijos del modo escalonado: solo
 *   se ocultan en el navegador.
 * - **Lo que ya está a la vista no se anima.** Al hidratar solo se oculta lo que
 *   aún no entró en pantalla, para que no parpadee lo que el visitante ya ve.
 * - **Menos movimiento.** Con `prefers-reduced-motion` todo aparece de inmediato.
 */
@Directive({
  selector: '[appReveal]',
  host: {
    class: 'reveal',
    '[class.reveal--stagger]': 'appRevealStagger() !== ""',
  },
})
export class RevealOnScrollDirective implements OnInit, OnDestroy {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private observer?: IntersectionObserver;
  private animation?: JSAnimation;

  /** Selector de los hijos que entran de a uno. Vacío: entra el elemento completo. */
  readonly appRevealStagger = input('');
  /** Modo escalonado: cuántos px suben los hijos al entrar. */
  readonly appRevealOffset = input(DEFAULT_OFFSET);
  /** Modo escalonado: ms entre un hijo y el siguiente. */
  readonly appRevealGap = input(DEFAULT_GAP);
  /** Modo escalonado: ms de espera antes del primer hijo (útil si el bloque está dentro de otro que también entra). */
  readonly appRevealDelay = input(0);

  ngOnInit(): void {
    const element = this.elementRef.nativeElement;

    // `IntersectionObserver` se revisa antes que `matchMedia`: donde no existe
    // el primero (prerenderizado, entornos de prueba) tampoco hay que preguntar
    // por el segundo.
    if (!this.isBrowser || typeof IntersectionObserver === 'undefined' || reducedMotion()) {
      element.classList.add('is-visible');
      return;
    }

    // Al hidratar, el HTML ya viene con `is-visible`. Lo que ya está a la vista
    // se deja tal cual; lo demás se oculta para animarlo al llegar.
    if (isInViewport(element)) {
      element.classList.add('is-visible');
      return;
    }

    const items = this.findItems(element);
    if (items.length > 0) {
      for (const item of items) {
        item.style.opacity = '0';
        item.style.transform = `translateY(${this.appRevealOffset()}px)`;
      }
    } else {
      element.classList.remove('is-visible');
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          this.observer?.unobserve(element);
          if (items.length > 0) {
            this.playItems(items);
          } else {
            element.classList.add('is-visible');
          }
        }
      },
      { threshold: 0.15 },
    );

    this.observer.observe(element);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.animation?.cancel();
  }

  private findItems(element: HTMLElement): HTMLElement[] {
    const selector = this.appRevealStagger();
    return selector === '' ? [] : Array.from(element.querySelectorAll<HTMLElement>(selector));
  }

  private playItems(items: HTMLElement[]): void {
    this.animation = animate(items, {
      opacity: [0, 1],
      y: [this.appRevealOffset(), 0],
      duration: 800,
      delay: stagger(this.appRevealGap(), { start: this.appRevealDelay() }),
      ease: 'outExpo',
      // Al terminar se retiran los estilos en línea: así el `transform` de los
      // hijos vuelve a ser cosa de su CSS (hover, tilt) y no queda pisado.
      onComplete: () => {
        for (const item of items) {
          item.style.removeProperty('opacity');
          item.style.removeProperty('transform');
        }
      },
    });
  }
}
