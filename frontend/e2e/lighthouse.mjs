// Lighthouse móvil sobre el sitio servido con compresión (Vercel comprime; un servidor sin compresión no es comparable).
// Uso: npm i --no-save lighthouse chrome-launcher && CHROME=<ruta a chromium> node e2e/lighthouse.mjs
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const base = (process.env.BASE_URL ?? 'http://localhost:4313').replace(/\/$/, '');
const chrome = await chromeLauncher.launch({
  chromePath: process.env.CHROME,
  chromeFlags: ['--headless=new', '--no-sandbox'],
});
let bajo = false;
for (const r of ['', 'cotizar', 'nosotros', 'manifiesto']) {
  const res = await lighthouse(`${base}/${r}`, {
    port: chrome.port,
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    output: 'json',
    logLevel: 'error',
  });
  const c = res.lhr.categories;
  const a = res.lhr.audits;
  const perf = Math.round(c.performance.score * 100);
  if (perf < 90) bajo = true;
  console.log(
    `/${r}`.padEnd(13),
    'perf', perf,
    'a11y', Math.round(c.accessibility.score * 100),
    'bp', Math.round(c['best-practices'].score * 100),
    'seo', Math.round(c.seo.score * 100),
    'LCP', a['largest-contentful-paint'].displayValue,
    'CLS', a['cumulative-layout-shift'].displayValue,
    'TBT', a['total-blocking-time'].displayValue,
  );
}
await chrome.kill();
process.exit(bajo ? 1 : 0);
