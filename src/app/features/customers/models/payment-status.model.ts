export const PAYMENT_STATUSES = ['Paid', 'Partial', 'Unpaid'] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
