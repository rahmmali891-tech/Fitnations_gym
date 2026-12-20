import { useState } from 'react';
import { Plus, Search, Pencil, RefreshCw, QrCode, IdCard } from 'lucide-react';
import type { Member, Plan, User } from '../lib/types';
import { PageHeader, Table, Td, Badge, Modal, EmptyRow } from './ui';
import { fmtMoney, todayISO, addMonths, daysUntil, uid } from '../lib/format';

interface Props {
  members: Member[];
  setMembers: (m: Member[]) => void;
  plans: Plan[];
  currentUser: User;
  onQr: (m: Member) => void;
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

export default function Members({ members, setMembers, plans, onQr, notify }: Props) {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'expired'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [edit, setEdit] = useState<Member | null>(null);
  const [renew, setRenew] = useState<Member | null>(null);
  const [form, setForm] = useState({ fullName: '', phone: '', gender: 'lab' as Member['gender'], planId: plans[0]?.id ?? '' });
  const [renewPlanId, setRenewPlanId] = useState('');

  const filtered = members.filter((m) => {
    const matchQ = (m.fullName + ' ' + m.code + ' ' + m.phone).toLowerCase().includes(q.toLowerCase());
    const matchF = filter === 'all' || (filter === 'active' ? m.active : !m.active);
    return matchQ && matchF;
  });

  const saveNew = () => {
    if (!form.fullName.trim() || form.fullName.trim().length < 3) {
      notify('error', 'Fadhan geli magac buuxa (u yaraan 3 xaraf).');
      return;
    }
    if (!/^0\d{2}-\d{6}$/.test(form.phone.trim())) {
      notify('error', 'Nambarka taleefanka waa inuu noqdaa: 061-XXXXXX');
      return;
    }
    const plan = plans.find((p) => p.id === form.planId);
    if (!plan) {
      notify('error', 'Fadlan dooro qorsho membership.');
      return;
    }
    const nextNum = members.length + 1;
    const member: Member = {
      id: uid('m-'),
      code: `FN-${String(nextNum).padStart(4, '0')}`,
      fullName: form.fullName.trim(),
      gender: form.gender,
      phone: form.phone.trim(),
      joinDate: todayISO(),
      planId: plan.id,
      startDate: todayISO(),
      endDate: addMonths(todayISO(), plan.months),
      active: true,
    };
    setMembers([member, ...members]);
    setShowAdd(false);
    setForm({ fullName: '', phone: '', gender: 'lab', planId: plans[0]?.id ?? '' });
    notify('success', `Xubinta ${member.fullName} si guul leh loo diiwaan geliyay!`);
  };

  const saveEdit = () => {
    if (!edit) return;
    if (!edit.fullName.trim() || !/^0\d{2}-\d{6}$/.test(edit.phone.trim())) {
      notify('error', 'Magac ama taleefan qaldan. Fadlan sax.');
      return;
    }
    setMembers(members.map((m) => (m.id === edit.id ? edit : m)));
    setEdit(null);
    notify('success', 'Xogta xubinta la cusboonaysiiyay.');
  };

  const doRenew = () => {
    if (!renew) return;
    const plan = plans.find((p) => p.id === renewPlanId);
    if (!plan) {
      notify('error', 'Fadlan dooro qorsho cusub.');
      return;
    }
    const base = renew.endDate > todayISO() ? renew.endDate : todayISO();
    setMembers(
      members.map((m) =>
        m.id === renew.id
          ? { ...m, planId: plan.id, endDate: addMonths(base, plan.months), active: true }
          : m,
      ),
    );
    setRenew(null);
    notify('success', `Membership-ka ${renew.fullName} la cusboonaysiiyay (${plan.name}).`);
  };

  return (
    <div>
      <PageHeader
        title="Maamulka Xubnaha"
        subtitle={`${members.length} xubin oo diiwaan gashan`}
        action={
          <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors">
            <Plus size={18} /> Xubin Cusub
          </button>
        }
      />

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-56">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Raadi magac, koodh ama taleefan..."
            className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-charcoal-400 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="flex bg-charcoal-800 border border-charcoal-700 rounded-xl overflow-hidden">
          {([['all', 'Dhammaan'], ['active', 'Firfircoon'], ['expired', 'Dhacay']] as const).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors ${filter === k ? 'bg-emerald-600 text-white' : 'text-charcoal-300 hover:text-white'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <Table head={['Koodh', 'Magac', 'Jinsi', 'Taleefan', 'Qorsho', 'Wadada Xidhiidhka', 'Xaalad', 'Ficilo']}>
        {filtered.length === 0 && <EmptyRow span={8} />}
        {filtered.map((m) => {
          const plan = plans.find((p) => p.id === m.planId);
          const dLeft = daysUntil(m.endDate);
          return (
            <tr key={m.id} className="hover:bg-charcoal-800/50">
              <Td><span className="flex items-center gap-1.5 font-mono text-emerald-400"><IdCard size={14} /> {m.code}</span></Td>
              <Td className="font-medium">{m.fullName}</Td>
              <Td>{m.gender === 'lab' ? 'Lab' : 'Dumar'}</Td>
              <Td>{m.phone}</Td>
              <Td>{plan?.name ?? '-'}</Td>
              <Td>{m.endDate} {dLeft > 0 ? <span className="text-charcoal-400">({dLeft} maalmood)</span> : <span className="text-red-400">(dhacay)</span>}</Td>
              <Td>
                <Badge tone={m.active ? (dLeft <= 7 ? 'yellow' : 'green') : 'red'}>
                  {m.active ? (dLeft <= 7 ? 'Dhacaysa' : 'Firfircoon') : 'Dhacay'}
                </Badge>
              </Td>
              <Td>
                <div className="flex gap-1.5">
                  <button title="QR Code" onClick={() => onQr(m)} className="p-2 rounded-lg bg-charcoal-700 hover:bg-emerald-600 text-white transition-colors"><QrCode size={14} /></button>
                  <button title="Cusboonaysi membership" onClick={() => { setRenew(m); setRenewPlanId(m.planId); }} className="p-2 rounded-lg bg-charcoal-700 hover:bg-blue-600 text-white transition-colors"><RefreshCw size={14} /></button>
                  <button title="Wax ka beddel" onClick={() => setEdit(m)} className="p-2 rounded-lg bg-charcoal-700 hover:bg-amber-600 text-white transition-colors"><Pencil size={14} /></button>
                </div>
              </Td>
            </tr>
          );
        })}
      </Table>

      {showAdd && (
        <Modal title="Diiwaangelinta Xubin Cusub" onClose={() => setShowAdd(false)}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-charcoal-300 mb-1.5">Magaca Buuxa *</label>
              <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500" placeholder="Tusaale: Cabdiraxmaan Yuusuf" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-charcoal-300 mb-1.5">Jinsi *</label>
                <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as Member['gender'] })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500">
                  <option value="lab">Lab</option>
                  <option value="dumar">Dumar</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-charcoal-300 mb-1.5">Taleefan (061-XXXXXX) *</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500" placeholder="061-123456" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-charcoal-300 mb-1.5">Qorshaha Membership *</label>
              <select value={form.planId} onChange={(e) => setForm({ ...form, planId: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500">
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} - {fmtMoney(p.price)}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveNew} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium transition-colors">Diiwaan geli</button>
              <button onClick={() => setShowAdd(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium transition-colors">Jooji</button>
            </div>
          </div>
        </Modal>
      )}

      {edit && (
        <Modal title={`Wax ka beddel: ${edit.fullName}`} onClose={() => setEdit(null)}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-charcoal-300 mb-1.5">Magaca</label>
              <input value={edit.fullName} onChange={(e) => setEdit({ ...edit, fullName: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-charcoal-300 mb-1.5">Taleefan</label>
                <input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-sm text-charcoal-300 mb-1.5">Email</label>
                <input value={edit.email ?? ''} onChange={(e) => setEdit({ ...edit, email: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-charcoal-300 mb-1.5">Xaaladda</label>
              <select value={edit.active ? '1' : '0'} onChange={(e) => setEdit({ ...edit, active: e.target.value === '1' })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500">
                <option value="1">Firfircoon</option>
                <option value="0">La joojiyay</option>
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveEdit} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium transition-colors">Kaydi</button>
              <button onClick={() => setEdit(null)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium transition-colors">Jooji</button>
            </div>
          </div>
        </Modal>
      )}

      {renew && (
        <Modal title={`Cusboonaysiin: ${renew.fullName}`} onClose={() => setRenew(null)}>
          <div className="space-y-4">
            <p className="text-sm text-charcoal-300">Hadda: <span className="text-white font-medium">{renew.endDate}</span>. Dooro qorshaha cusub:</p>
            <select value={renewPlanId} onChange={(e) => setRenewPlanId(e.target.value)} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500">
              {plans.map((p) => (
                <option key={p.id} value={p.id}>{p.name} - {fmtMoney(p.price)}</option>
              ))}
            </select>
            <div className="flex gap-3 pt-2">
              <button onClick={doRenew} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-xl font-medium transition-colors">Cusboonaysi</button>
              <button onClick={() => setRenew(null)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium transition-colors">Jooji</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
