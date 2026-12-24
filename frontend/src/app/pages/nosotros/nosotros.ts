import { Component } from '@angular/core';
import { TeamMemberCard } from '../../shared/ui/team-member-card/team-member-card';
import { TEAM } from '../../shared/ui/team-member-card/team-data';

@Component({
  selector: 'app-nosotros',
  imports: [TeamMemberCard],
  templateUrl: './nosotros.html',
  styleUrl: './nosotros.scss'
})
export class Nosotros {
  readonly team = TEAM;
}
