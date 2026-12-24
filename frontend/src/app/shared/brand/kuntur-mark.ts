import { Component } from '@angular/core';
import { KUNTUR_SILHOUETTE, KUNTUR_VIEWBOX } from './kuntur-data';

/**
 * Marca pequeña del Kuntur: la silueta completa del cóndor de píxeles en un solo color.
 *
 * Igual que `Kuntur`, se usa como atributo sobre un `<svg>`
 * (`<svg appKunturMark class="...">`). No define color: lo toma del `fill` del
 * `<svg>` que la usa, así cada sección la tiñe a su manera (azul marino, naranjo, blanco...).
 */
@Component({
  // El selector es de atributo a propósito (ver arriba); la regla pide elemento.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'svg[appKunturMark]',
  host: {
    viewBox: KUNTUR_VIEWBOX,
    'aria-hidden': 'true',
    'shape-rendering': 'crispEdges',
  },
  template: `<svg:path [attr.d]="silhouette" />`,
})
export class KunturMark {
  protected readonly silhouette = KUNTUR_SILHOUETTE;
}
