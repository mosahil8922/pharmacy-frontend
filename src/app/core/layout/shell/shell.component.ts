import { Component, HostListener, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { LayoutService } from '../layout.service';
import { Header } from '../header/header.component';
import { Sidebar } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Header, Sidebar],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class Shell {
  protected readonly layout = inject(LayoutService);

  @HostListener('document:keydown.escape')
  protected closeMenu(): void {
    this.layout.closeMenu();
  }
}
