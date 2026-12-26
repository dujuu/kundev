import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Landing } from './landing';
import type { Demo } from '../../shared/ui/demo-card/demo.model';

const DEMO_PRUEBA: Demo = {
  id: 'prueba',
  nombre: 'Inventario de prueba',
  resuelve: 'Muestra qué hay en bodega.',
  paraQuien: 'Comercio con stock',
  imagen: { src: '/demos/prueba.webp', width: 1600, height: 1000, alt: 'Pantalla de stock' },
  enlace: 'https://example.com',
};

describe('Landing', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Landing],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render hero title', async () => {
    const fixture = TestBed.createComponent(Landing);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Digitalizamos sus procesos');
  });

  it('no muestra la sección de demos mientras la lista está vacía', async () => {
    const fixture = TestBed.createComponent(Landing);
    (fixture.componentInstance as unknown as { demos: Demo[] }).demos = [];
    fixture.detectChanges();
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('#demos')).toBeNull();
  });

  it('muestra la tarjeta con la etiqueta "Demo" y el botón solo si hay enlace', async () => {
    const fixture = TestBed.createComponent(Landing);
    (fixture.componentInstance as unknown as { demos: Demo[] }).demos = [
      DEMO_PRUEBA,
      { ...DEMO_PRUEBA, id: 'sin-enlace', enlace: undefined },
    ];
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('#demos')).not.toBeNull();
    const cards = el.querySelectorAll('app-demo-card');
    expect(cards.length).toBe(2);
    expect(cards[0].querySelector('.demo-tag')?.textContent).toContain('Demo');
    expect(cards[0].querySelector('.demo-link')?.getAttribute('rel')).toBe('noopener');
    expect(cards[1].querySelector('.demo-link')).toBeNull();
  });
});
