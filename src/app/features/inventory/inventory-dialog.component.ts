import { Component, ElementRef, effect, input, output, viewChild } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  selector: 'app-inventory-dialog',
  imports: [LucideDynamicIcon],
  templateUrl: './inventory-dialog.component.html',
})
export class InventoryDialog {
  readonly title = input.required<string>();
  readonly open = input(false);
  readonly wide = input(false);
  readonly closed = output<void>();

  private readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');
  protected readonly titleId = `inventory-dialog-${crypto.randomUUID()}`;

  constructor() {
    effect((onCleanup) => {
      if (!this.open()) {
        return;
      }
      const onKey = (event: KeyboardEvent) => {
        if (event.key !== 'Escape') {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        this.closed.emit();
      };
      document.addEventListener('keydown', onKey, true);
      onCleanup(() => document.removeEventListener('keydown', onKey, true));
      queueMicrotask(() => this.closeButton()?.nativeElement.focus());
    });
  }
}
