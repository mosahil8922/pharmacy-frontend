import { Component, HostListener, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { LayoutService } from '../layout.service';
import { Header } from '../header/header.component';
import { Sidebar } from '../sidebar/sidebar.component';
import { Breadcrumb } from '../../../shared/components/breadcrumb/breadcrumb.component';
import { BreadcrumbService } from '../../../shared/services/breadcrumb.service';
import { ToastHost } from '../../../shared/components/toast/toast.component';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Header, Sidebar, Breadcrumb, ToastHost],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class Shell {
  protected readonly layout = inject(LayoutService);
  protected readonly breadcrumbs = inject(BreadcrumbService);

  @HostListener('document:keydown.escape')
  protected closeMenu(): void {
    this.layout.closeMenu();
  }
}
