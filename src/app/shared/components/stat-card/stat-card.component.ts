import { Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { StatusTone } from '../../models/status-tone';

@Component({
  selector: 'app-stat-card',
  imports: [LucideDynamicIcon],
  templateUrl: './stat-card.component.html',
  styleUrl: './stat-card.component.scss',
  host: {
    '[attr.data-tone]': 'tone()',
  },
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly hint = input('');
  readonly icon = input('pill');
  readonly tone = input<StatusTone>('neutral');
}
