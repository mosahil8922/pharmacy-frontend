export const CUSTOMER_GENDERS = ['Male', 'Female', 'Other'] as const;

export type CustomerGender = (typeof CUSTOMER_GENDERS)[number];
