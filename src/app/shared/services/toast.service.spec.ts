import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { ToastService } from './toast.service';

describe('ToastService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  it('queues success and error toasts and can dismiss one', () => {
    const toasts = TestBed.inject(ToastService);
    toasts.success('Saved Anil Deshmukh.');
    toasts.error('This customer is no longer in the register.');

    expect(toasts.toasts()).toHaveLength(2);
    expect(toasts.toasts()[0]).toMatchObject({
      kind: 'success',
      message: 'Saved Anil Deshmukh.',
    });

    toasts.dismiss(toasts.toasts()[0].id);
    expect(toasts.toasts()).toHaveLength(1);
    expect(toasts.toasts()[0].kind).toBe('error');
  });
});
