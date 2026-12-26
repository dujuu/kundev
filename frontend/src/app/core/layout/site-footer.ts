import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FOOTER_LINKS } from './nav-links';
import { Kuntur } from '../../shared/brand/kuntur';
import { whatsappUrl } from '../../shared/ui/whatsapp-link/whatsapp-link';
import { SectionScroll } from './section-scroll';

/** Pie de página, montado una sola vez en `App`. Sus estilos están en `styles.scss`. */
@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, Kuntur],
  templateUrl: './site-footer.html',
})
export class SiteFooter {
  protected readonly sectionScroll = inject(SectionScroll);
  protected readonly links = FOOTER_LINKS;
  protected readonly whatsapp = whatsappUrl();
  protected readonly currentYear = new Date().getFullYear();

  /** Muestra "Copiado" 2 s después de copiar el correo. */
  protected readonly copied = signal(false);

  protected copyEmail(): void {
    // Solo se llama desde un clic, es decir, en el navegador. Si el portapapeles no está
    // disponible no se muestra nada: el enlace `mailto:` sigue ahí.
    navigator.clipboard?.writeText('contacto@kundev.cl').then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    });
  }
}
