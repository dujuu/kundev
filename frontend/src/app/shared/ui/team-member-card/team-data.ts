import type { TeamMember } from './team-member.model';

/** Integrantes del equipo: los usan la portada y /nosotros. */
export const TEAM: TeamMember[] = [
  {
    name: 'Juan Meneses',
    role: 'Fundador',
    area: 'Innovación',
    specialty: 'Soluciones Digitales',
    initials: 'JM',
    photo: 'team/juan.webp',
  },
  {
    name: 'Esteban Monsalvez',
    role: 'Co-fundador',
    area: 'Comercial',
    specialty: 'Soluciones Digitales & Web',
    initials: 'EM',
    photo: 'team/esteban.webp',
  },
  {
    name: 'José Le Blanc',
    role: 'Co-fundador',
    area: 'Tecnología',
    specialty: 'Arquitectura & Software',
    initials: 'JL',
    photo: 'team/jose.webp',
  },
  {
    name: 'Matías Cáceres',
    role: 'Co-fundador',
    area: 'Operaciones',
    specialty: 'Gestión & Negocios',
    initials: 'MC',
    photo: 'team/matias.webp',
  },
];
