export const PAYMENT_METHODS = ['Cash', 'UPI', 'NEFT', 'Cheque', 'Card'] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
