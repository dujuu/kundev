export interface TeamMember {
  name: string;
  role: string;
  /** Área que lidera; se muestra en una línea aparte del cargo. */
  area: string;
  specialty: string;
  initials: string;
  photo?: string;
  linkedin?: string;
  email?: string;
}
