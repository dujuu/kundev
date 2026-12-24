import { Component } from '@angular/core';
import { KUNTUR_PARTS, KUNTUR_VIEWBOX } from './kuntur-data';

/**
 * El cóndor de píxeles de KunDev (el del logo de LinkedIn), dibujado una sola vez.
 *
 * Se usa como atributo sobre un `<svg>` (`<svg appKuntur class="...">`) y no
 * como elemento propio. Así el `<svg>` queda en la plantilla de quien lo usa y
 * conserva sus clases, su posición y sus atributos sin reglas nuevas.
 *
 * Los colores salen de los tokens de `styles.scss` (`.kuntur-navy`, `.kuntur-orange`,
 * `.kuntur-cream`), así el cóndor cambia con la marca y no con cada página. Cada
 * parte lleva `data-dist` (banda desde el cuerpo hacia las puntas) para poder
 * armarlo en etapas. `crispEdges` evita bordes borrosos entre bloques.
 */
@Component({
  // El selector es de atributo a propósito (ver arriba); la regla pide elemento.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'svg[appKuntur]',
  host: {
    viewBox: KUNTUR_VIEWBOX,
    'aria-hidden': 'true',
    'shape-rendering': 'crispEdges',
  },
  template: `
    @for (part of parts; track $index) {
      <svg:path
        [attr.class]="'kuntur-px kuntur-' + part.fill"
        [attr.data-dist]="part.dist"
        [attr.d]="part.d"
      />
    }
  `,
})
export class Kuntur {
  protected readonly parts = KUNTUR_PARTS;
}
