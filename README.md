# KunDev

Sitio web de [KunDev](https://kundev.cl). Angular 21 con todas las rutas prerenderizadas a HTML estático; el
formulario de Cotizar envía a Web3Forms.

`main` se publica en producción: trabaje en una rama y abra un pull request.

## Desarrollo

Los comandos se ejecutan desde `frontend/`:

```bash
npm ci
npm start        # http://localhost:4200
npm run build    # queda en dist/frontend-app/browser
npm run lint
npm test
```

La guía de marca y diseño está en [`frontend/DESIGN.md`](frontend/DESIGN.md).

## Pruebas del sitio compilado

Necesitan Python con Playwright (`pip install playwright && playwright install chromium`) y, para `planes.py`,
`pdftotext`. Con el build hecho, sirva el sitio en una terminal:

```bash
npx serve -l 4313 dist/frontend-app/browser
```

Y en otra:

```bash
python3 e2e/run.py       # accesibilidad, teclado, menú, formulario y consola
python3 e2e/planes.py    # los precios de la web coinciden con el catálogo en PDF
```

Los precios se cambian solo en `frontend/src/app/pages/landing/planes-data.ts`.
