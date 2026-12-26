import { TestBed } from '@angular/core/testing';
import { WhatsappLink } from './whatsapp-link';

describe('WhatsappLink', () => {
  it('abre el chat del número publicado con el mensaje codificado', async () => {
    const fixture = TestBed.createComponent(WhatsappLink);
    fixture.componentRef.setInput('message', 'Hola, ¿cuánto cuesta?');
    await fixture.whenStable();
    const a = (fixture.nativeElement as HTMLElement).querySelector('a');
    expect(a?.getAttribute('href')).toBe(
      'https://wa.me/56981433178?text=Hola%2C%20%C2%BFcu%C3%A1nto%20cuesta%3F',
    );
    expect(a?.getAttribute('rel')).toBe('noopener');
  });
});
