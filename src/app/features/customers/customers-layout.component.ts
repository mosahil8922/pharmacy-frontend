import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-customers-layout',
  imports: [RouterOutlet],
  template: `<div class="customers"><router-outlet /></div>`,
})
export class CustomersLayout {}
