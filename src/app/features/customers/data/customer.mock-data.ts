import { Customer } from '../models/customer.model';
import { CustomerAddress } from '../models/customer-address.model';
import { CustomerGender } from '../models/customer-gender.model';
import { CustomerStatus } from '../models/customer-status.model';
import { CustomerType } from '../models/customer-type.model';

export const customers: readonly Customer[] = [
  customer({
    id: 'cus-1001',
    name: 'Meera Shah',
    phone: '9876502001',
    email: 'meera.shah@example.com',
    gender: 'Female',
    dateOfBirth: '1988-04-12',
    city: 'Mumbai',
    state: 'Maharashtra',
    pinCode: '400001',
    registeredAt: '2025-05-18',
    notes: 'Prefers evening pickup.',
  }),
  customer({
    id: 'cus-1002',
    name: 'Rajesh Kumar',
    phone: '9876502002',
    email: 'rajesh.kumar@example.com',
    gender: 'Male',
    type: 'Wholesale',
    city: 'New Delhi',
    state: 'Delhi',
    pinCode: '110001',
    registeredAt: '2025-07-02',
    notes: 'Clinic account for monthly stock.',
  }),
  customer({
    id: 'cus-1003',
    name: 'Fatima Khan',
    phone: '9876502003',
    email: 'fatima.khan@example.com',
    gender: 'Female',
    dateOfBirth: '1992-11-03',
    city: 'Hyderabad',
    state: 'Telangana',
    pinCode: '500001',
    registeredAt: '2025-08-21',
  }),
  customer({
    id: 'cus-1004',
    name: 'Anil Deshmukh',
    phone: '9876502004',
    gender: 'Male',
    city: 'Pune',
    state: 'Maharashtra',
    pinCode: '411001',
    registeredAt: '2025-09-14',
  }),
  customer({
    id: 'cus-1005',
    name: 'Priya Nair',
    phone: '9876502005',
    email: 'priya.nair@example.com',
    gender: 'Female',
    city: 'Kochi',
    state: 'Kerala',
    pinCode: '682001',
    registeredAt: '2025-10-09',
    status: 'Inactive',
    notes: 'Moved out of the city. Keep the history.',
  }),
  customer({
    id: 'cus-1006',
    name: 'Suresh Patel',
    phone: '9876502006',
    email: 'suresh.patel@example.com',
    gender: 'Male',
    type: 'Wholesale',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pinCode: '380001',
    registeredAt: '2025-11-27',
  }),
  customer({
    id: 'cus-1007',
    name: 'Kavita Rao',
    phone: '9876502007',
    email: 'kavita.rao@example.com',
    gender: 'Female',
    dateOfBirth: '1995-01-19',
    city: 'Bengaluru',
    state: 'Karnataka',
    pinCode: '560001',
    registeredAt: '2026-03-11',
  }),
  customer({
    id: 'cus-1008',
    name: 'Imran Sheikh',
    phone: '9876502008',
    gender: 'Male',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    pinCode: '226001',
    registeredAt: '2026-06-04',
  }),
  customer({
    id: 'cus-1009',
    name: 'Lakshmi Iyer',
    phone: '9876502009',
    email: 'lakshmi.iyer@example.com',
    gender: 'Female',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pinCode: '600001',
    registeredAt: '2026-08-16',
  }),
  customer({
    id: 'cus-1010',
    name: 'Deepak Joshi',
    phone: '9876502010',
    email: 'deepak.joshi@example.com',
    gender: 'Male',
    city: 'Jaipur',
    state: 'Rajasthan',
    pinCode: '302001',
    registeredAt: '2026-09-22',
    status: 'Inactive',
  }),
  customer({
    id: 'cus-1011',
    name: 'Nisha Gupta',
    phone: '9876502011',
    email: 'nisha.gupta@example.com',
    gender: 'Female',
    city: 'New Delhi',
    state: 'Delhi',
    pinCode: '110016',
    registeredAt: '2026-12-08',
    notes: 'Walk-in customer added this month.',
  }),
  customer({
    id: 'cus-1012',
    name: 'Arun Menon',
    phone: '9876502012',
    email: 'arun.menon@example.com',
    gender: 'Male',
    type: 'Wholesale',
    city: 'Kochi',
    state: 'Kerala',
    pinCode: '682016',
    registeredAt: '2026-12-17',
    notes: 'Recently added wholesale account.',
  }),
];

function customer(input: {
  id: string;
  name: string;
  phone: string;
  city: string;
  state: string;
  pinCode: string;
  registeredAt: string;
  email?: string;
  gender?: CustomerGender;
  dateOfBirth?: string;
  type?: CustomerType;
  status?: CustomerStatus;
  notes?: string;
}): Customer {
  return {
    id: input.id,
    name: input.name,
    phone: input.phone,
    alternatePhone: '',
    email: input.email ?? '',
    dateOfBirth: input.dateOfBirth ?? '',
    gender: input.gender ?? '',
    address: address(input.city, input.state, input.pinCode),
    type: input.type ?? 'Regular',
    notes: input.notes ?? '',
    status: input.status ?? 'Active',
    registeredAt: input.registeredAt,
    updatedAt: input.registeredAt,
  };
}

function address(city: string, state: string, pinCode: string): CustomerAddress {
  return {
    address: `${city} main road`,
    city,
    state,
    pinCode,
    country: 'India',
  };
}
