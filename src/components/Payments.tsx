import { useState } from 'react';
import { CreditCard, Plus, Search } from 'lucide-react';
import type { Member, Payment, Plan } from '../lib/types';
import { PageHeader, StatCard, Table, Td, Badge, Modal, EmptyRow } from './ui';
import { fmtMoney, todayISO, addMonths, uid } from '../lib/format';

interface Props {
  payments: Payment[];
  setPayments: (p: Payment[]) => void;
  members: Member[];
  setMembers: (m: Member[]) => void;
  plans: Plan[];
  currentUser: { fullName: string };
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

export default function Payments({ payments, setPayments, members, setMembers, plans, currentUser, notify }: Props) {
  const [q, setQ] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ memberId: members[0]?.id ?? '', planId: plans[0]?.id ?? '', method: 'cash' as Payment['method'] });

  const filtered = payments.filter((p) => ((p.memberName ?? '') + p.description).toLowerCase().includes(q.toLowerCase()));
  const total = payments.reduce((s, p) => s + p.amount, 0);
  const monthTotal = payments.filter((p) => p.date.startsWith(todayISO().slice(0, 7))).reduce((s, p) => s + p.amount, 0);

  const selectedMember = members.find((m) => m.id === form.memberId);
  const selectedPlan = plans.find((p) => p.id === form.planId);

  const save = () => {
    if (!selectedMember || !selectedPlan) { notify('error', 'Dooro xubin & qorsho.'); return; }
    const payment: Payment = {
      id: uid('pay-'),
      date: todayISO(),
      memberId: selectedMember.id,
      memberName: selectedMember.fullName,
      description: `Bixinta ${selectedPlan.name}`,
      amount: selectedPlan.price,
      method: form.method,
      receivedBy: currentUser.fullName,
    };
    setPayments([payment, ...payments]);
    const base = selectedMember.endDate > todayISO() ? selectedMember.endDate : todayISO();
    setMembers(members.map((m) => (m.id === selectedMember.id ? { ...m, planId: selectedPlan.id, endDate: addMonths(base, selectedPlan.months), active: true } : m)));
    setShowAdd(false);
    notify('success', `Lacag-bixinta ${selectedMember.fullName} la diiwaan geliyay (${fmtMoney(selectedPlan.price)}).`);
  };

  return (
    <div>
      <PageHeader
        title="Lacag-bixinnada Xubnaha"
        subtitle="Diiwaan geli & raadi taariikhda lacag-bixinnada"
        action={<button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Plus size={18} /> Diiwaan geli lacag-bixi</button>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Wadarta Lacag-bixinnada" value={fmtMoney(total)} icon={<CreditCard size={20} />} accent="emerald" />
        <StatCard label="Bishan" value={fmtMoney(monthTotal)} icon={<CreditCard size={20} />} accent="blue" />
        <StatCard label="Tiro Record-ka" value={String(payments.length)} icon={<CreditCard size={20} />} accent="amber" />
      </div>

      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Raadi xubin ama sharraxaad..." className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
      </div>

      <Table head={['Taariikh', 'Xubin', 'Sharraxaad', 'Qaddar', 'Habka', 'Qaatay']}>
        {filtered.length === 0 && <EmptyRow span={6} />}
        {filtered.slice(0, 30).map((p) => (
          <tr key={p.id} className="hover:bg-charcoal-800/50">
            <Td>{p.date}</Td>
            <Td className="font-medium">{p.memberName}</Td>
            <Td>{p.description}</Td>
            <Td className="text-emerald-400 font-semibold">{fmtMoney(p.amount)}</Td>
            <Td><Badge tone={p.method === 'cash' ? 'yellow' : p.method === 'mobile' ? 'blue' : 'green'}>{p.method.toUpperCase()}</Badge></Td>
            <Td>{p.receivedBy}</Td>
          </tr>
        ))}
      </Table>

      {showAdd && (
        <Modal title="Diiwaan geli Lacag-bixi" onClose={() => setShowAdd(false)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Xubin *</label>
              <select value={form.memberId} onChange={(e) => setForm({ ...form, memberId: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                {members.map((m) => <option key={m.id} value={m.id}>{m.fullName} ({m.code})</option>)}
              </select>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Qorshaha *</label>
              <select value={form.planId} onChange={(e) => setForm({ ...form, planId: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                {plans.map((p) => <option key={p.id} value={p.id}>{p.name} - {fmtMoney(p.price)}</option>)}
              </select>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Habka</label>
              <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as Payment['method'] })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                <option value="cash">Cash</option><option value="mobile">Mobile</option><option value="bank">Bank</option>
              </select>
            </div>
            <p className="text-sm text-charcoal-300">Membership-ka si toos ah loo cusboonaysiin doonaa marka la bixiyo.</p>
            <div className="flex gap-3 pt-2">
              <button onClick={save} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Kaydi</button>
              <button onClick={() => setShowAdd(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
