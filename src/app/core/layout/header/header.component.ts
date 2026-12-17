import { Component, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

import { LayoutService } from '../layout.service';

@Component({
  selector: 'app-header',
  imports: [LucideDynamicIcon],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class Header {
  protected readonly layout = inject(LayoutService);
}
