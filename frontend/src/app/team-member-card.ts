import { Component, computed, input } from '@angular/core';
import type { TeamMember } from './team-member.model';

/**
 * Horizontes de Arica para el fondo del avatar. Mientras no haya fotografías,
 * son lo que distingue una tarjeta de otra: sin ellos las cuatro se ven
 * exactamente iguales.
 */
const HORIZONTES = [
  'M0 128 L0 96 L26 78 L52 98 L78 72 L104 92 L128 80 L128 128 Z',
  'M0 128 L0 88 L30 104 L58 76 L86 100 L112 84 L128 94 L128 128 Z',
  'M0 128 L0 102 L24 86 L48 106 L74 82 L100 100 L128 88 L128 128 Z',
  'M0 128 L0 92 L28 108 L54 84 L80 104 L106 78 L128 96 L128 128 Z'
];

@Component({
  selector: 'app-team-member-card',
  imports: [],
  templateUrl: './team-member-card.html',
  styleUrl: './team-member-card.scss'
})
export class TeamMemberCard {
  member = input.required<TeamMember>();

  /**
   * El horizonte se elige por posición en la grilla, no por un hash del
   * nombre: con cuatro integrantes cualquier hash acababa repitiendo silueta
   * en dos tarjetas contiguas, que es justo lo que se nota.
   */
  index = input(0);

  horizonte = computed(() => HORIZONTES[this.index() % HORIZONTES.length]);
}
