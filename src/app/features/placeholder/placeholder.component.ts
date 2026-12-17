import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

@Component({
  selector: 'app-placeholder',
  templateUrl: './placeholder.component.html',
  styleUrl: './placeholder.component.scss',
})
export class Placeholder {
  private readonly route = inject(ActivatedRoute);

  protected readonly page = toSignal(
    (this.route.parent?.data ?? this.route.data).pipe(
      map((data) => ({
        title: typeof data['title'] === 'string' ? data['title'] : 'Module',
        summary: typeof data['summary'] === 'string' ? data['summary'] : '',
      })),
    ),
    { initialValue: { title: 'Module', summary: '' } },
  );
}
