import type { Role, User } from './types';

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  manager: 'Manager',
  accountant: 'Accountant',
  receptionist: 'Receptionist',
  trainer: 'Trainer',
  other: 'User Kale',
};

export interface NavItem {
  id: string;
  label: string;
  section: string;
  roles: Role[];
}

export const NAV_ITEMS: NavItem[] = [
  // Dashboard
  { id: 'dashboard', label: 'Dashboard-ka Guud', section: 'Guud', roles: ['admin', 'manager'] },
  // Xubnaha
  { id: 'members', label: 'Xubnaha', section: 'Xubnaha', roles: ['admin', 'manager', 'receptionist'] },
  { id: 'memberships', label: 'Membership-ka', section: 'Xubnaha', roles: ['admin', 'manager', 'receptionist'] },
  { id: 'payments', label: 'Lacag-bixinnada', section: 'Xubnaha', roles: ['admin', 'receptionist', 'accountant'] },
  { id: 'qr', label: 'QR Imaanshaha', section: 'Xubnaha', roles: ['admin', 'manager', 'receptionist', 'trainer'] },
  // Maaliyadda
  { id: 'accounting', label: 'Accounting (COA)', section: 'Maaliyadda', roles: ['admin', 'accountant'] },
  { id: 'ledger', label: 'Ledger & Jurnalada', section: 'Maaliyadda', roles: ['admin', 'accountant'] },
  { id: 'finance', label: 'Finance', section: 'Maaliyadda', roles: ['admin', 'accountant'] },
  { id: 'cash', label: 'Cash Management', section: 'Maaliyadda', roles: ['admin', 'accountant'] },
  // Shaqaalaha
  { id: 'hrm', label: 'Maamulka Shaqaalaha', section: 'Shaqaalaha', roles: ['admin', 'manager'] },
  { id: 'payroll', label: 'Mushaharka (Payroll)', section: 'Shaqaalaha', roles: ['admin', 'accountant'] },
  // Ganacsiga
  { id: 'marketing', label: 'Suuqgeynta', section: 'Ganacsiga', roles: ['admin', 'manager'] },
  { id: 'supply', label: 'Maamulka Sahayda', section: 'Ganacsiga', roles: ['admin', 'manager'] },
  { id: 'delivery', label: 'Iibka & Gaarsiinta', section: 'Ganacsiga', roles: ['admin', 'manager', 'receptionist'] },
  // Jimicsi
  { id: 'workout', label: 'Maamulka Jimicsiga', section: 'Jimicsi', roles: ['admin', 'manager', 'trainer'] },
  // Nidaamka
  { id: 'users', label: 'Maamulka Isticmaalayaasha', section: 'Nidaamka', roles: ['admin'] },
  { id: 'settings', label: 'Dejinta System-ka', section: 'Nidaamka', roles: ['admin'] },
];

// "other" users get access only to pages admin grants them.
export const canAccess = (user: User | null, pageId: string): boolean => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'other') return user.permissions.includes(pageId);
  const item = NAV_ITEMS.find((n) => n.id === pageId);
  return item ? item.roles.includes(user.role) : false;
};

export const visibleNav = (user: User | null): NavItem[] =>
  NAV_ITEMS.filter((n) => canAccess(user, n.id));

// demo credentials shown on the login card
export const DEMO_ACCOUNTS: { username: string; password: string; role: Role }[] = [
  { username: 'admin', password: '4774', role: 'admin' },
  { username: 'manager1', password: '123', role: 'manager' },
  { username: 'accountant1', password: '123', role: 'accountant' },
  { username: 'reception1', password: '123', role: 'receptionist' },
  { username: 'trainer1', password: '123', role: 'trainer' },
  { username: 'user1', password: '123', role: 'other' },
];
