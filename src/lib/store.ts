import { useCallback, useEffect, useState } from 'react';

export function useLocalStorage<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw) as T;
    } catch { /* fall through to seed */ }
    const v = typeof initial === 'function' ? (initial as () => T)() : initial;
    localStorage.setItem(key, JSON.stringify(v));
    return v;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  const reset = useCallback((factory: () => T) => {
    const v = factory();
    localStorage.setItem(key, JSON.stringify(v));
    setValue(v);
  }, [key]);

  return [value, setValue, reset] as const;
}

export const ALL_STORE_KEYS = [
  'fn_members', 'fn_plans', 'fn_payments', 'fn_attendance', 'fn_trainers',
  'fn_employees', 'fn_payroll', 'fn_expenses', 'fn_campaigns', 'fn_leads',
  'fn_promotions', 'fn_suppliers', 'fn_supply_orders', 'fn_inventory',
  'fn_workout_plans', 'fn_assignments', 'fn_orders', 'fn_coa', 'fn_journal',
  'fn_users_db', 'fn_cart',
];

export const resetAllData = (): void => {
  ALL_STORE_KEYS.forEach((k) => localStorage.removeItem(k));
};
