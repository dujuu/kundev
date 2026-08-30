import { Routes } from '@angular/router';
import { Landing } from './landing';
import { Cotizar } from './cotizar';
import { Nosotros } from './nosotros';
import { Manifiesto } from './manifiesto';
import type { SeoData } from './seo';

// Cada ruta declara su propio título y descripción: `SeoTitleStrategy` los
// aplica al navegar y quedan escritos en el HTML que genera el prerenderizado.
export const routes: Routes = [
  {
    path: '',
    component: Landing,
    title: 'KunDev | Desarrollo de software a medida en Arica',
    data: {
      seo: {
        description:
          'KunDev desarrolla plataformas web, sistemas de gestión a medida y aplicaciones ' +
          'móviles para pymes, comercios e instituciones de Arica y Parinacota.',
        path: '/'
      } satisfies SeoData
    }
  },
  {
    path: 'cotizar',
    component: Cotizar,
    title: 'Cotizar un proyecto | KunDev',
    data: {
      seo: {
        description:
          'Cuéntenos qué necesita resolver y le respondemos con una propuesta directa, sin ' +
          'formularios eternos ni intermediarios. Respuesta en menos de 24 horas.',
        path: '/cotizar'
      } satisfies SeoData
    }
  },
  {
    path: 'manifiesto',
    component: Manifiesto,
    title: 'Misión y visión | KunDev',
    data: {
      seo: {
        description:
          'La misión y la visión de KunDev: acercar desarrollo tecnológico de calidad a ' +
          'personas, empresas y organizaciones del norte de Chile, con confianza y cercanía.',
        path: '/manifiesto'
      } satisfies SeoData
    }
  },
  {
    path: 'nosotros',
    component: Nosotros,
    title: 'Nosotros | El equipo de KunDev en Arica',
    data: {
      seo: {
        description:
          'Conozca al equipo de KunDev: desarrollo de software en Arica para pymes e ' +
          'instituciones de todo Chile. Trato directo con quienes construyen su proyecto.',
        path: '/nosotros'
      } satisfies SeoData
    }
  },
  { path: '**', redirectTo: '' }
];
