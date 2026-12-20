import { useState } from 'react';
import { Users, CalendarCheck, BanknoteIcon, Star, Plane, UserPlus, Pencil, UserX, UserCheck } from 'lucide-react';
import type { Employee, PayrollRun, User } from '../lib/types';
import { PageHeader, StatCard, Table, Td, Badge, Modal, EmptyRow } from './ui';
import { fmtMoney, todayISO, uid } from '../lib/format';

interface Props {
  employees: Employee[];
  setEmployees: (e: Employee[]) => void;
  payroll: PayrollRun[];
  setPayroll: (p: PayrollRun[]) => void;
  trainers: import('../lib/types').Trainer[];
  currentUser: User;
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

const positions = ['Receptionist', 'Accountant', 'Naxsoos (Cleaner)', 'Security', 'Maamulka Xubnaha', 'Trainer', 'Kale'];

export default function Hrm({ employees, setEmployees, payroll, setPayroll, trainers, notify }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [edit, setEdit] = useState<Employee | null>(null);
  const [payMonth, setPayMonth] = useState(todayISO().slice(0, 7));
  const [form, setForm] = useState({ name: '', position: positions[0], phone: '', salary: '' });

  const activeStaff = employees.filter((e) => e.active);
  const onLeave = employees.filter((e) => e.active && e.leaveUntil && e.leaveUntil >= todayISO());
  const totalSalaries = activeStaff.reduce((s, e) => s + e.salary, 0);

  const saveNew = () => {
    if (!form.name.trim() || form.name.trim().length < 3) { notify('error', 'Geli magac buuxa.'); return; }
    const sal = parseFloat(form.salary);
    if (isNaN(sal) || sal <= 0) { notify('error', 'Mushaharka waa inuu ka weyn yahay 0.'); return; }
    setEmployees([...employees, {
      id: uid('e-'), name: form.name.trim(), position: form.position, phone: form.phone.trim() || '-',
      salary: sal, hireDate: todayISO(), active: true,
    }]);
    setShowAdd(false);
    setForm({ name: '', position: positions[0], phone: '', salary: '' });
    notify('success', 'Shaqaale cusub la diiwaan geliyay.');
  };

  const saveEdit = () => {
    if (!edit) return;
    setEmployees(employees.map((e) => (e.id === edit.id ? edit : e)));
    setEdit(null);
    notify('success', 'Xogta shaqaalaha la cusboonaysiiyay.');
  };

  const toggleLeave = (emp: Employee) => {
    if (emp.leaveUntil && emp.leaveUntil >= todayISO()) {
      setEmployees(employees.map((e) => (e.id === emp.id ? { ...e, leaveUntil: undefined } : e)));
      notify('info', `${emp.name} wuu ka soo laabtay fasaxa.`);
    } else {
      const until = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      setEmployees(employees.map((e) => (e.id === emp.id ? { ...e, leaveUntil: until } : e)));
      notify('info', `${emp.name} la simay fasax 7 maalmood.`);
    }
  };

  const rateEmployee = (emp: Employee, rating: number) => {
    setEmployees(employees.map((e) => (e.id === emp.id ? { ...e, rating } : e)));
    notify('success', `Qiimeynta ${emp.name}: ${rating}/5`);
  };

  const runPayroll = () => {
    if (!activeStaff.length) { notify('error', 'Shaqaale firfircoon uma jiro.'); return; }
    const already = payroll.some((p) => p.month === payMonth);
    if (already) { notify('error', 'Mushaharka bishaan horey waa la bixiyay.'); return; }
    const runs: PayrollRun[] = activeStaff.map((e) => ({
      id: uid('pr-'), month: payMonth, employeeName: e.name, amount: e.salary, date: todayISO(), status: 'la bixiyay',
    }));
    setPayroll([...runs, ...payroll]);
    notify('success', `Mushaharka ${activeStaff.length} shaqaale la bixiyay (${fmtMoney(totalSalaries)}).`);
  };

  return (
    <div>
      <PageHeader
        title="HRM - Maamulka Shaqaalaha"
        subtitle="Diiwaangelinta, imaanshaha, fasaxyada & qiimeynta shaqaalaha"
        action={<button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><UserPlus size={18} /> Shaqaale Cusub</button>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Shaqaalaha Guud" value={String(employees.length)} icon={<Users size={20} />} accent="blue" />
        <StatCard label="Firfircoon" value={String(activeStaff.length)} icon={<UserCheck size={20} />} accent="emerald" />
        <StatCard label="Fasax" value={String(onLeave.length)} icon={<Plane size={20} />} accent="amber" />
        <StatCard label="Mushaharka Bishii" value={fmtMoney(totalSalaries)} icon={<BanknoteIcon size={20} />} accent="red" />
      </div>

      <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-5 mb-6">
        <h3 className="font-semibold text-white mb-4">Bixinta Mushaharka (Payroll)</h3>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-sm text-charcoal-300 mb-1.5">Bisha</label>
            <input type="month" value={payMonth} onChange={(e) => setPayMonth(e.target.value)} className="bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" />
          </div>
          <button onClick={runPayroll} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">
            <BanknoteIcon size={18} /> Bixi Mushaharka ({fmtMoney(totalSalaries)})
          </button>
        </div>
        {payroll.length > 0 && (
          <div className="mt-4">
            <Table head={['Bisha', 'Shaqaale', 'Qaddar', 'Taariikhda', 'Xaalad']}>
              {payroll.slice(0, 10).map((p) => (
                <tr key={p.id}>
                  <Td>{p.month}</Td>
                  <Td className="font-medium">{p.employeeName}</Td>
                  <Td className="text-emerald-400 font-semibold">{fmtMoney(p.amount)}</Td>
                  <Td>{p.date}</Td>
                  <Td><Badge tone={p.status === 'la bixiyay' ? 'green' : 'yellow'}>{p.status}</Badge></Td>
                </tr>
              ))}
            </Table>
          </div>
        )}
      </div>

      <h3 className="font-semibold text-white mb-4">Xogta Shaqaalaha</h3>
      <Table head={['Magac', 'Booska', 'Taleefan', 'Mushahar', 'Hawsha', 'Fasax', 'Qiimeynta', 'Ficilo']}>
        {employees.length === 0 && <EmptyRow span={8} />}
        {employees.map((e) => (
          <tr key={e.id} className="hover:bg-charcoal-800/50">
            <Td className="font-medium">{e.name}</Td>
            <Td>{e.position}</Td>
            <Td>{e.phone}</Td>
            <Td>{fmtMoney(e.salary)}</Td>
            <Td><Badge tone={e.active ? 'green' : 'red'}>{e.active ? 'Firfircoon' : 'La joojiyay'}</Badge></Td>
            <Td>{e.leaveUntil && e.leaveUntil >= todayISO() ? <Badge tone="yellow">Fasax ({e.leaveUntil})</Badge> : '-'}</Td>
            <Td>
              <span className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => rateEmployee(e, n)} title={`Qiimee ${n}/5`}>
                    <Star size={14} className={e.rating && n <= Math.round(e.rating) ? 'fill-amber-400 text-amber-400' : 'text-charcoal-600'} />
                  </button>
                ))}
              </span>
            </Td>
            <Td>
              <div className="flex gap-1.5">
                <button title="Wax ka beddel" onClick={() => setEdit(e)} className="p-2 rounded-lg bg-charcoal-700 hover:bg-amber-600 text-white transition-colors"><Pencil size={14} /></button>
                <button title="Fasax" onClick={() => toggleLeave(e)} className="p-2 rounded-lg bg-charcoal-700 hover:bg-blue-600 text-white transition-colors"><Plane size={14} /></button>
                {e.active ? (
                  <button title="Jooji shaqaalaha" onClick={() => { setEmployees(employees.map((x) => (x.id === e.id ? { ...x, active: false } : x))); notify('info', `${e.name} la joojiyay.`); }} className="p-2 rounded-lg bg-charcoal-700 hover:bg-red-600 text-white transition-colors"><UserX size={14} /></button>
                ) : (
                  <button title="Dib u fur" onClick={() => { setEmployees(employees.map((x) => (x.id === e.id ? { ...x, active: true } : x))); notify('info', `${e.name} dib loo furiyay.`); }} className="p-2 rounded-lg bg-charcoal-700 hover:bg-emerald-600 text-white transition-colors"><UserCheck size={14} /></button>
                )}
              </div>
            </Td>
          </tr>
        ))}
      </Table>

      <h3 className="font-semibold text-white my-4 flex items-center gap-2"><CalendarCheck size={18} className="text-emerald-400" /> Tababarayaasha Gym-ka</h3>
      <Table head={['Magac', 'Takhasus', 'Taleefan', 'Mushahar', 'Xaalad']}>
        {trainers.map((t) => (
          <tr key={t.id} className="hover:bg-charcoal-800/50">
            <Td className="font-medium">{t.name}</Td>
            <Td>{t.specialty}</Td>
            <Td>{t.phone}</Td>
            <Td>{fmtMoney(t.salary)}</Td>
            <Td><Badge tone={t.active ? 'green' : 'red'}>{t.active ? 'Firfircoon' : 'La joojiyay'}</Badge></Td>
          </tr>
        ))}
      </Table>

      {showAdd && (
        <Modal title="Shaqaale Cusub" onClose={() => setShowAdd(false)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Magaca *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Booska</label>
                <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  {positions.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Mushahar ($) *</label><input type="number" min="0" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Taleefan</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="061-XXXXXX" /></div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveNew} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Diiwaan geli</button>
              <button onClick={() => setShowAdd(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}

      {edit && (
        <Modal title={`Wax ka beddel: ${edit.name}`} onClose={() => setEdit(null)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Magaca</label><input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Booska</label>
                <select value={edit.position} onChange={(e) => setEdit({ ...edit, position: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  {positions.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Mushahar</label><input type="number" value={edit.salary} onChange={(e) => setEdit({ ...edit, salary: parseFloat(e.target.value) || 0 })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Taleefan</label><input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveEdit} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Kaydi</button>
              <button onClick={() => setEdit(null)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
