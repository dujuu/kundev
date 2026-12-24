import { DEMOS } from '../../pages/landing/demos-data';

/** Enlace de navegación. Con `fragment` apunta a una sección de la página `path`. */
export interface NavLink {
  label: string;
  path: string;
  fragment?: string;
}

/**
 * Navegación principal. Es la única lista del sitio: la cabecera de escritorio,
 * el menú móvil y (con otros textos) el pie salen de aquí, de modo que ninguna
 * página puede quedar con enlaces distintos a las demás.
 */
export const NAV_LINKS: readonly NavLink[] = [
  { label: 'Soluciones', path: '/', fragment: 'soluciones' },
  // Solo con demos cargadas: sin ellas la sección no existe y el enlace no llevaría a nada.
  ...(DEMOS.length ? [{ label: 'Demos', path: '/', fragment: 'demos' }] : []),
  { label: 'Proceso', path: '/', fragment: 'proceso' },
  { label: 'Planes', path: '/', fragment: 'planes' },
  { label: 'Nosotros', path: '/nosotros' },
  { label: 'Manifiesto', path: '/manifiesto' },
];

/** Botón destacado de la cabecera. */
export const NAV_CTA: NavLink = { label: 'Cotizar', path: '/cotizar' };

/** Enlaces del pie de página. */
export const FOOTER_LINKS: readonly NavLink[] = [
  { label: 'Soluciones', path: '/', fragment: 'soluciones' },
  { label: 'Cómo trabajamos', path: '/', fragment: 'proceso' },
  { label: 'Planes y valores', path: '/', fragment: 'planes' },
  { label: 'Nosotros', path: '/nosotros' },
  { label: 'Misión y visión', path: '/manifiesto' },
  { label: 'Cotizar', path: '/cotizar' },
];
