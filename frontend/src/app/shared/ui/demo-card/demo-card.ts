import { Component, input } from '@angular/core';
import type { Demo } from './demo.model';

@Component({
  selector: 'app-demo-card',
  templateUrl: './demo-card.html',
  styleUrl: './demo-card.scss',
})
export class DemoCard {
  demo = input.required<Demo>();
}
