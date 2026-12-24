import { Routes } from '@angular/router';
import { Landing } from './pages/landing/landing';
import type { SeoData } from './core/seo/seo';

// La portada va en el paquete inicial; las otras tres páginas se cargan al entrar
// (`loadComponent`). El prerenderizado las resuelve igual y cada una queda como
// HTML estático; con esto el JavaScript de la portada no arrastra Forms ni los
// estilos de /manifiesto, que pesan en la hidratación de un móvil lento.
// Cada ruta declara su propio título y descripción: `SeoTitleStrategy` los
// aplica al navegar y quedan escritos en el HTML que genera el prerenderizado.
export const routes: Routes = [
  {
    path: '',
    component: Landing,
    title: 'Sitios web, sistemas y mantenimiento en Arica | KunDev',
    data: {
      seo: {
        description:
          'KunDev desarrolla sitios web, tiendas online y sistemas a medida para empresas de Arica y de todo Chile, y ofrece planes mensuales de mantenimiento.',
        path: '/'
      } satisfies SeoData
    }
  },
  {
    path: 'cotizar',
    loadComponent: () => import('./pages/cotizar/cotizar').then((m) => m.Cotizar),
    title: 'Cotizar un sitio web o sistema | KunDev',
    data: {
      seo: {
        description:
          'Cuéntenos si necesita un sitio web, una tienda online, mantenimiento o un sistema a ' +
          'medida. Cotizar no tiene costo y respondemos en menos de 24 horas.',
        path: '/cotizar'
      } satisfies SeoData
    }
  },
  {
    path: 'manifiesto',
    loadComponent: () => import('./pages/manifiesto/manifiesto').then((m) => m.Manifiesto),
    title: 'Misión y visión | KunDev, desarrollo web y software en Arica',
    data: {
      seo: {
        description:
          'La misión y la visión de KunDev, desarrollo web y software a medida en Arica: acercar ' +
          'tecnología de calidad a personas y empresas del norte de Chile.',
        path: '/manifiesto'
      } satisfies SeoData
    }
  },
  {
    path: 'nosotros',
    loadComponent: () => import('./pages/nosotros/nosotros').then((m) => m.Nosotros),
    title: 'Nosotros | Desarrollo web y software en Arica | KunDev',
    data: {
      seo: {
        description:
          'Conozca al equipo de KunDev: cuatro socios en Arica que hacen sitios web, tiendas ' +
          'online y sistemas a medida. Trato directo con quienes lo construyen.',
        path: '/nosotros'
      } satisfies SeoData
    }
  },
  { path: '**', redirectTo: '' }
];
