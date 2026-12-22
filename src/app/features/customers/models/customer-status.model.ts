export const CUSTOMER_STATUSES = ['Active', 'Inactive'] as const;

export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];
