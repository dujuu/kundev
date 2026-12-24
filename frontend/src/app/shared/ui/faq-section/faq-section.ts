import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { KunturMark } from '../../brand/kuntur-mark';
import { PLANES_MENSUALES, PLANES_WEB, pesos } from '../../../pages/landing/planes-data';

interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Preguntas frecuentes. Cada respuesta existe una sola vez en el HTML: en escritorio
 * se muestra en la columna derecha y en móvil se despliega bajo su pregunta (todo con
 * CSS, ver `faq-section.scss`), así lectores de pantalla y buscadores no la leen repetida.
 */
@Component({
  selector: 'app-faq-section',
  imports: [RouterLink, KunturMark],
  templateUrl: './faq-section.html',
  styleUrl: './faq-section.scss',
})
export class FaqSection {
  activeFaq = signal(0);

  /**
   * Solo respuestas que el equipo puede sostener. Las condiciones de la suscripción y la
   * facturación del SII aún no están definidas, así que no hay preguntas sobre ellas
   * (decisiones del equipo). Los precios y plazos salen de `planes-data.ts` (catálogo comercial).
   */
  faqs: FaqItem[] = [
    {
      question: '¿Sirve para un negocio chico?',
      answer:
        'Sí. Trabajamos con emprendimientos, comercios y pymes, y cada proyecto se arma según el tamaño y la forma de trabajar de su negocio.',
    },
    {
      question: '¿Cuánto demora?',
      answer: `Depende del alcance. Un sistema de inventario base toma de 3 a 4 semanas. Un sitio web toma entre ${PLANES_WEB[0].plazo.split(' ')[0]} y ${PLANES_WEB[3].plazo.split(' ')[2]} días hábiles según el plan. En ambos casos le damos el plazo exacto antes de empezar.`,
    },
    {
      question: '¿Cuánto cuesta cotizar?',
      answer:
        'Nada. Nos cuenta qué necesita y le respondemos con una propuesta por escrito, sin costo y sin compromiso.',
    },
    {
      question: '¿Pueden mantener mi sitio después de entregarlo?',
      answer: `Sí. Tenemos planes mensuales de soporte, mantenimiento y administración de contenido, desde ${pesos(PLANES_MENSUALES[0].desde)} + IVA al mes. También podemos encargarnos de un sitio que hizo otra persona, después de revisarlo.`,
    },
    {
      question: '¿Puedo pagarlo mensualmente?',
      answer:
        'El mantenimiento y la administración de su sitio se contratan como plan mensual. Para sistemas a medida también ofrecemos suscripción. En ambos casos las condiciones se detallan en la cotización.',
    },
    {
      question: '¿Qué pasa con el dominio y el hosting?',
      answer:
        'Podemos registrar o renovar su dominio y configurar hosting y correos. Preferimos que el dominio quede a su nombre, y le explicamos qué proveedor presta cada servicio.',
    },
    {
      question: '¿Los precios incluyen IVA?',
      answer:
        'No. Los valores publicados son netos y referenciales: se les suma el IVA y el precio final queda en su cotización. Dominio, hosting, licencias y comisiones de las pasarelas de pago se pagan aparte, salvo que la propuesta diga otra cosa.',
    },
    {
      question: '¿Tienen garantía?',
      answer:
        'Sí. Corregimos sin costo las fallas del desarrollo original durante 30 días corridos desde la entrega formal del proyecto. No cubre funciones nuevas, cambios pedidos después ni intervenciones de terceros.',
    },
    {
      question: '¿Pueden reunirse en persona?',
      answer: 'Sí, si su negocio está en Arica. Si está en otra región, trabajamos a distancia.',
    },
  ];

  setActiveFaq(index: number): void {
    this.activeFaq.set(index);
  }
}
