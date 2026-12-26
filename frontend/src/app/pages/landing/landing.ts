import { Component, ElementRef, inject } from '@angular/core';
import { DrawInDirective } from '../../shared/motion/draw-in.directive';
import { useAnimeScope } from '../../shared/motion/anime-scope';
import { setupHero } from './hero-intro';
import { setupProcess } from './process-timeline';
import { PixelSteps } from '../../shared/brand/pixel-steps';
import { Kuntur } from '../../shared/brand/kuntur';
import { KunturMark } from '../../shared/brand/kuntur-mark';
import { CtaSection } from '../../shared/ui/cta-section/cta-section';
import { TeamMemberCard } from '../../shared/ui/team-member-card/team-member-card';
import { TEAM } from '../../shared/ui/team-member-card/team-data';
import { RouterLink } from '@angular/router';
import { WhatsappLink } from '../../shared/ui/whatsapp-link/whatsapp-link';
import { FaqSection } from '../../shared/ui/faq-section/faq-section';
import { DemoCard } from '../../shared/ui/demo-card/demo-card';
import { DEMOS } from './demos-data';
import { Services } from './services/services';
import { Planes } from './planes/planes';
import { StockBoard } from '../../shared/ui/stock-board/stock-board';

interface HeroCopy {
  title: string;
  subtitle: string;
  primaryCta: string;
}

@Component({
  selector: 'app-landing',
  imports: [
    DrawInDirective,
    PixelSteps,
    Kuntur,
    KunturMark,
    CtaSection,
    FaqSection,
    TeamMemberCard,
    DemoCard,
    Services,
    Planes,
    StockBoard,
    WhatsappLink,
    RouterLink,
  ],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class Landing {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    // Con `prefers-reduced-motion` no se anima nada: el hero queda completo y quieto.
    useAnimeScope((_scope, reduce) => {
      if (!reduce) {
        setupHero(this.host.nativeElement);
        setupProcess(this.host.nativeElement);
      }
    });
  }

  readonly team = TEAM;
  readonly demos = DEMOS;

  heroCopy: HeroCopy = {
    title: 'Digitalizamos sus procesos para que su empresa crezca con mayor control',
    subtitle:
      'Hacemos sitios web, tiendas online y sistemas a medida para empresas y emprendimientos, y los mantenemos funcionando. Desde Arica, para todo Chile.',
    primaryCta: 'Cotizar un proyecto',
  };
}
