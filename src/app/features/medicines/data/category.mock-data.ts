import { MedicineCategory } from '../models/medicine-category.model';

export const medicineCategories: readonly MedicineCategory[] = [
  category('cat-analgesic', 'Analgesic', 'ANT', 'Pain and fever medicines.'),
  category(
    'cat-antibiotic',
    'Antibiotic',
    'ABI',
    'Antibacterial medicines, including Schedule H packs.',
  ),
  category('cat-antihistamine', 'Antihistamine', 'AHS', 'Allergy and cold symptom relief.'),
  category('cat-gi', 'Gastrointestinal', 'GST', 'Acidity, reflux, and related stomach medicines.'),
  category('cat-diabetes', 'Antidiabetic', 'DIA', 'Medicines used in diabetes care.'),
  category('cat-respiratory', 'Respiratory', 'RES', 'Inhalers, syrups, and breathing medicines.'),
  category('cat-derma', 'Dermatological', 'DER', 'Skin gels, creams, and ointments.'),
  category('cat-eye', 'Ophthalmic', 'OPH', 'Eye drops and related preparations.'),
  category('cat-cardiac', 'Cardiovascular', 'CAR', 'Blood pressure and heart medicines.'),
  category('cat-vitamin', 'Vitamin & Supplement', 'VIT', 'Vitamins and nutritional supplements.'),
  category('cat-electro', 'Electrolyte', 'ELC', 'Oral rehydration and electrolyte products.'),
  category(
    'cat-cns',
    'Central Nervous System',
    'CNS',
    'Medicines acting on the nervous system, including Schedule H1.',
  ),
];

function category(id: string, name: string, code: string, description: string): MedicineCategory {
  return { id, name, code, description, status: 'Active' };
}

assertCategories(medicineCategories);

function assertCategories(rows: readonly MedicineCategory[]): void {
  const ids = new Set<string>();
  const codes = new Set<string>();
  for (const row of rows) {
    if (ids.has(row.id) || codes.has(row.code.toLowerCase())) {
      throw new Error(`Duplicate category ${row.id}`);
    }
    ids.add(row.id);
    codes.add(row.code.toLowerCase());
  }
}
