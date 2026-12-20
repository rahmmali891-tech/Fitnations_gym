import { useMemo } from 'react';
import { Users, UserCheck, UserX, Dumbbell, CalendarCheck, TrendingUp, TrendingDown, Wallet, CreditCard } from 'lucide-react';
import type { Attendance, Expense, Member, Payment, Plan, Trainer } from '../lib/types';
import { StatCard, PageHeader, Table, Td, Badge } from './ui';
import { fmtMoney } from '../lib/format';
import { GYM_PUSHUP } from '../lib/seed';

interface Props {
  members: Member[];
  plans: Plan[];
  payments: Payment[];
  expenses: Expense[];
  attendance: Attendance[];
  trainers: Trainer[];
}

export default function Dashboard({ members, plans, payments, expenses, attendance, trainers }: Props) {
  const today = new Date().toISOString().slice(0, 10);
  const thisMonth = today.slice(0, 7);

  const activeMembers = members.filter((m) => m.active).length;
  const expired = members.length - activeMembers;
  const todayAttendance = attendance.filter((a) => a.date === today).length;
  const monthRevenue = payments.filter((p) => p.date.startsWith(thisMonth)).reduce((s, p) => s + p.amount, 0);
  const monthExpense = expenses.filter((e) => e.date.startsWith(thisMonth)).reduce((s, e) => s + e.amount, 0);
  const cash = payments.filter((p) => p.method === 'cash').reduce((s, p) => s + p.amount, 0)
    - expenses.filter((e) => e.method === 'cash').reduce((s, e) => s + e.amount, 0);

  // 6-month revenue vs expense chart
  const months = useMemo(() => {
    const out: { label: string; revenue: number; expense: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toISOString().slice(0, 7);
      out.push({
        label: d.toLocaleDateString('so-SO', { month: 'short' }),
        revenue: payments.filter((p) => p.date.startsWith(key)).reduce((s, p) => s + p.amount, 0),
        expense: expenses.filter((e) => e.date.startsWith(key)).reduce((s, e) => s + e.amount, 0),
      });
    }
    return out;
  }, [payments, expenses]);

  const maxVal = Math.max(...months.map((m) => Math.max(m.revenue, m.expense)), 1);
  const recentPayments = [...payments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  return (
    <div>
      <PageHeader title="Dashboard-ka Guud" subtitle="Muuqaal guud ee shaqaynta FitNation Gym" />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Xubnaha Guud" value={String(members.length)} icon={<Users size={20} />} accent="blue" />
        <StatCard label="Xubno Firfircoon" value={String(activeMembers)} icon={<UserCheck size={20} />} accent="emerald" />
        <StatCard label="Membership Dhacay" value={String(expired)} icon={<UserX size={20} />} accent="red" />
        <StatCard label="Tababarayaasha" value={String(trainers.filter((t) => t.active).length)} icon={<Dumbbell size={20} />} accent="amber" />
        <StatCard label="Imaanshaha Maanta" value={String(todayAttendance)} icon={<CalendarCheck size={20} />} accent="emerald" sub={`${attendance.length} Imaanshah ee toddobaadkan`} />
        <StatCard label="Dakhliga Bishii" value={fmtMoney(monthRevenue)} icon={<TrendingUp size={20} />} accent="emerald" />
        <StatCard label="Kharashaadka Bishii" value={fmtMoney(monthExpense)} icon={<TrendingDown size={20} />} accent="red" />
        <StatCard label="Lacagta Cash-ka" value={fmtMoney(cash)} icon={<Wallet size={20} />} accent="amber" />
      </div>

      <div className="relative mt-6 rounded-2xl overflow-hidden h-40 sm:h-48">
        <img src={GYM_PUSHUP} alt="Jimicsi FitNation" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
        <div className="relative z-10 h-full flex flex-col justify-center px-6 sm:px-10">
          <h3 className="text-xl sm:text-2xl font-black text-white max-w-md">Xooji Caafimaadkaaga Maanta</h3>
          <p className="text-charcoal-200 text-sm mt-1 max-w-md">Ku soo biir jimicsiga maanta — tababarayaashayaga waa diyaar inay kaa caawiyaan.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
        <div className="lg:col-span-2 bg-charcoal-800 border border-charcoal-700 rounded-xl p-5">
          <h3 className="font-semibold text-white mb-6">Dakhliga & Kharashaadka (6 Bilood)</h3>
          <div className="flex items-end justify-between gap-3 h-48">
            {months.map((m) => (
              <div key={m.label} className="flex-1 flex flex-col items-center gap-1 group">
                <div className="w-full flex items-end justify-center gap-1 h-40">
                  <div
                    className="w-1/3 bg-emerald-500 rounded-t transition-all group-hover:bg-emerald-400 relative"
                    style={{ height: `${(m.revenue / maxVal) * 100}%` }}
                    title={`Dakhli: ${fmtMoney(m.revenue)}`}
                  />
                  <div
                    className="w-1/3 bg-red-500/80 rounded-t transition-all group-hover:bg-red-400 relative"
                    style={{ height: `${(m.expense / maxVal) * 100}%` }}
                    title={`Kharashaad: ${fmtMoney(m.expense)}`}
                  />
                </div>
                <span className="text-xs text-charcoal-300">{m.label}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-4 mt-4 text-xs text-charcoal-300">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Dakhliga</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-500/80 inline-block" /> Kharashaadka</span>
          </div>
        </div>

        <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-5">
          <h3 className="font-semibold text-white mb-4">Qorshayaasha Membership-ka</h3>
          <div className="space-y-4">
            {plans.map((p) => {
              const count = members.filter((m) => m.planId === p.id).length;
              const pct = members.length ? (count / members.length) * 100 : 0;
              return (
                <div key={p.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-charcoal-100">{p.name}</span>
                    <span className="text-charcoal-300">{count} xubin</span>
                  </div>
                  <div className="h-2 bg-charcoal-700 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard size={18} className="text-emerald-400" />
          <h3 className="font-semibold text-white">Lacagihii Ugu Dambeeyay</h3>
        </div>
        <Table head={['Taariikh', 'Xubin', 'Sharraxaad', 'Qaddar', 'Habka']}>
          {recentPayments.map((p) => (
            <tr key={p.id} className="hover:bg-charcoal-800/50">
              <Td>{p.date}</Td>
              <Td className="font-medium">{p.memberName}</Td>
              <Td>{p.description}</Td>
              <Td className="text-emerald-400 font-semibold">{fmtMoney(p.amount)}</Td>
              <Td><Badge tone={p.method === 'cash' ? 'yellow' : p.method === 'mobile' ? 'blue' : 'green'}>{p.method.toUpperCase()}</Badge></Td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}
