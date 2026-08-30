import { DOCUMENT, Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealOnScrollDirective } from './reveal-on-scroll.directive';
import { CtaSection } from './cta-section';
import { MouseParallaxDirective } from './mouse-parallax.directive';
import { ScrollProgressDirective } from './scroll-progress.directive';

/**
 * Un capítulo del manifiesto: la misión o la visión.
 *
 * El texto se parte en dos piezas porque se muestran distinto. `anchorWords` es
 * la frase ancla, que se revela palabra por palabra al desplazarse; `paragraphs`
 * es el desarrollo, que aparece por bloques.
 */
interface ManifestoChapter {
  id: string;
  label: string;
  /** Frase ancla ya separada en palabras: cada una se anima por su cuenta. */
  anchorWords: string[];
  /** Índice desde el cual las palabras del ancla se pintan con el cobre. */
  accentFrom: number;
  paragraphs: string[];
}

interface Pillar {
  name: string;
  gloss: string;
}

/**
 * Misión y visión como una ascensión: se parte a ras de suelo, en lo que
 * hacemos cada día, y se sube hasta dónde queremos llegar. Cada capítulo se lee
 * contra un riel fijo que marca la altura.
 *
 * La animación es CSS puro (`animation-timeline: view()`), de modo que el HTML
 * prerenderizado queda legible sin JavaScript y sin costar tiempo de bloqueo.
 */
@Component({
  selector: 'app-manifiesto',
  imports: [
    RouterLink,
    RevealOnScrollDirective,
    CtaSection,
    MouseParallaxDirective,
    ScrollProgressDirective
  ],
  templateUrl: './manifiesto.html',
  styleUrl: './manifiesto.scss'
})
export class Manifiesto {
  currentYear = new Date().getFullYear();
  menuOpen = signal(false);
  scrolled = signal(false);

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.scrolled.set(window.scrollY > 24);
  }

  private readonly document = inject(DOCUMENT);

  /**
   * Baja hasta un capítulo desde el índice de la apertura.
   *
   * El salto se hace aquí en vez de dejárselo al navegador. Un enlace de solo
   * fragmento (`#vision`) se resuelve contra el `<base href="/">` y termina en
   * la portada; y un `routerLink` con `fragment` a la misma ruta tampoco vale,
   * porque el router descarta esa navegación y el fragmento nunca se aplica.
   * Con `preventDefault` el destino no depende de ninguna de las dos cosas.
   *
   * El `href` del enlace se mantiene completo para abrir en otra pestaña y
   * para quien navegue sin JavaScript, y la URL se actualiza a mano para que
   * el capítulo siga siendo compartible.
   */
  scrollToChapter(id: string, event: Event): void {
    const target = this.document.getElementById(id);
    if (target === null) {
      return;
    }
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    this.document.defaultView?.history.replaceState(null, '', `/manifiesto#${id}`);
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  chapters: ManifestoChapter[] = [
    {
      id: 'mision',
      label: 'Misión',
      anchorWords: [
        'Contribuir',
        'al',
        'crecimiento',
        'y',
        'transformación',
        'de',
        'la',
        'zona',
        'norte',
        'de',
        'Chile.'
      ],
      accentFrom: 7,
      paragraphs: [
        'Acercando soluciones tecnológicas de calidad a personas, empresas y organizaciones que ' +
          'buscan mejorar y hacer realidad sus proyectos.',
        'Nos dedicamos al desarrollo de sistemas y aplicaciones web que nacen de necesidades ' +
          'reales, entregando soluciones eficientes, innovadoras y adaptadas a cada cliente.',
        'Creemos que el acceso a un buen desarrollo tecnológico es una herramienta fundamental ' +
          'para impulsar el crecimiento de las empresas y de nuestra región.',
        'Por ello, buscamos construir relaciones basadas en la confianza y el compromiso, ' +
          'creciendo junto a nuestros clientes y fortaleciendo continuamente nuestras capacidades ' +
          'como profesionales y como empresa.'
      ]
    },
    {
      id: 'vision',
      label: 'Visión',
      anchorWords: ['Ser', 'una', 'empresa', 'tecnológica', 'referente', 'en', 'Chile.'],
      accentFrom: 4,
      paragraphs: [
        'Reconocida por convertir ideas y desafíos reales en soluciones digitales que generen ' +
          'valor y transformen la manera en que las personas y organizaciones trabajan, crecen y ' +
          'se relacionan con la tecnología.',
        'Queremos ser el socio tecnológico en quien nuestros clientes puedan confiar, entregando ' +
          'soluciones de calidad, innovadoras y adaptadas a sus necesidades, acompañándolos en ' +
          'cada etapa de sus proyectos.',
        'Desde el norte de Chile, buscamos construir una empresa con capacidad de crecer, innovar ' +
          'y competir a nivel nacional.'
      ]
    }
  ];

  /**
   * La última línea de la misión sirve de bisagra: cierra el primer capítulo y
   * enuncia el salto de altura que abre la visión.
   */
  bridge =
    'Nuestro propósito es comenzar desde el norte, generar un impacto real en nuestra región ' +
    'y, con el tiempo, expandir nuestro trabajo a todo Chile.';

  // Los cuatro pilares no son un invento de diseño: la visión los nombra en su
  // última línea. La glosa de cada uno traduce el pilar a algo que el visitante
  // puede verificar en el resto del sitio.
  pillars: Pillar[] = [
    {
      name: 'Confianza',
      gloss:
        'Alcance y precio claros antes de empezar. Nadie recibe una sorpresa a mitad de camino.'
    },
    {
      name: 'Compromiso',
      gloss:
        'No desaparecemos al entregar: acompañamos la puesta en marcha y seguimos mejorando.'
    },
    {
      name: 'Cercanía',
      gloss:
        'Trato directo con quienes construyen el proyecto, sin intermediarios. Respondemos en ' +
        'menos de 24 horas.'
    },
    {
      name: 'Excelencia profesional',
      gloss:
        'Software que se puede mantener y hacer crecer, no una solución desechable que caduca ' +
        'al primer cambio.'
    }
  ];
}
