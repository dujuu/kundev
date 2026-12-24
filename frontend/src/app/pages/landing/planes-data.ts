/**
 * Planes y valores del catálogo comercial (public/kundev-catalogo-comercial.pdf). Es la única
 * fuente de las cifras de la web: la tabla de la portada y el FAQ salen de aquí. Si cambia un
 * valor en el catálogo, se cambia aquí también; `e2e/planes.py` compara ambos.
 * Todos los montos son pesos chilenos netos (más IVA) y referenciales.
 */
export interface PlanWeb {
  nombre: string;
  descripcion: string;
  /** Inversión inicial "desde", en pesos netos. */
  desde: number;
  /** Plazo estimado, en días hábiles. */
  plazo: string;
}

export interface PlanMensual {
  nombre: string;
  incluye: string;
  /** Mensualidad "desde", en pesos netos. */
  desde: number;
}

export const PLANES_WEB: readonly PlanWeb[] = [
  {
    nombre: 'Esencial',
    descripcion:
      'Landing page para presentar una oferta o servicio y recibir contactos por formulario o WhatsApp.',
    desde: 220000,
    plazo: '7 a 10 días hábiles',
  },
  {
    nombre: 'Profesional',
    descripcion:
      'Sitio para pymes que presenta la empresa, sus servicios y trabajos realizados, preparado para aparecer en Google.',
    desde: 480000,
    plazo: '15 a 20 días hábiles',
  },
  {
    nombre: 'Corporativo',
    descripcion:
      'Sitio completo para empresas con varias áreas o servicios, con noticias autoadministrables e integración con sus herramientas.',
    desde: 850000,
    plazo: '25 a 35 días hábiles',
  },
  {
    nombre: 'Comercio Digital',
    descripcion:
      'Tienda online con catálogo, carrito y pagos en línea (Webpay, Mercado Pago o Flow), lista para comenzar a vender.',
    desde: 1150000,
    plazo: '30 a 45 días hábiles',
  },
];

export const PLANES_MENSUALES: readonly PlanMensual[] = [
  {
    nombre: 'Soporte',
    incluye: 'Revisión mensual, monitoreo básico y un respaldo mensual si es viable.',
    desde: 39000,
  },
  {
    nombre: 'Mantenimiento Plus',
    incluye: 'Revisión quincenal, respaldos semanales si es viable y actualizaciones aplicables.',
    desde: 89000,
  },
  {
    nombre: 'Administración Integral',
    incluye: 'Revisión semanal, mantención y actualización del contenido que usted aporte.',
    desde: 179000,
  },
];

/** Formato chileno: $220.000. */
export function pesos(monto: number): string {
  return '$' + String(monto).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
