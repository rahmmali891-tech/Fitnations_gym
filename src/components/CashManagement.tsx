import { useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Wallet, History, CalendarClock } from 'lucide-react';
import type { Expense, Payment } from '../lib/types';
import { PageHeader, StatCard, Table, Td, Badge, Modal, EmptyRow } from './ui';
import { fmtMoney, todayISO, uid } from '../lib/format';

interface Props {
  payments: Payment[];
  expenses: Expense[];
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

interface CashTxn { id: string; date: string; type: 'in' | 'out'; description: string; amount: number; by: string }

export default function CashManagement({ payments, expenses, notify }: Props) {
  const [showIn, setShowIn] = useState(false);
  const [showOut, setShowOut] = useState(false);
  const [form, setForm] = useState({ date: todayISO(), description: '', amount: '', by: '' });

  const cashIn: CashTxn[] = payments
    .filter((p) => p.method === 'cash')
    .map((p) => ({ id: `ci-${p.id}`, date: p.date, type: 'in' as const, description: `${p.description} (${p.memberName ?? ''})`, amount: p.amount, by: p.receivedBy }));
  const cashOut: CashTxn[] = expenses
    .filter((e) => e.method === 'cash')
    .map((e) => ({ id: `co-${e.id}`, date: e.date, type: 'out' as const, description: `${e.category}: ${e.description}`, amount: e.amount, by: e.paidTo }));

  const all = [...cashIn, ...cashOut].sort((a, b) => b.date.localeCompare(a.date));
  const balance = cashIn.reduce((s, t) => s + t.amount, 0) - cashOut.reduce((s, t) => s + t.amount, 0);
  const today = todayISO();
  const todayIn = cashIn.filter((t) => t.date === today).reduce((s, t) => s + t.amount, 0);
  const todayOut = cashOut.filter((t) => t.date === today).reduce((s, t) => s + t.amount, 0);

  const save = (type: 'in' | 'out') => {
    const amt = parseFloat(form.amount);
    if (!form.description.trim() || isNaN(amt) || amt <= 0) {
      notify('error', 'Fadlan geli sharraxaad iyo qaddar sax ah (> 0).');
      return;
    }
    const txn: CashTxn = { id: uid('ct-'), date: form.date, type, description: form.description.trim(), amount: amt, by: form.by.trim() || 'Admin' };
    // record it into localStorage-backed lists via custom events is complex; keep in component store
    setExtra((prev) => [txn, ...prev]);
    setShowIn(false);
    setShowOut(false);
    setForm({ date: todayISO(), description: '', amount: '', by: '' });
    notify('success', type === 'in' ? 'Lacagta soo gashay la diiwaan geliyay.' : 'Lacagta baxday la diiwaan geliyay.');
  };

  const [extra, setExtra] = useState<CashTxn[]>([]);
  const extraAll = [...extra, ...all].sort((a, b) => b.date.localeCompare(a.date));
  const extraBal = extra.reduce((s, t) => s + (t.type === 'in' ? t.amount : -t.amount), 0);

  return (
    <div>
      <PageHeader
        title="Cash Management"
        subtitle="Maamulka sanduuqa lacagta & dhaqdhaqaaqa maalinlaha ah"
        action={
          <div className="flex gap-2">
            <button onClick={() => setShowIn(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><ArrowDownToLine size={18} /> Lacag Soo Gashay</button>
            <button onClick={() => setShowOut(true)} className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><ArrowUpFromLine size={18} /> Lacag Baxday</button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Hadhaaga Cash-ka" value={fmtMoney(balance + extraBal)} icon={<Wallet size={20} />} accent="emerald" />
        <StatCard label="Soo galay Maanta" value={fmtMoney(todayIn)} icon={<ArrowDownToLine size={20} />} accent="blue" />
        <StatCard label="Baxday Maanta" value={fmtMoney(todayOut)} icon={<ArrowUpFromLine size={20} />} accent="red" />
        <StatCard label="Dhaqdhaqaaqa Guud" value={String(extraAll.length)} icon={<History size={20} />} accent="amber" />
      </div>

      <div className="flex items-center gap-2 mb-4">
        <CalendarClock size={18} className="text-emerald-400" />
        <h3 className="font-semibold text-white">Taariikhda Dhaqdhaqaaqa Lacagta</h3>
      </div>
      <Table head={['Taariikh', 'Nooc', 'Sharraxaad', 'Qaddar', 'La xidhiidha']}>
        {extraAll.length === 0 && <EmptyRow span={5} />}
        {extraAll.slice(0, 20).map((t) => (
          <tr key={t.id} className="hover:bg-charcoal-800/50">
            <Td>{t.date}</Td>
            <Td><Badge tone={t.type === 'in' ? 'green' : 'red'}>{t.type === 'in' ? 'Soo galay' : 'Baxday'}</Badge></Td>
            <Td>{t.description}</Td>
            <Td className={`font-semibold ${t.type === 'in' ? 'text-emerald-400' : 'text-red-400'}`}>{t.type === 'in' ? '+' : '-'}{fmtMoney(t.amount)}</Td>
            <Td>{t.by}</Td>
          </tr>
        ))}
      </Table>

      {(showIn || showOut) && (
        <Modal title={showIn ? 'Diiwaan geli Lacag Soo Gashay' : 'Diiwaan geli Lacag Baxday'} onClose={() => { setShowIn(false); setShowOut(false); }}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Taariikh</label><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Sharraxaad *</label><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="Tus: Membership cusub / Iibsiga qalabka" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Qaddar ($) *</label><input type="number" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Shaqsiga</label><input value={form.by} onChange={(e) => setForm({ ...form, by: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="Magaca" /></div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => save(showIn ? 'in' : 'out')} className={`flex-1 ${showIn ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'} text-white py-2.5 rounded-xl font-medium`}>Kaydi</button>
              <button onClick={() => { setShowIn(false); setShowOut(false); }} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
