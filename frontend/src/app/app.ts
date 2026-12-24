import { Component, OnDestroy, PLATFORM_ID, afterNextRender, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import Lenis from 'lenis';
import { SiteFooter } from './core/layout/site-footer';
import { SiteHeader } from './core/layout/site-header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteFooter],
  // La cabecera y el pie se montan una sola vez; cada ruta aporta solo su <main>.
  template: `
    <app-site-header />
    <router-outlet />
    <app-site-footer />
  `
})
export class App implements OnDestroy {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private lenis?: Lenis;
  private rafId?: number;

  constructor() {
    // Lenis toca `window` al construirse, así que solo puede arrancar en el
    // navegador: durante el prerenderizado ese objeto no existe.
    afterNextRender(() => {
      this.lenis = new Lenis({
        duration: 1.1,
        smoothWheel: true
      });

      const raf = (time: number) => {
        this.lenis?.raf(time);
        this.rafId = requestAnimationFrame(raf);
      };
      this.rafId = requestAnimationFrame(raf);
    });
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) {
      return;
    }
    if (this.rafId !== undefined) {
      cancelAnimationFrame(this.rafId);
    }
    this.lenis?.destroy();
  }
}
