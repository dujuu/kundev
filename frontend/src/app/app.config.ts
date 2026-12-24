import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  Route,
  TitleStrategy,
  provideRouter,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';

import { routes } from './app.routes';
import { SeoTitleStrategy } from './core/seo/seo';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

/** Configuración de la ruta más profunda: `from` y `to` son la raíz del árbol, que es siempre la misma. */
function hoja(ruta: ActivatedRouteSnapshot): Route | null {
  let actual = ruta;
  while (actual.firstChild) {
    actual = actual.firstChild;
  }
  return actual.routeConfig;
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // `anchorScrolling` hace que un enlace con `fragment` desplace hasta el
    // elemento; sin esto el router cambia la URL y no mueve la página.
    provideRouter(
      routes,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      // Cambio de página con la transición de escalones de `styles.scss`. Solo corre en el
      // navegador; sin soporte, el router cambia de página como siempre.
      withViewTransitions({
        onViewTransitionCreated: ({ transition, from, to }) => {
          // Un salto a una sección de la misma página (anclas del menú) no es un cambio de
          // página: se hace sin transición. Con `prefers-reduced-motion` tampoco hay barrido.
          const mismaPagina = hoja(from) === hoja(to);
          const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (mismaPagina || reducido) {
            transition.skipTransition();
          }
        },
      }),
    ),
    provideHttpClient(withFetch()),
    provideClientHydration(withEventReplay()),
    { provide: TitleStrategy, useClass: SeoTitleStrategy },
  ],
};
