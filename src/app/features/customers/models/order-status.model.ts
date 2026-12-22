export const ORDER_STATUSES = ['Completed', 'Pending', 'Cancelled'] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
