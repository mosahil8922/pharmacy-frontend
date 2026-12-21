export const RECORD_STATUSES = ['Active', 'Inactive'] as const;

export type RecordStatus = (typeof RECORD_STATUSES)[number];
