import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WhatsappLink } from '../whatsapp-link/whatsapp-link';
import { PixelSteps } from '../../brand/pixel-steps';

/** Cierre de la página: una franja azul marino con el pedido de cotización. */
@Component({
  selector: 'app-cta-section',
  imports: [RouterLink, PixelSteps, WhatsappLink],
  templateUrl: './cta-section.html',
  styleUrl: './cta-section.scss',
})
export class CtaSection {}
