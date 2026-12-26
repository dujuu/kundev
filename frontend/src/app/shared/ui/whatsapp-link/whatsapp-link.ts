import { Component, computed, input } from '@angular/core';

/** El mismo número del pie y del JSON-LD (`index.html`), en el formato que pide wa.me. */
const WHATSAPP = '56981433178';

/** Dirección que abre el chat de KunDev con `message` ya escrito. */
export function whatsappUrl(message = 'Hola, vi su sitio web y quiero hacer una consulta.'): string {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
}

/**
 * Enlace de texto a WhatsApp, para acompañar los botones de cotización sin competir con ellos.
 * El color se hereda: sirve sobre crema, blanco y navy.
 */
@Component({
  selector: 'app-whatsapp-link',
  template: `<a class="whatsapp-link" [href]="href()" target="_blank" rel="noopener">
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 4a8 8 0 0 0-6.9 12L4 20l4.1-1.1A8 8 0 1 0 12 4Z"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
      <path d="M8.5 10.5h7M8.5 13.5h4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
    </svg>
    {{ label() }}</a
  >`,
  styleUrl: './whatsapp-link.scss',
})
export class WhatsappLink {
  readonly label = input('Escríbanos por WhatsApp');
  /** Texto con el que se abre la conversación; la persona puede cambiarlo antes de enviarlo. */
  readonly message = input<string>();

  protected readonly href = computed(() => whatsappUrl(this.message()));
}
