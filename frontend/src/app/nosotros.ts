import { Component, HostListener, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealOnScrollDirective } from './reveal-on-scroll.directive';
import { TeamMemberCard } from './team-member-card';
import type { TeamMember } from './team-member.model';

@Component({
  selector: 'app-nosotros',
  imports: [RouterLink, RevealOnScrollDirective, TeamMemberCard],
  templateUrl: './nosotros.html',
  styleUrl: './nosotros.scss'
})
export class Nosotros {
  currentYear = new Date().getFullYear();
  menuOpen = signal(false);
  scrolled = signal(false);

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.scrolled.set(window.scrollY > 24);
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  team: TeamMember[] = [
    {
      name: 'Juan Meneses',
      role: 'Fundador · Técnica',
      specialty: 'Backend & Arquitectura',
      initials: 'JM',
      photo: 'team/juan.webp'
    },
    {
      name: 'Esteban Monsalvez',
      role: 'Co-fundador · Infraestructura',
      specialty: 'DevOps & Despliegue',
      initials: 'EM',
      photo: 'team/esteban.webp'
    },
    {
      name: 'Jose Le Blanc',
      role: 'Co-fundador · Desarrollo',
      specialty: 'Full Stack',
      initials: 'JL',
      photo: 'team/jose.webp'
    },
    {
      name: 'Matías Cáceres',
      role: 'Co-fundador · Comercial',
      specialty: 'Marca & Comunicación',
      initials: 'MC',
      photo: 'team/matias.webp'
    }
  ];
}
