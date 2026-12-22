import { CustomerAddress } from './customer-address.model';
import { CustomerGender } from './customer-gender.model';
import { CustomerStatus } from './customer-status.model';
import { CustomerType } from './customer-type.model';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  alternatePhone: string;
  email: string;
  dateOfBirth: string;
  gender: CustomerGender | '';
  address: CustomerAddress;
  type: CustomerType;
  notes: string;
  status: CustomerStatus;
  registeredAt: string;
  updatedAt: string;
}
