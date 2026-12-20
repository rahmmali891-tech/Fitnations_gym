export type Role =
  | 'admin'
  | 'manager'
  | 'accountant'
  | 'receptionist'
  | 'trainer'
  | 'other';

export interface User {
  id: string;
  fullName: string;
  username: string;
  password: string;
  role: Role;
  phone?: string;
  active: boolean;
  createdAt: string;
  permissions: string[]; // extra pages granted by admin (mainly for 'other')
}

export type MemberGender = 'lab' | 'dumar';

export interface Member {
  id: string;
  code: string; // FN-0001
  fullName: string;
  gender: MemberGender;
  phone: string;
  email?: string;
  joinDate: string;
  planId: string;
  startDate: string;
  endDate: string;
  active: boolean;
  photoUrl?: string;
}

export interface Plan {
  id: string;
  name: string;
  months: number;
  price: number;
}

export interface Payment {
  id: string;
  date: string;
  memberId?: string;
  memberName?: string;
  description: string;
  amount: number;
  method: 'cash' | 'bank' | 'mobile';
  receivedBy: string;
}

export interface Trainer {
  id: string;
  name: string;
  phone: string;
  specialty: string;
  salary: number;
  hireDate: string;
  active: boolean;
  photoUrl?: string;
}

export interface Attendance {
  id: string;
  memberId: string;
  memberName: string;
  date: string;
  time: string;
  method: 'qr' | 'manual';
}

export interface Employee {
  id: string;
  name: string;
  position: string;
  phone: string;
  salary: number;
  hireDate: string;
  active: boolean;
  leaveUntil?: string; // ISO date if on leave
  rating?: number; // 1..5
  photoUrl?: string;
}

export interface PayrollRun {
  id: string;
  month: string; // YYYY-MM
  employeeName: string;
  amount: number;
  date: string;
  status: 'la bixiyay' | 'sugaya';
}

export interface Expense {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  paidTo: string;
  method: 'cash' | 'bank';
}

export interface Campaign {
  id: string;
  name: string;
  channel: string;
  budget: number;
  spent: number;
  leads: number;
  conversions: number;
  startDate: string;
  endDate: string;
  status: 'firfircoon' | 'dhammaaday' | 'qorsheysan';
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  interest: string;
  source: string;
  date: string;
  status: 'cusub' | 'la xiriiray' | 'xubin noqday' | 'diidmay';
}

export interface Promotion {
  id: string;
  title: string;
  code: string;
  discountPct: number;
  validUntil: string;
  status: 'firfircoon' | 'dhacay';
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  category: string;
  balance: number; // lacagta aan la bixin
}

export interface SupplyOrder {
  id: string;
  date: string;
  supplierId: string;
  supplierName: string;
  itemName: string;
  qty: number;
  unitPrice: number;
  status: 'la dalbay' | 'la helay' | 'la bixiyay';
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  qty: number;
  minQty: number;
  unit: string;
  cost: number;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  type: string;
  level: 'Bilow' | 'Dhexdhexaad' | 'Horudhac';
  durationWeeks: number;
  trainerId: string;
  description: string;
}

export interface AssignedMember {
  id: string;
  memberId: string;
  memberName: string;
  trainerId: string;
  planId: string;
  scheduleDay: string;
  time: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  date: string;
  customerName: string;
  phone: string;
  address: string;
  items: OrderItem[];
  total: number;
  status: 'cusub' | 'wala diyaariyay' | 'gaaray' | 'la bixiyay';
  payment: 'cash' | 'mobile' | 'bank';
}

export interface ChatMsg {
  from: 'user' | 'bot';
  text: string;
  time: string;
}

export interface CoaAccount {
  id: string;
  code: string;
  name: string;
  type: 'Assets' | 'Liabilities' | 'Equity' | 'Revenue' | 'Expenses';
}

export interface JournalEntry {
  id: string;
  date: string;
  description: string;
  lines: { accountId: string; accountName: string; debit: number; credit: number }[];
}
