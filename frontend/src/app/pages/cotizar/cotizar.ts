import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { animate, svg, type Scope } from 'animejs';
import { Kuntur } from '../../shared/brand/kuntur';
import { WhatsappLink } from '../../shared/ui/whatsapp-link/whatsapp-link';
import { useAnimeScope } from '../../shared/motion/anime-scope';

// Access Key de Web3Forms (https://web3forms.com). Es seguro exponerla en el frontend: solo reenvía el
// formulario a su correo. TODO(contenido): sigue asociada a contacto.kundev@gmail.com; para recibir las
// cotizaciones en contacto@kundev.cl hay que crear una clave nueva con ese correo y reemplazarla aquí.
const WEB3FORMS_ACCESS_KEY = 'c5c9938e-09bd-44cc-845c-c9a04541b055';

/** Lo que la persona necesita, en el orden del catálogo comercial. `value` también viaja en la URL (?necesita=). */
export const NECESIDADES = [
  { value: 'sitio-web', label: 'Sitio web' },
  { value: 'tienda-online', label: 'Tienda online' },
  { value: 'mantenimiento', label: 'Mantenimiento de un sitio' },
  { value: 'dominio-hosting-correo', label: 'Dominio, hosting o correo' },
  { value: 'sistema-a-medida', label: 'Sistema a medida (inventario, gestión, app)' },
  { value: 'consultoria', label: 'Consultoría o diagnóstico' },
  { value: 'otro', label: 'Otro' },
] as const;

/** `flying`: el envío salió bien y el cóndor está cruzando la tarjeta; el "¡Gracias!" llega al aterrizar. */
type SubmitStatus = 'idle' | 'sending' | 'flying' | 'success' | 'error';

@Component({
  selector: 'app-cotizar',
  imports: [ReactiveFormsModule, RouterLink, Kuntur, WhatsappLink],
  templateUrl: './cotizar.html',
  styleUrl: './cotizar.scss',
})
export class Cotizar {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);

  readonly necesidades = NECESIDADES;

  readonly status = signal<SubmitStatus>('idle');

  private readonly card = viewChild<ElementRef<HTMLElement>>('card');
  private readonly scene = viewChild<ElementRef<HTMLElement>>('scene');
  private readonly flight = viewChild<ElementRef<SVGPathElement>>('flight');
  private readonly flyer = viewChild('flyer', { read: ElementRef<SVGElement> });
  private scope?: Scope;
  private reduceMotion = true;

  constructor() {
    // Sin scope (prerenderizado) o con `prefers-reduced-motion` no hay vuelo:
    // el mensaje de agradecimiento aparece de inmediato.
    useAnimeScope((scope, reduce) => {
      this.scope = scope;
      this.reduceMotion = reduce;
    });
  }

  readonly form = this.fb.nonNullable.group({
    nombre: [''],
    email: ['', [Validators.required, Validators.email]],
    necesita: [this.necesidadInicial(), [Validators.required]],
    rubro: [''],
    idea: ['', [Validators.required, Validators.minLength(10)]],
    // honeypot anti-spam: debe quedar vacío
    botcheck: [''],
  });

  /** Los botones "Cotizar un sitio" y "Cotizar un sistema" de la portada llegan con `?necesita=` ya elegido. */
  private necesidadInicial(): string {
    const pedido = this.route.snapshot.queryParamMap.get('necesita') ?? '';
    return NECESIDADES.some((n) => n.value === pedido) ? pedido : '';
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.status.set('sending');
    const value = this.form.getRawValue();

    const necesidad = NECESIDADES.find((n) => n.value === value.necesita)?.label ?? value.necesita;

    this.http
      .post<{ success: boolean }>('https://api.web3forms.com/submit', {
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `Nueva solicitud de cotización: ${necesidad}`,
        from_name: 'KunDev Web',
        name: value.nombre || 'Sin nombre',
        email: value.email,
        necesita: necesidad,
        rubro: value.rubro || 'No indicado',
        message: value.idea,
        botcheck: value.botcheck,
      })
      .subscribe({
        next: (res) => {
          if (res.success) {
            this.form.reset();
            this.celebrate();
          } else {
            this.status.set('error');
          }
        },
        error: () => this.status.set('error'),
      });
  }

  /**
   * El cóndor de la cabecera sale de su sitio, baja a cruzar la tarjeta sobre el
   * formulario y vuelve; recién entonces se muestra el agradecimiento. Cualquier
   * cosa que falte (movimiento reducido, sin scope, un elemento ausente) salta
   * directo al mensaje: el vuelo es un adorno y nunca debe retener el "¡Gracias!".
   */
  private celebrate(): void {
    const card = this.card()?.nativeElement;
    const scene = this.scene()?.nativeElement;
    const path = this.flight()?.nativeElement;
    const flyer = this.flyer()?.nativeElement as SVGElement | undefined;

    if (
      this.scope === undefined ||
      this.reduceMotion ||
      card === undefined ||
      scene === undefined ||
      path === undefined ||
      flyer === undefined
    ) {
      this.status.set('success');
      return;
    }

    // Trayectoria en px de la tarjeta: sale del centro de la escena, baja por la
    // izquierda, cruza por encima del formulario hacia la derecha y vuelve.
    const w = card.clientWidth;
    const h = card.clientHeight;
    const sx = w / 2;
    const sy = scene.clientHeight * 0.52;
    const d = [
      `M${sx} ${sy}`,
      `C${w * 0.3} ${sy - 10} ${w * 0.1} ${h * 0.22} ${w * 0.18} ${h * 0.4}`,
      `S${w * 0.5} ${h * 0.64} ${w * 0.72} ${h * 0.5}`,
      `S${w * 0.82} ${h * 0.28} ${w * 0.68} ${sy + 20}`,
      `S${sx + 20} ${sy - 4} ${sx} ${sy}`,
    ].join(' ');
    path.setAttribute('d', d);

    this.status.set('flying');
    // La tarjeta es casi tan alta como la pantalla: quien acaba de tocar el botón
    // está mirando el final del formulario, así que se lleva la tarjeta entera a
    // la vista para que el vuelo no ocurra fuera de pantalla.
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    this.scope.add(() => {
      const { translateX, translateY } = svg.createMotionPath(path);
      animate(flyer, {
        translateX,
        translateY,
        scale: [
          { to: 1.15, duration: 900 },
          { to: 1, duration: 900 },
        ],
        duration: 1800,
        ease: 'inOutSine',
        onComplete: () => this.status.set('success'),
      });
    });
  }
}
