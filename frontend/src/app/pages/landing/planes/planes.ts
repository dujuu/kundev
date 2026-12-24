import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PLANES_MENSUALES, PLANES_WEB, pesos } from '../planes-data';

/**
 * Planes y valores de la portada. Dos tablas simples con los datos de `planes-data.ts`: el HTML
 * prerenderizado ya trae todo y no lleva animación.
 */
@Component({
  selector: 'app-planes',
  imports: [RouterLink],
  templateUrl: './planes.html',
  styleUrl: './planes.scss',
})
export class Planes {
  protected readonly web = PLANES_WEB;
  protected readonly mensuales = PLANES_MENSUALES;
  protected readonly pesos = pesos;
}
