import type { Demo } from '../../shared/ui/demo-card/demo.model';

/**
 * Demos que se muestran en la portada. Mientras la lista esté vacía, la sección `#demos`
 * y su enlace del menú no aparecen: una sección "próximamente" se ve inacabada.
 *
 * Cómo agregar una demo:
 * 1. Guarde la captura en `public/demos/` (WebP, 1600 px de ancho, máximo 150 kB). Opcional: `recorrido`, la
 *    página completa a 800 px de ancho (ver `demo.model.ts`), para que la tarjeta se recorra al pasar el mouse.
 * 2. Agregue un objeto a la lista, con el ancho y el alto reales de la imagen:
 *
 *   {
 *     id: 'inventario-ferreteria',
 *     nombre: 'Inventario para una ferretería',
 *     resuelve: 'Muestra qué hay en bodega y avisa cuándo reponer.',
 *     paraQuien: 'Comercio con stock',
 *     imagen: { src: '/demos/inventario-ferreteria.webp', width: 1600, height: 1000,
 *               alt: 'Pantalla de stock con productos y alertas de reposición' },
 *     enlace: 'https://...', // opcional: solo si la demo se puede abrir
 *     tecnologias: ['Angular'], // opcional
 *   },
 *
 * Para verla sin publicarla, agréguela, corra `npm start` y no la suba al repositorio.
 *
 * Las demos de hoy se basan en el tipo de trabajo de las propuestas del equipo, pero con marcas,
 * platos, eventos y precios ficticios y fotos CC0 (ver `public/demos/CREDITOS.md`). Sus páginas navegables están en
 * `public/demos/<id>/` y llevan `noindex`. No usan logos, fotos ni textos de negocios reales. Si
 * alguna vez se muestra una demo hecha para una empresa real, no ponga su nombre sin permiso escrito.
 */
export const DEMOS: Demo[] = [
  {
    id: 'gestion',
    nombre: 'Inventario, ventas y reportes',
    resuelve:
      'Cada venta descuenta el stock, avisa qué reponer y aparece en el reporte. También muestra qué productos no rotan.',
    paraQuien: 'Ferreterías, minimarkets y comercios con bodega',
    imagen: {
      src: '/demos/gestion.webp',
      width: 1600,
      height: 1000,
      alt: 'Pantalla de venta de una ferretería de ejemplo, con los productos, el stock disponible y el total de la venta',
    },
    enlace: '/demos/gestion/',
  },
  {
    id: 'tickets',
    nombre: 'Tickets de servicio técnico',
    resuelve:
      'El cliente avisa, coordinación asigna y el técnico responde. Cada uno ve lo que le toca, con plazos e historial.',
    paraQuien: 'Servicio técnico, mantención y soporte',
    imagen: {
      src: '/demos/tickets.webp',
      width: 1600,
      height: 1000,
      alt: 'Lista de tickets de una empresa de climatización de ejemplo, con el detalle de uno abierto y la opción de asignar técnico',
    },
    enlace: '/demos/tickets/',
  },
  {
    id: 'restaurante',
    nombre: 'Sitio para un restaurante',
    resuelve:
      'Carta completa por categorías, vinos y tragos, galería y reserva de mesa, en un sitio de varias páginas.',
    paraQuien: 'Restaurantes, bares y cafeterías',
    imagen: {
      src: '/demos/restaurante.webp',
      width: 1600,
      height: 1000,
      alt: 'Portada de un restaurante de ejemplo con una parrilla encendida de fondo y los botones reservar mesa y ver la carta',
    },
    recorrido: { src: '/demos/restaurante-pagina.webp', width: 800, height: 2000 },
    enlace: '/demos/restaurante/',
  },
  {
    id: 'entradas',
    nombre: 'Venta de entradas y consumos de barra',
    resuelve:
      'Cartelera, tipos de entrada, pago sin crear cuenta y entrada con QR en el teléfono; los tragos se pagan antes y se canjean con otro QR.',
    paraQuien: 'Clubes, bares y organizadores de eventos',
    imagen: {
      src: '/demos/entradas.webp',
      width: 1600,
      height: 1000,
      alt: 'Portada de un club de ejemplo con el evento de la semana, el botón comprar entrada y una cuenta regresiva de precio anticipado',
    },
    recorrido: { src: '/demos/entradas-pagina.webp', width: 800, height: 1301 },
    enlace: '/demos/entradas/',
  },
];
