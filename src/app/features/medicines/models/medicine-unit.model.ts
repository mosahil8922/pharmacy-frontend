export const MEDICINE_UNITS = ['Strip', 'Bottle', 'Vial', 'Piece', 'Tube', 'Sachet'] as const;

export type MedicineUnit = (typeof MEDICINE_UNITS)[number];
