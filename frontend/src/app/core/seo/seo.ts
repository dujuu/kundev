import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

/**
 * Metadatos que cada ruta declara en su `data.seo`.
 *
 * El `index.html` solo puede llevar un título y una descripción, que serían los
 * mismos para todo el sitio. Como cada ruta se prerenderiza a su propio archivo,
 * conviene que cada una declare los suyos: de lo contrario `/cotizar` y
 * `/nosotros` compiten con la portada por las mismas palabras.
 */
export interface SeoData {
  /** Texto del `<meta name="description">`. Entre 140 y 160 caracteres. */
  description: string;
  /** Ruta absoluta que se publica como canónica, con barra inicial. */
  path: string;
}

const SITE_URL = 'https://kundev.cl';

/**
 * Aplica, en cada navegación, el título y los metadatos de la ruta activa:
 * descripción, canónica y las etiquetas de Open Graph y Twitter que usan
 * WhatsApp, LinkedIn y X para armar la vista previa del enlace.
 */
@Injectable({ providedIn: 'root' })
export class SeoTitleStrategy extends TitleStrategy {
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot);
    if (title !== undefined) {
      this.title.setTitle(title);
      this.meta.updateTag({ property: 'og:title', content: title });
      this.meta.updateTag({ name: 'twitter:title', content: title });
    }

    const seo = this.resolveSeoData(snapshot);
    if (seo === undefined) {
      return;
    }

    const url = `${SITE_URL}${seo.path}`;
    this.meta.updateTag({ name: 'description', content: seo.description });
    this.meta.updateTag({ property: 'og:description', content: seo.description });
    this.meta.updateTag({ name: 'twitter:description', content: seo.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.setCanonicalUrl(url);
  }

  /** Toma el `data.seo` de la ruta más profunda que se activó. */
  private resolveSeoData(snapshot: RouterStateSnapshot): SeoData | undefined {
    let route = snapshot.root;
    while (route.firstChild !== null) {
      route = route.firstChild;
    }
    return route.data['seo'] as SeoData | undefined;
  }

  private setCanonicalUrl(url: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (link === null) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}
