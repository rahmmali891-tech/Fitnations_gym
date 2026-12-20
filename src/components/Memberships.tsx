import { useState } from 'react';
import { IdCard, AlertTriangle, Search, RefreshCw, CreditCard } from 'lucide-react';
import type { Member, Payment, Plan } from '../lib/types';
import { PageHeader, StatCard, Table, Td, Badge, Modal, EmptyRow } from './ui';
import { fmtMoney, daysUntil, todayISO, addMonths } from '../lib/format';

interface Props {
  members: Member[];
  setMembers: (m: Member[]) => void;
  plans: Plan[];
  payments: Payment[];
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

export default function Memberships({ members, setMembers, plans, payments, notify }: Props) {
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<'soon' | 'expired' | 'history'>('soon');
  const [renew, setRenew] = useState<Member | null>(null);
  const [renewPlanId, setRenewPlanId] = useState('');

  const expiringSoon = members.filter((m) => m.active && daysUntil(m.endDate) <= 7 && daysUntil(m.endDate) >= 0);
  const expired = members.filter((m) => !m.active || daysUntil(m.endDate) < 0);

  const historyList = members
    .flatMap((m) => payments.filter((p) => p.memberId === m.id).map((p) => ({ p, m })))
    .filter(({ m, p }) => (m.fullName + m.code + p.description).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.p.date.localeCompare(a.p.date));

  const doRenew = () => {
    if (!renew) return;
    const plan = plans.find((p) => p.id === renewPlanId);
    if (!plan) { notify('error', 'Dooro qorsho cusub.'); return; }
    const base = renew.endDate > todayISO() ? renew.endDate : todayISO();
    setMembers(members.map((m) => (m.id === renew.id ? { ...m, planId: plan.id, endDate: addMonths(base, plan.months), active: true } : m)));
    setRenew(null);
    notify('success', `Membership-ka ${renew.fullName} la cusboonaysiiyay.`);
  };

  return (
    <div>
      <PageHeader title="Membership Management" subtitle="Qorshayaasha, digniinaha dhacaya & taariikhda lacag-bixinta" />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Xubnaha Guud" value={String(members.length)} icon={<IdCard size={20} />} accent="blue" />
        <StatCard label="Firfircoon" value={String(members.filter((m) => m.active).length)} icon={<IdCard size={20} />} accent="emerald" />
        <StatCard label="Dhacaya 7-maalmood" value={String(expiringSoon.length)} icon={<AlertTriangle size={20} />} accent="amber" sub={expiringSoon.map((m) => m.fullName).slice(0, 3).join(', ')} />
        <StatCard label="Dhacay" value={String(expired.length)} icon={<AlertTriangle size={20} />} accent="red" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {plans.map((p) => {
          const count = members.filter((m) => m.planId === p.id).length;
          return (
            <div key={p.id} className="bg-charcoal-800 border border-charcoal-700 rounded-2xl p-5 hover:border-emerald-500/40 transition-colors">
              <p className="text-xs text-emerald-400 uppercase tracking-wide">{p.months} Bilood</p>
              <h3 className="text-lg font-bold text-white mt-1">{p.name}</h3>
              <p className="text-2xl font-bold text-emerald-400 mt-2">{fmtMoney(p.price)}</p>
              <p className="text-sm text-charcoal-300 mt-2">{count} xubin ayaa isticmaala</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="flex bg-charcoal-800 border border-charcoal-700 rounded-xl overflow-hidden">
          {([['soon', 'Dhacaya (Digniin)'], ['expired', 'Dhacay'], ['history', 'Taariikhda Lacag-bixinta']] as const).map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`px-4 py-2.5 text-sm font-medium transition-colors ${tab === k ? 'bg-emerald-600 text-white' : 'text-charcoal-300 hover:text-white'}`}>{label}</button>
          ))}
        </div>
        {tab === 'history' && (
          <div className="relative flex-1 min-w-56">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Raadi lacag-bixinta..." className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
          </div>
        )}
      </div>

      {tab === 'soon' && (
        <Table head={['Xubin', 'Koodh', 'Qorsho', 'Dhamaadka', 'Hadhyahay', 'Ficil']}>
          {expiringSoon.length === 0 && <EmptyRow span={6} />}
          {expiringSoon.map((m) => {
            const plan = plans.find((p) => p.id === m.planId);
            return (
              <tr key={m.id}>
                <Td className="font-medium">{m.fullName}</Td>
                <Td className="font-mono text-emerald-400">{m.code}</Td>
                <Td>{plan?.name}</Td>
                <Td>{m.endDate}</Td>
                <Td><Badge tone="yellow">{daysUntil(m.endDate)} maalmood</Badge></Td>
                <Td>
                  <button onClick={() => { setRenew(m); setRenewPlanId(m.planId); }} className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"><RefreshCw size={13} /> Cusboonaysi</button>
                </Td>
              </tr>
            );
          })}
        </Table>
      )}

      {tab === 'expired' && (
        <Table head={['Xubin', 'Koodh', 'Taleefan', 'Dhamaadka', 'Xaalad', 'Ficil']}>
          {expired.length === 0 && <EmptyRow span={6} />}
          {expired.map((m) => (
            <tr key={m.id}>
              <Td className="font-medium">{m.fullName}</Td>
              <Td className="font-mono text-emerald-400">{m.code}</Td>
              <Td>{m.phone}</Td>
              <Td>{m.endDate}</Td>
              <Td><Badge tone="red">Dhacay</Badge></Td>
              <Td>
                <button onClick={() => { setRenew(m); setRenewPlanId(m.planId); }} className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"><RefreshCw size={13} /> Cusboonaysi</button>
              </Td>
            </tr>
          ))}
        </Table>
      )}

      {tab === 'history' && (
        <Table head={['Taariikh', 'Xubin', 'Koodh', 'Sharraxaad', 'Qaddar', 'Habka']}>
          {historyList.length === 0 && <EmptyRow span={6} />}
          {historyList.map(({ p, m }) => (
            <tr key={p.id} className="hover:bg-charcoal-800/50">
              <Td>{p.date}</Td>
              <Td className="font-medium">{m.fullName}</Td>
              <Td className="font-mono text-emerald-400">{m.code}</Td>
              <Td>{p.description}</Td>
              <Td className="text-emerald-400 font-semibold">{fmtMoney(p.amount)}</Td>
              <Td><CreditCard size={14} className="inline mr-1 text-charcoal-300" />{p.method.toUpperCase()}</Td>
            </tr>
          ))}
        </Table>
      )}

      {renew && (
        <Modal title={`Cusboonaysiin: ${renew.fullName}`} onClose={() => setRenew(null)}>
          <div className="space-y-4">
            <select value={renewPlanId} onChange={(e) => setRenewPlanId(e.target.value)} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
              {plans.map((p) => <option key={p.id} value={p.id}>{p.name} - {fmtMoney(p.price)}</option>)}
            </select>
            <div className="flex gap-3 pt-2">
              <button onClick={doRenew} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Cusboonaysi</button>
              <button onClick={() => setRenew(null)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
