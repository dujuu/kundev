import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PixelSteps } from '../../brand/pixel-steps';

/** Cierre de la página: una franja azul marino con el pedido de cotización. */
@Component({
  selector: 'app-cta-section',
  imports: [RouterLink, PixelSteps],
  templateUrl: './cta-section.html',
  styleUrl: './cta-section.scss',
})
export class CtaSection {}
