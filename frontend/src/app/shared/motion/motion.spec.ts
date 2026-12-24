import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAnimeScope } from './anime-scope';
import { finePointer, pointerEffectsAllowed, reducedMotion } from './motion';
import { RevealOnScrollDirective } from './reveal-on-scroll.directive';

/**
 * `matchMedia` falso. Como un `MediaQueryList` real, `matches` es "vivo": motion.ts
 * reutiliza las consultas, así que el valor debe poder cambiar entre pruebas.
 */
const prefs = { reduce: false, fine: true };
const noop = (): undefined => undefined;
const lists = {
  reduce: {
    get matches(): boolean {
      return prefs.reduce;
    },
    addEventListener: noop,
    removeEventListener: noop,
  },
  fine: {
    get matches(): boolean {
      return prefs.fine;
    },
    addEventListener: noop,
    removeEventListener: noop,
  },
};

function stubMatchMedia(): void {
  vi.stubGlobal('matchMedia', (query: string) =>
    query.includes('reduced-motion') ? lists.reduce : lists.fine,
  );
}

/** `IntersectionObserver` falso que deja disparar la entrada a mano. */
class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  observed: Element[] = [];
  constructor(private readonly callback: IntersectionObserverCallback) {
    FakeIntersectionObserver.instances.push(this);
  }
  observe(el: Element): void {
    this.observed.push(el);
  }
  unobserve(): void {
    /* sin efecto */
  }
  disconnect(): void {
    /* sin efecto */
  }
  enter(): void {
    const entries = this.observed.map((target) => ({ isIntersecting: true, target }));
    this.callback(entries as IntersectionObserverEntry[], this as unknown as IntersectionObserver);
  }
}

describe('motion.ts', () => {
  beforeEach(() => {
    prefs.reduce = false;
    prefs.fine = true;
    stubMatchMedia();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('detecta mouse y preferencia de menos movimiento', () => {
    expect(finePointer()).toBe(true);
    expect(reducedMotion()).toBe(false);
    expect(pointerEffectsAllowed()).toBe(true);
  });

  it('los efectos de puntero se apagan en táctil', () => {
    prefs.fine = false;
    expect(pointerEffectsAllowed()).toBe(false);
  });

  it('los efectos de puntero se apagan con prefers-reduced-motion', () => {
    prefs.reduce = true;
    expect(pointerEffectsAllowed()).toBe(false);
  });
});

@Component({
  imports: [RevealOnScrollDirective],
  template: `
    <div id="simple" appReveal>Hola</div>
    <div id="lista" appReveal appRevealStagger=".item">
      <p class="item">Uno</p>
      <p class="item">Dos</p>
    </div>
  `,
})
class RevealHost {}

describe('RevealOnScrollDirective', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    FakeIntersectionObserver.instances = [];
  });

  function render(): HTMLElement {
    const fixture = TestBed.createComponent(RevealHost);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('sin IntersectionObserver (prerenderizado, pruebas) deja todo visible', () => {
    const root = render();
    expect(root.querySelector('#simple')?.classList.contains('is-visible')).toBe(true);
    expect(root.querySelector('#lista')?.classList.contains('is-visible')).toBe(true);
    // El modo escalonado marca al contenedor, pero no oculta a los hijos.
    expect(root.querySelector('#lista')?.classList.contains('reveal--stagger')).toBe(true);
    expect(root.querySelector<HTMLElement>('#lista .item')?.style.opacity).toBe('');
  });

  it('con menos movimiento pedido todo aparece de inmediato', () => {
    prefs.reduce = true;
    stubMatchMedia();
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const root = render();
    expect(root.querySelector('#simple')?.classList.contains('is-visible')).toBe(true);
    expect(root.querySelector<HTMLElement>('#lista .item')?.style.opacity).toBe('');
    expect(FakeIntersectionObserver.instances.length).toBe(0);
  });

  it('lo que está fuera de pantalla se oculta y aparece al entrar', () => {
    prefs.reduce = false;
    stubMatchMedia();
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const root = render();

    const simple = root.querySelector('#simple');
    const items = Array.from(root.querySelectorAll<HTMLElement>('#lista .item'));
    expect(simple?.classList.contains('is-visible')).toBe(false);
    expect(items.every((item) => item.style.opacity === '0')).toBe(true);

    for (const observer of FakeIntersectionObserver.instances) {
      observer.enter();
    }
    expect(simple?.classList.contains('is-visible')).toBe(true);
  });
});

describe('useAnimeScope', () => {
  beforeEach(() => {
    prefs.reduce = false;
    prefs.fine = true;
    stubMatchMedia();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('ejecuta el setup en el navegador y avisa si se pidió menos movimiento', async () => {
    const calls: boolean[] = [];

    @Component({ template: '<p>escena</p>' })
    class Scene {
      constructor() {
        useAnimeScope((_scope, reduce) => calls.push(reduce));
      }
    }

    prefs.reduce = true;
    const fixture = TestBed.createComponent(Scene);
    await fixture.whenStable();
    expect(calls).toEqual([true]);
    fixture.destroy();
  });

  it('no rompe al destruir el componente', async () => {
    @Component({ template: '<p>escena</p>' })
    class Scene {
      constructor() {
        useAnimeScope(() => undefined);
      }
    }
    const fixture = TestBed.createComponent(Scene);
    await fixture.whenStable();
    expect(() => fixture.destroy()).not.toThrow();
  });
});
