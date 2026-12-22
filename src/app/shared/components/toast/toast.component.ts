import { Component, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  imports: [LucideDynamicIcon],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
})
export class ToastHost {
  protected readonly toasts = inject(ToastService);
}
