import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';

interface Producto {
  nombre: string;
  /** Nivel de stock de 0 a 1 cuando el tablero está quieto. */
  nivel: number;
  /** La fila que baja hasta el mínimo, se marca "Reponer" y se repone. */
  vivo?: boolean;
}

/**
 * Tablero de ejemplo del sistema de inventario: cuatro productos, uno de los cuales baja hasta
 * el mínimo, se marca "Reponer" y vuelve a llenarse. Los datos son ficticios y el tablero lo dice.
 *
 * Sin JavaScript, con movimiento reducido o fuera de pantalla queda quieto (la animación
 * infinita solo corre mientras el tablero está a la vista y se pide menos movimiento: ver `en-vivo`).
 */
@Component({
  selector: 'app-stock-board',
  templateUrl: './stock-board.html',
  styleUrl: './stock-board.scss',
  host: { '[class.en-vivo]': 'enVivo()' },
})
export class StockBoard {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly productos: Producto[] = [
    { nombre: 'Cemento 25 kg', nivel: 0.85, vivo: true },
    { nombre: 'Pintura blanca 4 L', nivel: 0.55 },
    { nombre: 'Tornillos, caja', nivel: 0.7 },
    { nombre: 'Guantes de trabajo', nivel: 0.4 },
  ];

  protected readonly enVivo = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }
      const io = new IntersectionObserver(([entry]) => this.enVivo.set(entry.isIntersecting), {
        threshold: 0.4,
      });
      io.observe(this.host.nativeElement);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }
}
