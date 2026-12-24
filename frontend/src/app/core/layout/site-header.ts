import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { Kuntur } from '../../shared/brand/kuntur';
import { NAV_CTA, NAV_LINKS } from './nav-links';
import { SectionScroll } from './section-scroll';

/**
 * Cabecera del sitio, montada una sola vez en `App`. Los estilos (píldora
 * flotante, menú móvil) viven en `styles.scss` porque son parte del marco
 * compartido por todas las rutas.
 */
@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive, Kuntur],
  templateUrl: './site-header.html',
})
export class SiteHeader {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly sectionScroll = inject(SectionScroll);

  protected readonly links = NAV_LINKS;
  protected readonly cta = NAV_CTA;

  readonly menuOpen = signal(false);
  readonly scrolled = signal(false);

  private readonly mainNav = viewChild<ElementRef<HTMLElement>>('mainNav');

  constructor() {
    // El menú móvil se cierra solo al cambiar de página.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.menuOpen.set(false);
        // `routerLinkActive` actualiza la clase después del evento: se mide en el cuadro siguiente.
        if (this.indicadorListo) {
          requestAnimationFrame(() => this.moverIndicador());
        }
      });

    // Un solo oyente pasivo; solo existe en el navegador, nunca al prerenderizar.
    afterNextRender(() => {
      const update = (): void => this.scrolled.set(window.scrollY > 24);
      update();
      window.addEventListener('scroll', update, { passive: true });
      this.destroyRef.onDestroy(() => window.removeEventListener('scroll', update));

      // El indicador de la página activa se desliza de un enlace al otro. Se recalcula si el
      // menú cambia de tamaño (la píldora se encoge al bajar).
      const nav = this.mainNav()?.nativeElement;
      if (nav !== undefined) {
        this.moverIndicador();
        requestAnimationFrame(() => {
          nav.classList.add('is-ready');
          this.indicadorListo = true;
        });
        const observer = new ResizeObserver(() => this.moverIndicador());
        observer.observe(nav);
        this.destroyRef.onDestroy(() => observer.disconnect());
      }
    });
  }

  /** Sale de `afterNextRender`: antes no hay DOM medible (prerenderizado). */
  private indicadorListo = false;

  /** Pone el indicador bajo el enlace activo, o lo oculta si ninguno lo está (p. ej. la portada). */
  private moverIndicador(): void {
    const nav = this.mainNav()?.nativeElement;
    if (nav === undefined) {
      return;
    }
    const activo = nav.querySelector<HTMLElement>('a.is-active');
    nav.style.setProperty('--ind-on', activo === null ? '0' : '1');
    if (activo !== null) {
      nav.style.setProperty('--ind-x', `${activo.offsetLeft}px`);
      nav.style.setProperty('--ind-y', `${activo.offsetTop + activo.offsetHeight}px`);
      nav.style.setProperty('--ind-w', `${activo.offsetWidth}px`);
    }
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  /** Salto a una sección; cierra el menú móvil si el clic fue atendido. */
  goToSection(path: string, fragment: string, event: Event): void {
    if (this.sectionScroll.go(path, fragment, event)) {
      this.menuOpen.set(false);
    }
  }
}
