import { Component, input } from '@angular/core';

@Component({
  selector: 'app-section-card',
  templateUrl: './section-card.component.html',
  styleUrl: './section-card.component.scss',
})
export class SectionCard {
  readonly title = input.required<string>();
  readonly subtitle = input('');
}
