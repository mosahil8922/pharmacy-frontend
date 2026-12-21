import { MedicineCompany } from '../models/medicine-company.model';

export const medicineCompanies: readonly MedicineCompany[] = [
  company(
    'co-cipla',
    'Cipla',
    'CIP',
    '9800000001',
    'Mumbai, Maharashtra',
    'Tablets, inhalers, and acute-care brands.',
  ),
  company(
    'co-alkem',
    'Alkem',
    'ALK',
    '9800000002',
    'Mumbai, Maharashtra',
    'Oral antibiotics and hospital packs.',
  ),
  company(
    'co-sun',
    'Sun Pharma',
    'SUN',
    '9800000003',
    'Vadodara, Gujarat',
    'Chronic care and dermatology brands.',
  ),
  company(
    'co-mankind',
    'Mankind',
    'MAN',
    '9800000004',
    'New Delhi',
    'OTC and primary-care products.',
  ),
  company(
    'co-biocon',
    'Biocon',
    'BIO',
    '9800000005',
    'Bengaluru, Karnataka',
    'Insulins and biologics.',
  ),
  company(
    'co-drl',
    "Dr. Reddy's",
    'DRL',
    '9800000006',
    'Hyderabad, Telangana',
    'Gastrointestinal and chronic brands.',
  ),
  company(
    'co-usv',
    'USV',
    'USV',
    '9800000007',
    'Mumbai, Maharashtra',
    'Diabetes and cardiometabolic medicines.',
  ),
  company(
    'co-abbott',
    'Abbott',
    'ABT',
    '9800000008',
    'Mumbai, Maharashtra',
    'Pain relief and nutrition products.',
  ),
  company('co-alcon', 'Alcon', 'ALC', '9800000009', 'Bengaluru, Karnataka', 'Ophthalmic drops.'),
  company(
    'co-micro',
    'Micro Labs',
    'MIC',
    '9800000010',
    'Bengaluru, Karnataka',
    'Analgesic tablet brands.',
  ),
  {
    id: 'co-oldmill',
    name: 'Old Mill Remedies',
    code: 'OMR',
    contactPerson: 'Trade desk',
    phone: '9800000011',
    email: 'trade@oldmill.example',
    address: 'Pune, Maharashtra',
    description: 'Former supplier. Kept inactive so old labels still resolve.',
    status: 'Inactive',
  },
];

function company(
  id: string,
  name: string,
  code: string,
  phone: string,
  address: string,
  description: string,
): MedicineCompany {
  return {
    id,
    name,
    code,
    contactPerson: 'Trade desk',
    phone,
    email: `trade@${code.toLowerCase()}.example`,
    address,
    description,
    status: 'Active',
  };
}

assertCompanies(medicineCompanies);

function assertCompanies(rows: readonly MedicineCompany[]): void {
  const ids = new Set<string>();
  const codes = new Set<string>();
  for (const row of rows) {
    if (ids.has(row.id) || codes.has(row.code.toLowerCase()) || row.phone.length !== 10) {
      throw new Error(`Invalid company ${row.id}`);
    }
    ids.add(row.id);
    codes.add(row.code.toLowerCase());
  }
}
