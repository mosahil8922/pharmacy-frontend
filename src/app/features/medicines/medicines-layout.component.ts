import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-medicines-layout',
  imports: [RouterOutlet],
  template: `<div class="medicines"><router-outlet /></div>`,
})
export class MedicinesLayout {}
