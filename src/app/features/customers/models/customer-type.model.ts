export const CUSTOMER_TYPES = ['Regular', 'Wholesale'] as const;

export type CustomerType = (typeof CUSTOMER_TYPES)[number];
