import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { Cotizar } from './cotizar';

function preparar(necesita?: string) {
  TestBed.configureTestingModule({
    imports: [Cotizar],
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(necesita ? { necesita } : {}) } },
      },
    ],
  });
  return TestBed.createComponent(Cotizar);
}

describe('Cotizar', () => {
  it('ofrece las opciones del catálogo en "¿Qué necesita?"', async () => {
    const fixture = preparar();
    await fixture.whenStable();
    const opciones = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('select option'),
    ).map((o) => o.textContent?.trim());
    expect(opciones).toContain('Sitio web');
    expect(opciones).toContain('Tienda online');
    expect(opciones).toContain('Mantenimiento de un sitio');
    expect(opciones).toContain('Dominio, hosting o correo');
  });

  it('no envía si falta elegir qué necesita', () => {
    const fixture = preparar();
    const http = TestBed.inject(HttpTestingController);
    const c = fixture.componentInstance;
    c.form.patchValue({ email: 'a@b.cl', idea: 'Necesito algo para mi negocio' });
    c.submit();
    http.expectNone('https://api.web3forms.com/submit');
    expect(c.form.controls.necesita.invalid).toBe(true);
  });

  it('toma la opción de la URL y la envía junto con el rubro', () => {
    const fixture = preparar('sistema-a-medida');
    const http = TestBed.inject(HttpTestingController);
    const c = fixture.componentInstance;
    expect(c.form.controls.necesita.value).toBe('sistema-a-medida');
    c.form.patchValue({ email: 'a@b.cl', rubro: 'Ferretería', idea: 'Quiero controlar mi bodega' });
    c.submit();
    const req = http.expectOne('https://api.web3forms.com/submit');
    expect(req.request.body.necesita).toContain('Sistema a medida');
    expect(req.request.body.rubro).toBe('Ferretería');
  });

  it('ignora una opción inventada en la URL', () => {
    const fixture = preparar('cualquier-cosa');
    expect(fixture.componentInstance.form.controls.necesita.value).toBe('');
  });
});
