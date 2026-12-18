import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import { NAV_ITEMS } from '../../navigation/nav-items';
import { LayoutService } from '../layout.service';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  host: {
    id: 'app-sidebar',
    '[class.is-open]': 'layout.menuOpen()',
    '[class.is-collapsed]': 'layout.collapsed()',
  },
})
export class Sidebar {
  protected readonly layout = inject(LayoutService);
  protected readonly items = NAV_ITEMS;

  private readonly closedGroups = signal<ReadonlySet<string>>(new Set());

  // Hide the drawer after the click so the link can navigate first.
  protected closeAfterClick(): void {
    setTimeout(() => this.layout.closeMenu());
  }

  protected groupExpanded(path: string): boolean {
    const iconOnly =
      this.layout.collapsed() && typeof window !== 'undefined' && window.innerWidth >= 992;
    return !iconOnly && !this.closedGroups().has(path);
  }

  protected onGroupClick(event: MouseEvent, path: string): void {
    const modified =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
    const iconOnly =
      this.layout.collapsed() && typeof window !== 'undefined' && window.innerWidth >= 992;
    if (!modified && !iconOnly) {
      event.preventDefault();
      this.closedGroups.update((current) => {
        const next = new Set(current);
        if (next.has(path)) {
          next.delete(path);
        } else {
          next.add(path);
        }
        return next;
      });
      return;
    }
    this.closeAfterClick();
  }
}
