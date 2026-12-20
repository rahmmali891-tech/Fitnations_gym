import { useState } from 'react';
import { UserPlus, Pencil, KeyRound, Trash2, Lock, LockOpen, ShieldCheck } from 'lucide-react';
import type { Role, User } from '../lib/types';
import { PageHeader, Table, Td, Badge, Modal, EmptyRow } from './ui';
import { createUser, saveUsers } from '../lib/auth';
import { NAV_ITEMS, ROLE_LABELS } from '../lib/permissions';
import { uid } from '../lib/format';

interface Props {
  users: User[];
  setUsers: (u: User[]) => void;
  currentUser: User;
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

const ROLES: Role[] = ['admin', 'manager', 'accountant', 'receptionist', 'trainer', 'other'];

export default function UserManagement({ users, setUsers, currentUser, notify }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [edit, setEdit] = useState<User | null>(null);
  const [pwUser, setPwUser] = useState<User | null>(null);
  const [pwValue, setPwValue] = useState('');
  const [form, setForm] = useState({ fullName: '', username: '', role: 'other' as Role, phone: '' });

  const saveNew = () => {
    const res = createUser(form);
    if (res.error || !res.user) { notify('error', res.error ?? 'Khalad ayaa dhacay.'); return; }
    // re-read users from storage since createUser writes there
    const raw = localStorage.getItem('fn_users_db');
    if (raw) setUsers(JSON.parse(raw) as User[]);
    setShowAdd(false);
    setForm({ fullName: '', username: '', role: 'other', phone: '' });
    notify('success', `Isticmaale cusub la abuuray. Password-ka bilowga ah: ${res.user.role === 'other' ? '123' : '4774'}`);
  };

  const saveEdit = () => {
    if (!edit) return;
    if (users.some((u) => u.username.toLowerCase() === edit.username.trim().toLowerCase() && u.id !== edit.id)) {
      notify('error', 'Username-kan qof kale ayaa isticmaala.');
      return;
    }
    const next = users.map((u) => (u.id === edit.id ? { ...edit, username: edit.username.trim(), fullName: edit.fullName.trim() } : u));
    setUsers(next);
    saveUsers(next);
    setEdit(null);
    notify('success', 'Xogta isticmaalaha la cusboonaysiiyay.');
  };

  const changePassword = () => {
    if (!pwUser) return;
    if (pwValue.trim().length < 3) { notify('error', 'Password-ka waa inuu u yaraan yahay 3 xaraf.'); return; }
    const next = users.map((u) => (u.id === pwUser.id ? { ...u, password: pwValue.trim() } : u));
    setUsers(next);
    saveUsers(next);
    setPwUser(null);
    setPwValue('');
    notify('success', `Password-ka ${pwUser.username} la beddelay.`);
  };

  const toggleActive = (u: User) => {
    if (u.id === currentUser.id) { notify('error', 'Ma xiri kartid akoonnkaaga gaarka ah.'); return; }
    const next = users.map((x) => (x.id === u.id ? { ...x, active: !x.active } : x));
    setUsers(next);
    saveUsers(next);
    notify(u.active ? 'info' : 'success', u.active ? `Akoonnka ${u.username} la xiray.` : `Akoonnka ${u.username} dib loo furay.`);
  };

  const deleteUser = (u: User) => {
    if (u.id === currentUser.id) { notify('error', 'Ma tirtiri kartid akoonnkaaga gaarka ah.'); return; }
    const next = users.filter((x) => x.id !== u.id);
    setUsers(next);
    saveUsers(next);
    notify('success', `Isticmaalaha ${u.username} la tirtiray.`);
  };

  const togglePermission = (u: User, pageId: string) => {
    const has = u.permissions.includes(pageId);
    const next = users.map((x) => (x.id === u.id ? { ...x, permissions: has ? x.permissions.filter((p) => p !== pageId) : [...x.permissions, pageId] } : x));
    setUsers(next);
    saveUsers(next);
  };

  return (
    <div>
      <PageHeader
        title="Maamulka Isticmaalayaasha"
        subtitle="Abuur, beddel, xiro & oggolaanshaha users-ka"
        action={<button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><UserPlus size={18} /> User Cusub</button>}
      />

      <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-4 mb-4 flex items-center gap-3">
        <ShieldCheck size={20} className="text-emerald-400 shrink-0" />
        <p className="text-sm text-charcoal-300">Password bilow ah: <span className="text-white font-mono">4774</span> (users cusub), <span className="text-white font-mono">123</span> (Other Users). Password-yada lama muujin dashboard-ka.</p>
      </div>

      <Table head={['Magaca', 'Username', 'Xilka (Role)', 'Taleefan', 'Xaalad', 'Ficilo']}>
        {users.length === 0 && <EmptyRow span={6} />}
        {users.map((u) => (
          <tr key={u.id} className="hover:bg-charcoal-800/50">
            <Td className="font-medium">{u.fullName}{u.id === currentUser.id && <span className="text-emerald-400 text-xs ml-2">(adiga)</span>}</Td>
            <Td className="font-mono text-emerald-400">{u.username}</Td>
            <Td><Badge tone={u.role === 'admin' ? 'green' : 'blue'}>{ROLE_LABELS[u.role]}</Badge></Td>
            <Td>{u.phone ?? '-'}</Td>
            <Td><Badge tone={u.active ? 'green' : 'red'}>{u.active ? 'Furan' : 'La xiray'}</Badge></Td>
            <Td>
              <div className="flex gap-1.5">
                <button title="Wax ka beddel" onClick={() => setEdit({ ...u })} className="p-2 rounded-lg bg-charcoal-700 hover:bg-amber-600 text-white transition-colors"><Pencil size={14} /></button>
                <button title="Beddel password" onClick={() => { setPwUser(u); setPwValue(''); }} className="p-2 rounded-lg bg-charcoal-700 hover:bg-blue-600 text-white transition-colors"><KeyRound size={14} /></button>
                <button title={u.active ? 'Xir akoonnka' : 'Dib u fur'} onClick={() => toggleActive(u)} className="p-2 rounded-lg bg-charcoal-700 hover:bg-red-600 text-white transition-colors">
                  {u.active ? <Lock size={14} /> : <LockOpen size={14} />}
                </button>
                <button title="Tirtir" onClick={() => deleteUser(u)} className="p-2 rounded-lg bg-charcoal-700 hover:bg-red-600 text-white transition-colors"><Trash2 size={14} /></button>
              </div>
            </Td>
          </tr>
        ))}
      </Table>

      <h3 className="font-semibold text-white my-4">Oggolaanshaha Qaybahada (Admin → Other Users)</h3>
      <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-5">
        <p className="text-sm text-charcoal-300 mb-4">Dooro qaybaha uu user kastaa gelo. User-ka "Other" wuxuu gelaa oo keliya qaybaha halkan loo dooro.</p>
        <div className="space-y-4">
          {users.filter((u) => u.role === 'other').map((u) => (
            <div key={u.id} className="border border-charcoal-700 rounded-xl p-4">
              <p className="text-white font-medium mb-3">{u.fullName} <span className="text-charcoal-400 font-mono text-sm">({u.username})</span></p>
              <div className="flex flex-wrap gap-2">
                {NAV_ITEMS.map((n) => (
                  <label key={n.id} className="flex items-center gap-1.5 bg-charcoal-700 rounded-lg px-3 py-1.5 text-xs cursor-pointer hover:bg-charcoal-600 transition-colors">
                    <input type="checkbox" checked={u.permissions.includes(n.id)} onChange={() => togglePermission(u, n.id)} className="accent-emerald-500" />
                    <span className="text-charcoal-100">{n.label}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          {users.filter((u) => u.role === 'other').length === 0 && <p className="text-charcoal-400 text-sm">User "Other" lama helin. Abuur mid si aad u maamusho oggolaanshaha.</p>}
        </div>
      </div>

      {showAdd && (
        <Modal title="Abuur Isticmaale Cusub" onClose={() => setShowAdd(false)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Magaca Buuxa *</label><input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Username *</label><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white font-mono" /></div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Xilka (Role)</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </select>
              </div>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Taleefan</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            <p className="text-xs text-charcoal-400">Password bilow ah: {form.role === 'other' ? '123' : '4774'}</p>
            <div className="flex gap-3 pt-2">
              <button onClick={saveNew} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Abuur</button>
              <button onClick={() => setShowAdd(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}

      {edit && (
        <Modal title={`Wax ka beddel: ${edit.username}`} onClose={() => setEdit(null)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Magaca</label><input value={edit.fullName} onChange={(e) => setEdit({ ...edit, fullName: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Username</label><input value={edit.username} onChange={(e) => setEdit({ ...edit, username: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white font-mono" /></div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Xilka</label>
                <select value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value as Role })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveEdit} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Kaydi</button>
              <button onClick={() => setEdit(null)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}

      {pwUser && (
        <Modal title={`Beddel password: ${pwUser.username}`} onClose={() => setPwUser(null)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Password Cusub *</label><input value={pwValue} onChange={(e) => setPwValue(e.target.value)} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white font-mono" placeholder="Ugu yaraan 3 xaraf" /></div>
            <div className="flex gap-3 pt-2">
              <button onClick={changePassword} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Beddel</button>
              <button onClick={() => setPwUser(null)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
