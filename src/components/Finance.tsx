import { useState } from 'react';
import { TrendingUp, TrendingDown, Wallet, PieChart, Plus, Receipt } from 'lucide-react';
import type { Expense, Payment } from '../lib/types';
import { PageHeader, StatCard, Table, Td, Badge, Modal, EmptyRow } from './ui';
import { fmtMoney, todayISO, uid } from '../lib/format';

interface Props {
  payments: Payment[];
  expenses: Expense[];
  setExpenses: (e: Expense[]) => void;
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

const expenseCats = ['Koronto', 'Biyo', 'Kiro', 'Mushahar', 'Qalab cusub', 'Nafaqo & Shaah', 'Suuqgeynta', 'Dayactir', 'Kale'];

export default function Finance({ payments, expenses, setExpenses, notify }: Props) {
  const thisMonth = todayISO().slice(0, 7);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ date: todayISO(), category: expenseCats[0], description: '', amount: '', paidTo: '', method: 'cash' as Expense['method'] });

  const monthRevenue = payments.filter((p) => p.date.startsWith(thisMonth)).reduce((s, p) => s + p.amount, 0);
  const monthExpense = expenses.filter((e) => e.date.startsWith(thisMonth)).reduce((s, e) => s + e.amount, 0);
  const profit = monthRevenue - monthExpense;

  const catTotals = expenseCats
    .map((c) => ({ cat: c, total: expenses.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0) }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);
  const maxCat = Math.max(...catTotals.map((c) => c.total), 1);

  // monthly report (last 12 months)
  const monthly = Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (11 - i));
    const key = d.toISOString().slice(0, 7);
    return {
      key,
      rev: payments.filter((p) => p.date.startsWith(key)).reduce((s, p) => s + p.amount, 0),
      exp: expenses.filter((e) => e.date.startsWith(key)).reduce((s, e) => s + e.amount, 0),
    };
  }).reverse();

  const saveExpense = () => {
    const amt = parseFloat(form.amount);
    if (!form.description.trim() || isNaN(amt) || amt <= 0) {
      notify('error', 'Fadlan geli sharraxaad iyo qaddar sax ah (> 0).');
      return;
    }
    setExpenses([{
      id: uid('exp-'), date: form.date, category: form.category, description: form.description.trim(),
      amount: amt, paidTo: form.paidTo.trim() || '-', method: form.method,
    }, ...expenses]);
    setShowAdd(false);
    setForm({ date: todayISO(), category: expenseCats[0], description: '', amount: '', paidTo: '', method: 'cash' });
    notify('success', 'Kharashaadka si guul leh loo kaydiyay.');
  };

  return (
    <div>
      <PageHeader
        title="Finance - Maamulka Maaliyadda"
        subtitle="Dakhliga, kharashaadka, miisaaniyadda & faa'iidada"
        action={<button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Plus size={18} /> Kharashaad Cusub</button>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Dakhliga Bishan" value={fmtMoney(monthRevenue)} icon={<TrendingUp size={20} />} accent="emerald" />
        <StatCard label="Kharashaadka Bishan" value={fmtMoney(monthExpense)} icon={<TrendingDown size={20} />} accent="red" />
        <StatCard label={profit >= 0 ? "Faa'iida Bishan" : 'Khasaaro Bishan'} value={fmtMoney(Math.abs(profit))} icon={<Wallet size={20} />} accent={profit >= 0 ? 'emerald' : 'red'} />
        <StatCard label="Dakhliga Guud (Payments)" value={fmtMoney(payments.reduce((s, p) => s + p.amount, 0))} icon={<PieChart size={20} />} accent="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-5">
          <h3 className="font-semibold text-white mb-4">Qaybaha Kharashaadka</h3>
          <div className="space-y-3">
            {catTotals.map((c) => (
              <div key={c.cat}>
                <div className="flex justify-between text-sm mb-1"><span className="text-charcoal-100">{c.cat}</span><span className="text-charcoal-300">{fmtMoney(c.total)}</span></div>
                <div className="h-2 bg-charcoal-700 rounded-full overflow-hidden"><div className="h-full bg-red-500/80 rounded-full" style={{ width: `${(c.total / maxCat) * 100}%` }} /></div>
              </div>
            ))}
            {catTotals.length === 0 && <p className="text-charcoal-400 text-sm">Kharashaad lama helin.</p>}
          </div>
        </div>

        <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-5">
          <h3 className="font-semibold text-white mb-4">Warbixinta Faa'iidada (Bil kasta - 12 bil)</h3>
          <div className="overflow-y-auto max-h-64">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-charcoal-400 uppercase"><th className="pb-2">Bisha</th><th className="pb-2 text-right">Dakhli</th><th className="pb-2 text-right">Kharashaad</th><th className="pb-2 text-right">Faa'iido</th></tr></thead>
              <tbody>
                {monthly.map((m) => (
                  <tr key={m.key} className="border-t border-charcoal-700">
                    <td className="py-2 text-charcoal-100">{m.key}</td>
                    <td className="py-2 text-right text-emerald-400">{fmtMoney(m.rev)}</td>
                    <td className="py-2 text-right text-red-400">{fmtMoney(m.exp)}</td>
                    <td className={`py-2 text-right font-medium ${m.rev - m.exp >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{fmtMoney(m.rev - m.exp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <Receipt size={18} className="text-emerald-400" />
        <h3 className="font-semibold text-white">Dhaqdhaqaaqa Kharashaadka (Ugu dambeeyay)</h3>
      </div>
      <Table head={['Taariikh', 'Qaybta', 'Sharraxaad', 'Lacagta', 'Habka']}>
        {expenses.length === 0 && <EmptyRow span={5} />}
        {expenses.slice(0, 15).map((e) => (
          <tr key={e.id} className="hover:bg-charcoal-800/50">
            <Td>{e.date}</Td>
            <Td><Badge tone="red">{e.category}</Badge></Td>
            <Td>{e.description}</Td>
            <Td className="text-red-400 font-semibold">{fmtMoney(e.amount)}</Td>
            <Td>{e.method.toUpperCase()}</Td>
          </tr>
        ))}
      </Table>

      {showAdd && (
        <Modal title="Kharashaad Cusub" onClose={() => setShowAdd(false)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Taariikh</label><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Qaddar ($) *</label><input type="number" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="100" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Qaybta</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  {expenseCats.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Habka Bixinta</label>
                <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as Expense['method'] })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  <option value="cash">Cash</option><option value="bank">Bank</option>
                </select>
              </div>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Sharraxaad *</label><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="Tus: Bixinta koronto bishan" /></div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">La bixiyay</label><input value={form.paidTo} onChange={(e) => setForm({ ...form, paidTo: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="Tus: BECO" /></div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveExpense} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Kaydi</button>
              <button onClick={() => setShowAdd(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
