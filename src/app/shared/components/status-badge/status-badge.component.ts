import { Component, input } from '@angular/core';

import { StatusTone } from '../../models/status-tone';

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
  host: {
    '[attr.data-tone]': 'tone()',
  },
})
export class StatusBadge {
  readonly label = input.required<string>();
  readonly tone = input<StatusTone>('neutral');
}
