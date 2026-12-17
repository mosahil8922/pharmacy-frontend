import { Injectable, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly router = inject(Router);

  readonly menuOpen = signal(false);
  readonly collapsed = signal(this.readCollapsed());
  readonly title = signal('Dashboard');

  constructor() {
    this.title.set(this.readTitle());
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.title.set(this.readTitle());
      this.closeMenu();
    });
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  toggleCollapsed(): void {
    this.collapsed.update((collapsed) => {
      const next = !collapsed;
      try {
        localStorage.setItem('pharmacy-sidebar-collapsed', next ? '1' : '0');
      } catch {
        // Preference stays in memory when storage is blocked.
      }
      return next;
    });
  }

  private readCollapsed(): boolean {
    try {
      return localStorage.getItem('pharmacy-sidebar-collapsed') === '1';
    } catch {
      return false;
    }
  }

  private readTitle(): string {
    let current = this.router.routerState.snapshot.root;
    let title = 'Pharmacy';

    while (current) {
      const value = current.data['title'];
      if (typeof value === 'string' && value.length > 0) {
        title = value;
      }
      if (!current.firstChild) {
        break;
      }
      current = current.firstChild;
    }

    return title;
  }
}
