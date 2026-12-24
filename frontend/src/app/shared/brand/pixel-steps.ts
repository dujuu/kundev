import { Component } from '@angular/core';

/**
 * Escalones de píxeles: el motivo del cóndor (las alas del logo bajan en escalones)
 * usado como adorno tenue en una esquina. Es la firma gráfica de la marca, así que
 * solo se usa en dos lugares: el hero y las franjas oscuras (ver `DESIGN.md`).
 *
 * Se usa como atributo sobre un `<svg>` (`<svg appPixelSteps class="...">`) y no define
 * color: lo toma del `fill` de quien lo usa (navy al 5 % sobre claro, crema al 6 % sobre navy).
 */
const CELL = 24;
// Ancho de cada fila en celdas, de arriba hacia abajo; todas pegadas al borde derecho.
const ROWS = [2, 3, 5, 6, 8, 10];

const D = ROWS.map((cells, row) => {
  const width = cells * CELL;
  return `M${10 * CELL - width} ${row * CELL}h${width}v${CELL}h-${width}z`;
}).join('');

@Component({
  // El selector es de atributo a propósito (ver arriba); la regla pide elemento.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'svg[appPixelSteps]',
  host: {
    viewBox: `0 0 ${10 * CELL} ${ROWS.length * CELL}`,
    'aria-hidden': 'true',
    'shape-rendering': 'crispEdges',
  },
  template: `<svg:path [attr.d]="d" />`,
})
export class PixelSteps {
  protected readonly d = D;
}
