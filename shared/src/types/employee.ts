export type EmployeeStatus = 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE';

export interface Employee {
  employeeId: string;
  tenantId: string;
  code: string;
  name: string;
  nameEn?: string;
  phone: string;
  email?: string;
  position: string;
  department: string;
  salary: number;
  startDate: string;
  endDate?: string;
  status: EmployeeStatus;
  address?: string;
  note?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}
