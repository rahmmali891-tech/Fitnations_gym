import { useEffect, useState } from 'react';
import type { Role, User } from './types';
import { uid } from './format';

const SESSION_KEY = 'fn_session_user';
const USERS_KEY = 'fn_users_db';

export const DEFAULT_USERS: User[] = [
  { id: 'u-admin', fullName: 'Cabdiraxmaan Yuusuf', username: 'admin', password: '4774', role: 'admin', phone: '061-112233', active: true, createdAt: '2025-01-05', permissions: [] },
  { id: 'u-manager', fullName: 'Faadumo Cali', username: 'manager1', password: '123', role: 'manager', phone: '061-223344', active: true, createdAt: '2025-01-10', permissions: [] },
  { id: 'u-acc', fullName: 'Xasan Ibraahim', username: 'accountant1', password: '123', role: 'accountant', phone: '061-334455', active: true, createdAt: '2025-02-01', permissions: [] },
  { id: 'u-rec', fullName: 'Halima Maxamed', username: 'reception1', password: '123', role: 'receptionist', phone: '061-445566', active: true, createdAt: '2025-02-14', permissions: [] },
  { id: 'u-trainer', fullName: 'Maxamed Aadan', username: 'trainer1', password: '123', role: 'trainer', phone: '061-556677', active: true, createdAt: '2025-03-01', permissions: [] },
  { id: 'u-other', fullName: 'Layla Axmed', username: 'user1', password: '123', role: 'other', phone: '061-667788', active: true, createdAt: '2025-03-20', permissions: ['delivery'] },
];

export const getUsers = (): User[] => {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) return JSON.parse(raw) as User[];
  } catch { /* corrupted store -> reseed */ }
  localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
  return DEFAULT_USERS;
};

export const saveUsers = (users: User[]): void => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const getSession = (): User | null => {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const u = JSON.parse(raw) as User;
    const users = getUsers();
    const fresh = users.find((x) => x.id === u.id && x.active);
    return fresh ?? null;
  } catch {
    return null;
  }
};

export const login = (username: string, password: string): { user?: User; error?: string } => {
  const users = getUsers();
  const u = users.find((x) => x.username.toLowerCase() === username.trim().toLowerCase());
  if (!u) return { error: 'Isticmaale lama helin.' };
  if (!u.active) return { error: 'Akoonnkaaga waa la xiray. La xidiiq Admin-ka.' };
  if (u.password !== password) return { error: 'Password qaldan. Isku day mar labaad.' };
  localStorage.setItem(SESSION_KEY, JSON.stringify(u));
  return { user: u };
};

export const logout = (): void => {
  localStorage.removeItem(SESSION_KEY);
};

export const createUser = (data: { fullName: string; username: string; role: Role; phone?: string }): { user?: User; error?: string } => {
  const users = getUsers();
  if (users.some((u) => u.username.toLowerCase() === data.username.trim().toLowerCase())) {
    return { error: 'Username-kan horey wuu jiray. Dooro mid kale.' };
  }
  const user: User = {
    id: uid('u-'),
    fullName: data.fullName.trim(),
    username: data.username.trim(),
    password: data.role === 'other' ? '123' : '4774',
    role: data.role,
    phone: data.phone,
    active: true,
    createdAt: new Date().toISOString().slice(0, 10),
    permissions: [],
  };
  saveUsers([...users, user]);
  return { user };
};

export const useSession = () => {
  const [user, setUser] = useState<User | null>(() => getSession());
  useEffect(() => {
    const onStorage = () => setUser(getSession());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  return user;
};
