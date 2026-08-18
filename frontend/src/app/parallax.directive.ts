import { Directive, ElementRef, Input, OnDestroy, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Directive({
  selector: '[appParallax]',
})
export class ParallaxDirective implements OnInit, OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  @Input('appParallax') strength = 0.15;

  private ticking = false;
  private readonly onScroll = (): void => {
    if (this.ticking) {
      return;
    }
    this.ticking = true;
    requestAnimationFrame(() => {
      const rect = this.elementRef.nativeElement.getBoundingClientRect();
      const offset = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * this.strength;
      this.elementRef.nativeElement.style.setProperty('--parallax-y', `${offset}px`);
      this.ticking = false;
    });
  };

  ngOnInit(): void {
    // El prerenderizado corre sin `window`; el parallax solo aplica en pantalla.
    if (!this.isBrowser) {
      return;
    }
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.onScroll();
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) {
      return;
    }
    window.removeEventListener('scroll', this.onScroll);
  }
}
