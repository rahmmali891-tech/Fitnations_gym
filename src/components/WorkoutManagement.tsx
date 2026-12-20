import { useState } from 'react';
import { Dumbbell, ClipboardList, Users, CalendarDays, Plus } from 'lucide-react';
import type { AssignedMember, Member, Trainer, User, WorkoutPlan } from '../lib/types';
import { PageHeader, StatCard, Table, Td, Badge, Modal, EmptyRow } from './ui';
import { uid } from '../lib/format';
import { GYM_EQUIPMENT, GYM_TREADMILLS, GYM_YOGA, GYM_KETTLEBELL } from '../lib/seed';

interface Props {
  plans: WorkoutPlan[];
  setPlans: (p: WorkoutPlan[]) => void;
  assignments: AssignedMember[];
  setAssignments: (a: AssignedMember[]) => void;
  members: Member[];
  trainers: Trainer[];
  currentUser: User;
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

const days = ['Isniin', 'Talaado', 'Arbac', 'Khamiis', 'Jimce', 'Sabti', 'Axad'];

export default function WorkoutManagement({ plans, setPlans, assignments, setAssignments, members, trainers, notify }: Props) {
  const [showPlan, setShowPlan] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [p, setP] = useState({ name: '', type: 'Strength', level: 'Bilow' as WorkoutPlan['level'], durationWeeks: '4', trainerId: trainers[0]?.id ?? '', description: '' });
  const [a, setA] = useState({ memberId: members[0]?.id ?? '', trainerId: trainers[0]?.id ?? '', planId: plans[0]?.id ?? '', scheduleDay: 'Isniin', time: '06:00' });

  const activeTrainers = trainers.filter((t) => t.active);
  const workoutTypes = ['Strength', 'Cardio', 'Yoga', 'Boxing', 'CrossFit', ' HIIT', 'Stretching'];

  const savePlan = () => {
    const wks = parseInt(p.durationWeeks);
    if (!p.name.trim() || isNaN(wks) || wks <= 0) { notify('error', 'Geli magac & toddobaad sax ah.'); return; }
    setPlans([...plans, { id: uid('wp-'), name: p.name.trim(), type: p.type, level: p.level, durationWeeks: wks, trainerId: p.trainerId, description: p.description.trim() }]);
    setShowPlan(false);
    setP({ name: '', type: 'Strength', level: 'Bilow', durationWeeks: '4', trainerId: trainers[0]?.id ?? '', description: '' });
    notify('success', 'Qorshaha jimicsiga la daray.');
  };

  const saveAssign = () => {
    const m = members.find((x) => x.id === a.memberId);
    if (!m) { notify('error', 'Dooro xubin.'); return; }
    setAssignments([...assignments, { id: uid('as-'), memberId: m.id, memberName: m.fullName, trainerId: a.trainerId, planId: a.planId, scheduleDay: a.scheduleDay, time: a.time }]);
    setShowAssign(false);
    notify('success', `${m.fullName} waa loo xilsaaray tababare.`);
  };

  return (
    <div>
      <PageHeader
        title="Maamulka Jimicsiga"
        subtitle="Qorshayaasha, tababarayaasha & xubnaha loo xilsaaray"
        action={
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setShowPlan(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Plus size={18} /> Qorsho Cusub</button>
            <button onClick={() => setShowAssign(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Users size={18} /> Xilsaar Xubin</button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Qorshayaasha Jimicsiga" value={String(plans.length)} icon={<ClipboardList size={20} />} accent="blue" />
        <StatCard label="Tababarayaasha Firfircoon" value={String(activeTrainers.length)} icon={<Dumbbell size={20} />} accent="emerald" />
        <StatCard label="Xubnaha Loo Xilsaaray" value={String(assignments.length)} icon={<Users size={20} />} accent="amber" />
        <StatCard label="Noocyada Jimicsiga" value={String(new Set(plans.map((x) => x.type)).size)} icon={<CalendarDays size={20} />} accent="red" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {plans.map((wp, idx) => {
          const t = trainers.find((x) => x.id === wp.trainerId);
          const count = assignments.filter((x) => x.planId === wp.id).length;
          const imgs = [GYM_EQUIPMENT, GYM_TREADMILLS, GYM_YOGA, GYM_KETTLEBELL];
          return (
            <div key={wp.id} className="bg-charcoal-800 border border-charcoal-700 rounded-xl overflow-hidden hover:border-emerald-500/40 transition-colors">
              <div className="h-28 bg-cover bg-center" style={{ backgroundImage: `url(${imgs[idx % imgs.length]})` }} />
              <div className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-semibold text-white">{wp.name}</h4>
                  <Badge tone={wp.level === 'Bilow' ? 'green' : wp.level === 'Dhexdhexaad' ? 'yellow' : 'red'}>{wp.level}</Badge>
                </div>
                <p className="text-xs text-charcoal-400 mb-2">{wp.type} · {wp.durationWeeks} toddobaad</p>
                <p className="text-xs text-charcoal-300 mb-3 line-clamp-2">{wp.description}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-charcoal-300">Tababare: <span className="text-white">{t?.name ?? '-'}</span></span>
                  <span className="text-emerald-400 font-medium">{count} xubin</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <h3 className="font-semibold text-white mb-4">Jadwalka Tababarka & Xubnaha Loo Xilsaaray</h3>
      <Table head={['Xubin', 'Tababare', 'Qorshaha', 'Maalinta', 'Waqtiga']}>
        {assignments.length === 0 && <EmptyRow span={5} />}
        {assignments.map((as) => {
          const t = trainers.find((x) => x.id === as.trainerId);
          const wp = plans.find((x) => x.id === as.planId);
          return (
            <tr key={as.id} className="hover:bg-charcoal-800/50">
              <Td className="font-medium">{as.memberName}</Td>
              <Td>{t?.name ?? '-'}</Td>
              <Td>{wp?.name ?? '-'}</Td>
              <Td>{as.scheduleDay}</Td>
              <Td>{as.time}</Td>
            </tr>
          );
        })}
      </Table>

      {showPlan && (
        <Modal title="Qorsho Jimicsi Cusub" onClose={() => setShowPlan(false)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Magaca *</label><input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="Tus: Xoog & Musqul" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Nooca</label>
                <select value={p.type} onChange={(e) => setP({ ...p, type: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  {workoutTypes.map((t) => <option key={t}>{t.trim()}</option>)}
                </select>
              </div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Heerka</label>
                <select value={p.level} onChange={(e) => setP({ ...p, level: e.target.value as WorkoutPlan['level'] })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  <option>Bilow</option><option>Dhexdhexaad</option><option>Horudhac</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Toddobaad *</label><input type="number" min="1" value={p.durationWeeks} onChange={(e) => setP({ ...p, durationWeeks: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Tababare</label>
                <select value={p.trainerId} onChange={(e) => setP({ ...p, trainerId: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  {trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Sharraxaad</label><textarea value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} rows={3} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            <div className="flex gap-3 pt-2">
              <button onClick={savePlan} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Kaydi</button>
              <button onClick={() => setShowPlan(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}

      {showAssign && (
        <Modal title="Xilsaar Xubin Tababare" onClose={() => setShowAssign(false)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Xubin *</label>
              <select value={a.memberId} onChange={(e) => setA({ ...a, memberId: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                {members.map((m) => <option key={m.id} value={m.id}>{m.fullName} ({m.code})</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Tababare</label>
                <select value={a.trainerId} onChange={(e) => setA({ ...a, trainerId: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  {trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Qorshaha</label>
                <select value={a.planId} onChange={(e) => setA({ ...a, planId: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  {plans.map((wp) => <option key={wp.id} value={wp.id}>{wp.name}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Maalinta</label>
                <select value={a.scheduleDay} onChange={(e) => setA({ ...a, scheduleDay: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  {days.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Waqtiga</label><input type="time" value={a.time} onChange={(e) => setA({ ...a, time: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveAssign} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Xilsaar</button>
              <button onClick={() => setShowAssign(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
