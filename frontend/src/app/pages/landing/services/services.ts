import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SectionScroll } from '../../../core/layout/section-scroll';
import { SERVICES } from './services-data';

/** Tiempo que cada servicio queda a la vista antes de pasar al siguiente. */
const AUTOPLAY_MS = 7000;
const TICK_MS = 100;

/**
 * "Qué hacemos": en escritorio, pestañas con el detalle de cada servicio; en el celular,
 * tarjetas que se deslizan con el dedo y puntos para saber en cuál va.
 *
 * El HTML prerenderizado trae los cuatro servicios completos (sin JavaScript se ven en
 * grilla en escritorio y deslizables en el celular). El modo pestañas se arma solo en el
 * navegador, en `afterNextRender`, y solo en pantallas de 900 px o más.
 *
 * Cambio automático: cada 7 s pasa al siguiente servicio. Se pausa mientras el cursor o el
 * foco están en la sección, si la sección no está a la vista o la pestaña del navegador está
 * oculta, y con el botón de pausa (WCAG 2.2.2). Se apaga del todo en cuanto la persona elige
 * un servicio o desliza. Con `prefers-reduced-motion` no se activa.
 */
@Component({
  selector: 'app-services',
  imports: [NgTemplateOutlet, RouterLink],
  templateUrl: './services.html',
  styleUrl: './services.scss',
})
export class Services {
  private readonly sectionScroll = inject(SectionScroll);

  readonly services = SERVICES;
  /** Si la portada tiene demos; sin ellas no se muestra "Ver demos". */
  readonly hasDemos = input(false);

  readonly active = signal(0);
  readonly tabsMode = signal(false);
  /** Tarjeta visible en el carrusel del celular. */
  readonly current = signal(0);

  /** Cambio automático armado (solo navegador y sin movimiento reducido). */
  readonly autoplay = signal(false);
  /** Pausado con el botón. */
  readonly paused = signal(false);
  /** Avance hacia el próximo cambio, de 0 a 1 (barra bajo la pestaña activa). */
  readonly progress = signal(0);

  private elapsed = 0;
  private hovering = false;
  private focused = false;
  private visible = false;

  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  private readonly section = viewChild<ElementRef<HTMLElement>>('section');
  private readonly tabButtons = viewChild<ElementRef<HTMLElement>>('tablist');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const mq = window.matchMedia('(min-width: 900px)');
      const sync = (): void => this.tabsMode.set(mq.matches);
      sync();
      mq.addEventListener('change', sync);
      destroyRef.onDestroy(() => mq.removeEventListener('change', sync));

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }
      const section = this.section()?.nativeElement;
      if (!section) {
        return;
      }
      const io = new IntersectionObserver(([entry]) => (this.visible = entry.isIntersecting), {
        threshold: 0.35,
      });
      io.observe(section);
      const timer = window.setInterval(() => this.tick(), TICK_MS);
      this.autoplay.set(true);
      destroyRef.onDestroy(() => {
        io.disconnect();
        window.clearInterval(timer);
      });
    });
  }

  /** Avanza el reloj solo cuando nada indica que la persona está leyendo o no está mirando. */
  private tick(): void {
    if (
      !this.autoplay() ||
      this.paused() ||
      this.hovering ||
      this.focused ||
      !this.visible ||
      document.hidden
    ) {
      return;
    }
    this.elapsed += TICK_MS;
    if (this.elapsed >= AUTOPLAY_MS) {
      this.elapsed = 0;
      this.progress.set(0);
      this.advance();
    } else {
      this.progress.set(this.elapsed / AUTOPLAY_MS);
    }
  }

  private advance(): void {
    const n = this.services.length;
    if (this.tabsMode()) {
      this.active.set((this.active() + 1) % n);
    } else {
      this.scrollToCard((this.current() + 1) % n);
    }
  }

  /** Cualquier elección de la persona apaga el cambio automático: manda ella. */
  stopAutoplay(): void {
    if (this.autoplay()) {
      this.autoplay.set(false);
      this.progress.set(0);
    }
  }

  togglePause(): void {
    this.paused.update((p) => !p);
  }

  /** Solo con mouse: en pantallas táctiles un toque deja el "cursor encima" pegado. */
  setHover(value: boolean): void {
    this.hovering = value && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }

  /** El foco cuenta mientras esté dentro de la sección (no al saltar entre sus botones). */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    this.focused = !!next && !!this.section()?.nativeElement.contains(next);
  }

  onFocusIn(): void {
    this.focused = true;
  }

  select(index: number): void {
    this.stopAutoplay();
    this.active.set(index);
  }

  /** Flechas, Inicio y Fin mueven la pestaña activa (patrón de pestañas de WAI-ARIA). */
  onTabKey(event: KeyboardEvent, index: number): void {
    const last = this.services.length - 1;
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % this.services.length
        : event.key === 'ArrowLeft'
          ? (index - 1 + this.services.length) % this.services.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : -1;
    if (next < 0) {
      return;
    }
    event.preventDefault();
    this.stopAutoplay();
    this.active.set(next);
    this.tabButtons()?.nativeElement.querySelectorAll<HTMLElement>('[role=tab]')[next]?.focus();
  }

  /** Al deslizar, el punto activo sigue a la tarjeta que más se ve. */
  onTrackScroll(): void {
    const el = this.track()?.nativeElement;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first || this.tabsMode()) {
      return;
    }
    const step = first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || '0');
    this.current.set(Math.min(this.services.length - 1, Math.round(el.scrollLeft / step)));
  }

  goTo(index: number): void {
    this.stopAutoplay();
    this.scrollToCard(index);
  }

  private scrollToCard(index: number): void {
    const el = this.track()?.nativeElement;
    const card = el?.children[index] as HTMLElement | undefined;
    if (!el || !card) {
      return;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    this.current.set(index);
  }

  goToSection(fragment: string, event: Event): void {
    this.sectionScroll.go('/', fragment, event);
  }
}
