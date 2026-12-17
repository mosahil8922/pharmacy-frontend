import { Component, inject } from '@angular/core';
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

  // Hide the drawer after the click so the link can navigate first.
  protected closeAfterClick(): void {
    setTimeout(() => this.layout.closeMenu());
  }
}
