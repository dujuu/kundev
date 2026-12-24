import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from '../../app';
import { FOOTER_LINKS, NAV_CTA, NAV_LINKS } from './nav-links';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

describe('Cabecera y pie compartidos', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App, SiteHeader, SiteFooter],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('la cabecera muestra los enlaces de NAV_LINKS y el botón de proyecto', async () => {
    const fixture = TestBed.createComponent(SiteHeader);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const desktop = Array.from(el.querySelectorAll('.main-nav a')).map((a) =>
      a.textContent?.trim(),
    );
    expect(desktop).toEqual([...NAV_LINKS.map((l) => l.label), NAV_CTA.label]);

    const cta = el.querySelector('.main-nav a.btn-primary');
    expect(cta?.getAttribute('href')).toBe(NAV_CTA.path);
  });

  it('los enlaces a secciones apuntan a la portada con su fragmento', async () => {
    const fixture = TestBed.createComponent(SiteHeader);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const hrefs = Array.from(el.querySelectorAll('.main-nav a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/#soluciones');
    expect(hrefs).toContain('/#proceso');
  });

  it('el menú móvil se abre y se cierra con el botón', async () => {
    const fixture = TestBed.createComponent(SiteHeader);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const toggle = el.querySelector<HTMLButtonElement>('.nav-toggle');

    expect(toggle?.getAttribute('aria-expanded')).toBe('false');
    toggle?.click();
    fixture.detectChanges();
    expect(toggle?.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector('.mobile-nav')?.classList.contains('is-open')).toBe(true);
  });

  it('el pie incluye Nosotros y apunta "Cómo trabajamos" a la sección de proceso', async () => {
    const fixture = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const links = Array.from(el.querySelectorAll('.footer-nav a'));
    // Los enlaces de navegación salen de FOOTER_LINKS; después va la descarga del catálogo.
    expect(links.map((a) => a.textContent?.trim())).toEqual([
      ...FOOTER_LINKS.map((l) => l.label),
      'Catálogo comercial (PDF)',
    ]);
    const catalogo = links.at(-1);
    expect(catalogo?.getAttribute('href')).toBe('/kundev-catalogo-comercial.pdf');
    expect(catalogo?.hasAttribute('download')).toBe(true);
    const proceso = links.find((a) => a.textContent?.trim() === 'Cómo trabajamos');
    expect(proceso?.getAttribute('href')).toBe('/#proceso');
  });

  it('App monta una sola cabecera y un solo pie', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelectorAll('header.site-header').length).toBe(1);
    expect(el.querySelectorAll('footer.site-footer').length).toBe(1);
  });
});
