export const DOSAGE_FORMS = [
  'Tablet',
  'Capsule',
  'Syrup',
  'Injection',
  'Inhaler',
  'Gel',
  'Ointment',
  'Drops',
  'Sachet',
] as const;

export type DosageForm = (typeof DOSAGE_FORMS)[number];
