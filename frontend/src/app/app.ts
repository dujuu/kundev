import { Component, OnDestroy, PLATFORM_ID, afterNextRender, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import Lenis from 'lenis';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet></router-outlet>'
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
