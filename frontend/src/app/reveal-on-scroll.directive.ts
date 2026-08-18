import { Directive, ElementRef, OnDestroy, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Directive({
  selector: '[appReveal]',
  host: {
    class: 'reveal',
  },
})
export class RevealOnScrollDirective implements OnInit, OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private observer?: IntersectionObserver;

  ngOnInit(): void {
    const element = this.elementRef.nativeElement;

    // `.reveal` parte en opacity 0, así que en el HTML prerenderizado el
    // contenido quedaría invisible. Al renderizar en el servidor se marca como
    // visible: así los buscadores —y quien navegue sin JavaScript— reciben la
    // página completa y legible.
    if (!this.isBrowser || typeof IntersectionObserver === 'undefined') {
      element.classList.add('is-visible');
      return;
    }

    // Al hidratar, el HTML ya viene con `is-visible`. Se retira solo en lo que
    // aún no entra en pantalla, de modo que la animación siga ocurriendo al
    // desplazarse sin que parpadee lo que el visitante ya tiene a la vista.
    if (!this.isInViewport(element)) {
      element.classList.remove('is-visible');
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            element.classList.add('is-visible');
            this.observer?.unobserve(element);
          }
        }
      },
      { threshold: 0.15 },
    );

    this.observer.observe(element);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private isInViewport(element: HTMLElement): boolean {
    const rect = element.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  }
}
