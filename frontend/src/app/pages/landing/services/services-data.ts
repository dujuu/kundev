/** Una línea de servicio de la portada. El contenido sale del catálogo comercial (sin precios). */
export interface Service {
  id: string;
  /** Texto corto de la pestaña. */
  tab: string;
  title: string;
  lead: string;
  items: string[];
  cta: { label: string; necesita: string };
  /** Enlace secundario a una sección de la portada (p. ej. las demos). */
  extra?: { label: string; fragment: string };
}

export const SERVICES: Service[] = [
  {
    id: 'web',
    tab: 'Sitios web',
    title: 'Sitios web y tiendas online',
    lead: 'Para presentar su negocio, mostrar lo que vende o vender en línea.',
    items: [
      'Páginas de presentación y sitios corporativos con varias secciones',
      'Catálogos digitales y tiendas online con carrito y medio de pago',
      'Formularios de contacto, enlace a WhatsApp y SEO técnico inicial',
      'Diseño que se adapta al celular, y el sitio publicado y funcionando',
    ],
    cta: { label: 'Cotizar un sitio', necesita: 'sitio-web' },
    extra: { label: 'Ver demos', fragment: 'demos' },
  },
  {
    id: 'dominio',
    tab: 'Dominio y hosting',
    title: 'Dominios, hosting y correo',
    lead: 'Lo técnico para que su sitio esté en línea y su empresa tenga correo propio.',
    items: [
      'Registro o renovación de su dominio, a nombre de su empresa',
      'Configuración de DNS, hosting y certificado de seguridad (SSL)',
      'Correos con el nombre de su empresa',
      'Traslado de un sitio que ya existe a un servidor nuevo',
    ],
    cta: { label: 'Cotizar este servicio', necesita: 'dominio-hosting-correo' },
  },
  {
    id: 'mantenimiento',
    tab: 'Mantenimiento',
    title: 'Mantenimiento y soporte',
    lead: 'Planes mensuales para que su sitio siga funcionando y al día.',
    items: [
      'Revisión periódica de que el sitio esté en línea y seguro',
      'Actualizaciones técnicas y copias de seguridad',
      'Cambios de textos, fotos, noticias y productos, dentro de las horas del plan',
      'También para sitios hechos por otros, después de revisarlos',
    ],
    cta: { label: 'Cotizar un plan mensual', necesita: 'mantenimiento' },
  },
  {
    id: 'sistemas',
    tab: 'Sistemas a medida',
    title: 'Sistemas a medida y consultoría TI',
    lead: 'Para cuando la planilla o el cuaderno ya no alcanzan.',
    items: [
      'Sistemas de inventario y gestión, hechos según cómo trabaja su negocio',
      'Automatización de tareas que hoy se hacen a mano',
      'Aplicaciones web y para celular, e integraciones entre herramientas',
      'Diagnóstico de lo que conviene mejorar, antes de programar nada',
    ],
    cta: { label: 'Cotizar un sistema', necesita: 'sistema-a-medida' },
    extra: { label: 'Ver por qué un inventario', fragment: 'inventario' },
  },
];
