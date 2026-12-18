import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-inventory-layout',
  imports: [RouterOutlet],
  template: `<div class="inventory"><router-outlet /></div>`,
})
export class InventoryLayout {}
