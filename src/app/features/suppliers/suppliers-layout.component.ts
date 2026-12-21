import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-suppliers-layout',
  imports: [RouterOutlet],
  template: `<div class="suppliers"><router-outlet /></div>`,
})
export class SuppliersLayout {}
