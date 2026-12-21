export const PRESCRIPTION_TYPES = [
  'Over the Counter',
  'Prescription',
  'Schedule H',
  'Schedule H1',
] as const;

export type PrescriptionType = (typeof PRESCRIPTION_TYPES)[number];
