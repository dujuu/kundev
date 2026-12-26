"""Batería de pruebas del sitio compilado (Playwright + axe-core).

Uso (desde frontend/, con `npm run build` hecho):
  npx serve -l 4313 dist/frontend-app/browser   (en otra terminal)
  python3 e2e/run.py

Variables: BASE_URL (por defecto http://localhost:4313). Termina con código 1 si algo falla.
No envía el formulario de Cotizar.
"""
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE_URL', 'http://localhost:4313').rstrip('/')
ROUTES = ['', 'cotizar', 'nosotros', 'manifiesto']
AXE = (Path(__file__).resolve().parent.parent / 'node_modules/axe-core/axe.min.js').read_text()
fallos: list[str] = []


def ok(cond: bool, msg: str) -> None:
    print(('  ok    ' if cond else '  FALLA ') + msg)
    if not cond:
        fallos.append(msg)


def recorrer(pg) -> None:
    """Baja por la página para que se activen las entradas al hacer scroll."""
    h = pg.evaluate('document.body.scrollHeight')
    for y in range(0, h, 500):
        pg.evaluate(f'window.scrollTo(0,{y})')
        pg.wait_for_timeout(100)
    pg.wait_for_timeout(700)


def ir(pg, ruta: str, espera: int = 1200) -> None:
    for intento in range(3):  # `serve` a veces corta la primera conexión; se reintenta
        try:
            pg.goto(f'{BASE}/{ruta}', wait_until='networkidle')
            break
        except Exception:
            if intento == 2:
                raise
            pg.wait_for_timeout(500)
    pg.wait_for_timeout(espera)


def prueba_axe(b) -> None:
    print('\n[axe] WCAG 2.1 AA y buenas prácticas, 4 rutas a 1280 y 360 px')
    for ancho, nombre in ((1280, 'escritorio'), (360, 'móvil')):
        pg = b.new_page(viewport={'width': ancho, 'height': 850})
        for r in ROUTES:
            ir(pg, r, 1500)
            recorrer(pg)
            pg.evaluate(AXE)
            res = pg.evaluate(
                "axe.run({runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']})"
                ".then(r=>r.violations.map(v=>v.id+' ('+v.nodes.length+'): '+v.nodes[0].target.join(' ')))"
            )
            # Excepción acordada: las palabras de `.scroll-word` del
            # Manifiesto parten atenuadas por diseño.
            res = [v for v in res if not (v.startswith('color-contrast') and 'scroll-word' in v)]
            ok(not res, f'axe /{r} {nombre}' + (': ' + '; '.join(res) if res else ''))
        pg.close()


def prueba_sin_js_y_reducido(b) -> None:
    print('\n[contenido] sin JavaScript y con movimiento reducido: nada de texto atenuado')
    js = """()=>{const out=[];for(const e of document.querySelectorAll('main *, footer *')){
      const r=e.getBoundingClientRect(); if(r.width<=0||r.height<=0) continue; const s=getComputedStyle(e);
      if(parseFloat(s.opacity)<0.9&&(e.textContent||'').trim().length>0&&!e.closest('svg')
        &&!e.classList.contains('cot-hp')&&!e.classList.contains('scroll-word')&&!e.classList.contains('index-arrow')&&!e.closest('.scroll-words'))
        out.push(e.tagName.toLowerCase()+'.'+[...e.classList].slice(0,2).join('.'))}
      return out.slice(0,6)}"""
    for modo, kw in (('sin JavaScript', {'java_script_enabled': False}), ('movimiento reducido', {'reduced_motion': 'reduce'})):
        ctx = b.new_context(viewport={'width': 1280, 'height': 900}, **kw)
        pg = ctx.new_page()
        for r in ROUTES:
            pg.goto(f'{BASE}/{r}', wait_until='load')
            pg.wait_for_timeout(2200)
            res = pg.evaluate(js)
            ok(not res, f'{modo} /{r}' + (f': atenuados {res}' if res else ''))
        ctx.close()


def prueba_teclado(b) -> None:
    print('\n[teclado] todo enfocable muestra indicador de foco')
    js = """()=>{const e=document.activeElement;if(!e||e===document.body)return null;const s=getComputedStyle(e);
      return {t:(e.tagName+' '+(e.getAttribute('href')||e.textContent||'').trim().slice(0,28)),
      ind:(s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0)||s.boxShadow!=='none'}}"""
    pg = b.new_page(viewport={'width': 1280, 'height': 900})
    for r in ROUTES:
        ir(pg, r)
        sin = []
        for _ in range(60):
            pg.keyboard.press('Tab')
            pg.wait_for_timeout(40)
            f = pg.evaluate(js)
            if f and not f['ind']:
                sin.append(f['t'])
        ok(not sin, f'foco visible /{r}' + (f': sin indicador {sin}' if sin else ''))
    pg.close()


def prueba_menu_y_anclas(b) -> None:
    print('\n[navegación] anclas de la cabecera, menú móvil y objetivos táctiles')
    pg = b.new_page(viewport={'width': 1280, 'height': 800})
    top = "(id)=>{const h=document.querySelector('#'+id+' h2');const hd=document.querySelector('.site-header .flex-headers').getBoundingClientRect();return {t:Math.round(h.getBoundingClientRect().top),b:Math.round(hd.bottom)}}"
    for etiqueta, id_ in (('Soluciones', 'soluciones'), ('Proceso', 'proceso')):
        ir(pg, '')
        pg.click(f'.main-nav >> text={etiqueta}')
        pg.wait_for_timeout(1800)
        p = pg.evaluate(top, id_)
        ok(p['t'] >= p['b'], f'ancla {etiqueta}: el título queda bajo la cabecera ({p["t"]} >= {p["b"]})')
    ir(pg, 'nosotros', 800)
    pg.click('.main-nav >> text=Soluciones')
    pg.wait_for_timeout(2500)
    ok(pg.evaluate("!!document.querySelector('#soluciones')") and '/nosotros' not in pg.url, 'ancla desde otra página llega a la portada')
    ir(pg, '')
    ok(pg.get_attribute('.hero-actions .btn-primary', 'href') == '/cotizar', 'CTA del hero lleva a /cotizar')
    pg.close()

    m = b.new_context(viewport={'width': 375, 'height': 760}, is_mobile=True, has_touch=True).new_page()
    ir(m, '')
    m.click('.nav-toggle')
    m.wait_for_timeout(600)
    cta = m.query_selector('.mobile-nav .btn-primary')
    box = cta.bounding_box() if cta else None
    ok(bool(box) and box['y'] + box['height'] <= 760, 'menú móvil: el botón Cotizar cabe en pantalla')
    medir = """min=>[...document.querySelectorAll('a,button,select,input')].filter(e=>{const r=e.getBoundingClientRect();
        const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&(r.height<min||r.width<min)
        &&!e.classList.contains('sr-only')&&!e.closest('.sr-only')&&!e.closest('.cot-hp')&&!(e.tagName==='A'&&e.closest('p')&&e.closest('p').textContent.trim()!==e.textContent.trim())}).map(e=>(e.innerText||e.getAttribute('aria-label')||e.className).trim().slice(0,24)).slice(0,10)"""
    # WCAG 2.2 AA (2.5.8) pide 24 px; DESIGN.md apunta a 44 px: ese margen solo se informa.
    ok(not m.evaluate(medir, 24), f'móvil: objetivos táctiles de 24 px o más {m.evaluate(medir, 24)}')
    print('  aviso ', f'móvil: {len(m.evaluate(medir, 44))}+ objetivos bajo 44 px {m.evaluate(medir, 44)}')
    m.close()


def prueba_servicios(b) -> None:
    print('\n[Qué hacemos] pestañas, carrusel y cambio automático')
    pg = b.new_page(viewport={'width': 1280, 'height': 900})
    ir(pg, '')
    pg.locator('#soluciones').scroll_into_view_if_needed()
    pg.wait_for_timeout(500)
    tabs = pg.locator('#soluciones [role=tab]')
    ok(tabs.count() == 4, f'4 pestañas ({tabs.count()})')
    if tabs.count() == 4:
        tabs.nth(2).click()
        pg.wait_for_timeout(500)
        ok(tabs.nth(2).get_attribute('aria-selected') == 'true', 'clic en una pestaña la selecciona')
        activa = pg.evaluate("[...document.querySelectorAll('#soluciones [role=tab]')].findIndex(t=>t.getAttribute('aria-selected')==='true')")
        pg.wait_for_timeout(8500)
        despues = pg.evaluate("[...document.querySelectorAll('#soluciones [role=tab]')].findIndex(t=>t.getAttribute('aria-selected')==='true')")
        ok(despues == activa, 'tras elegir a mano, el cambio automático queda detenido')
    pg.close()

    m = b.new_page(viewport={'width': 375, 'height': 800}, has_touch=True)
    ir(m, '')
    m.locator('#soluciones').scroll_into_view_if_needed()
    m.wait_for_timeout(500)
    ok(m.evaluate("document.documentElement.scrollWidth<=window.innerWidth"), 'móvil: sin desbordamiento horizontal')
    m.close()


def prueba_cotizar(b) -> None:
    print('\n[Cotizar] formulario (sin enviar)')
    pg = b.new_page(viewport={'width': 1280, 'height': 900})
    ir(pg, 'cotizar?necesita=sistema-a-medida')
    val = pg.evaluate("(document.querySelector('select')||{}).value||''")
    ok(val != '', f'?necesita= precarga la opción ({val!r})')
    ok(pg.locator('form').count() == 1, 'un solo formulario')
    ok(pg.locator('[formcontrolname=botcheck]').count() == 1, 'campo anti-spam presente')
    pg.close()


def prueba_demo_tickets(b) -> None:
    print('\n[demo tickets] un ticket pasa por cliente, coordinación y técnico')
    for ancho in (1280, 360):
        ctx = b.new_context(viewport={'width': ancho, 'height': 850})
        pg = ctx.new_page()
        errores = []
        pg.on('pageerror', lambda e: errores.append(str(e)[:100]))
        ir(pg, 'demos/tickets/', 300)

        def revisar(vista: str) -> None:
            pg.evaluate(AXE)
            res = pg.evaluate("axe.run().then(r=>r.violations.map(v=>v.id))")
            ancho_ok = pg.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
            ok(not res and ancho_ok, f'{ancho}px {vista}: axe y sin desborde' + (f': {res}' if res else ''))

        pg.click('a[href="#/cliente/nuevo"]')
        revisar('ticket nuevo')
        pg.fill('[name=asunto]', 'Prueba <b>')
        pg.fill('[name=detalle]', 'Detalle de prueba')
        pg.click('#crear .btn')
        pg.click('a.btn[href^="#/coordinacion/"]')
        ok(pg.inner_text('#caja h2') == 'Prueba <b>', f'{ancho}px: coordinación ve el ticket y el texto va escapado')
        revisar('coordinación')
        pg.select_option('#tec', 'Rodrigo Vega')
        pg.click('#asignar .btn')
        pg.click('a.btn[href^="#/tecnico/"]')
        pg.click('[data-a=empezar]')
        revisar('técnico')
        pg.click('[data-a=resolver]')
        pg.click('a.btn[href^="#/cliente/"]')
        pg.click('[data-a=cerrar]')
        ok('Cerrado' in pg.inner_text('.datos'), f'{ancho}px: el cliente confirma y el ticket queda cerrado')
        ok(not errores, f'{ancho}px: sin errores')
        ctx.close()


def prueba_consola(b) -> None:
    print('\n[consola] sin errores en las 4 rutas')
    for ancho in (1280, 360):
        pg = b.new_page(viewport={'width': ancho, 'height': 850})
        errores = []
        pg.on('console', lambda m: errores.append(m.text[:100]) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errores.append(str(e)[:100]))
        for r in ROUTES:
            ir(pg, r, 800)
            recorrer(pg)
        ok(not errores, f'consola limpia a {ancho}px' + (f': {errores[:3]}' if errores else ''))
        pg.close()


def prueba_whatsapp(b) -> None:
    print('\n[WhatsApp] mismo número del pie y del JSON-LD, junto a los botones de cotización y en el pie')
    pg = b.new_page(viewport={'width': 1280, 'height': 900})
    for r, minimo in (('', 3), ('cotizar', 2)):
        ir(pg, r)
        tel = ''.join(c for c in pg.inner_text('.footer-phone') if c.isdigit())
        ok(f'"telephone": "+{tel}"' in pg.content(), f'/{r}: el número visible es el del JSON-LD')
        ok('wa.me/' in pg.get_attribute('.footer-phone', 'href'), f'/{r}: el número del pie abre WhatsApp')
        urls = pg.eval_on_selector_all('a[href*="wa.me"]', 'l=>l.map(a=>a.href)')
        ok(len(urls) >= minimo and all(f'wa.me/{tel}?' in u for u in urls), f'/{r}: {len(urls)} enlace(s)')
    pg.close()


def prueba_demo_gestion(b) -> None:
    print('\n[demo gestión] una venta baja el stock, avisa y aparece en el reporte')
    for ancho in (1280, 360):
        ctx = b.new_context(viewport={'width': ancho, 'height': 850})
        pg = ctx.new_page()
        errores = []
        pg.on('pageerror', lambda e: errores.append(str(e)[:100]))
        ir(pg, 'demos/gestion/', 300)
        antes = int(pg.inner_text('#alertas').split()[0])
        for _ in range(3):
            pg.click('[data-a=agregar][data-id=cemento]')
        pg.click('[data-a=cobrar]')
        ok(int(pg.inner_text('#alertas').split()[0]) == antes + 1, f'{ancho}px: el cemento pasa a "reponer"')
        pg.click('.nav a[data-r=reportes]')
        ok('$16.470' in pg.inner_text('.barras .hoy'), f'{ancho}px: la venta de hoy suma en el reporte')
        for vista in ('vender', 'inventario', 'reportes'):
            pg.click(f'.nav a[data-r={vista}]')
            pg.evaluate(AXE)
            res = pg.evaluate("axe.run().then(r=>r.violations.map(v=>v.id))")
            ancho_ok = pg.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
            ok(not res and ancho_ok, f'{ancho}px {vista}: axe y sin desborde' + (f': {res}' if res else ''))
        ok(not errores, f'{ancho}px: sin errores')
        ctx.close()


with sync_playwright() as p:
    b = p.chromium.launch()
    for prueba in (prueba_axe, prueba_sin_js_y_reducido, prueba_teclado, prueba_menu_y_anclas, prueba_servicios, prueba_cotizar, prueba_whatsapp, prueba_demo_gestion, prueba_demo_tickets, prueba_consola):
        prueba(b)
    b.close()

print(f'\n{len(fallos)} fallo(s)')
sys.exit(1 if fallos else 0)
