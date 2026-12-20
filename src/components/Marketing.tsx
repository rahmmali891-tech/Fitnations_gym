import { useState } from 'react';
import { Megaphone, Target, Users, TrendingUp, Plus, Tag } from 'lucide-react';
import type { Campaign, Lead, Promotion, User } from '../lib/types';
import { PageHeader, StatCard, Table, Td, Badge, Modal, EmptyRow } from './ui';
import { fmtMoney, todayISO, uid } from '../lib/format';

interface Props {
  campaigns: Campaign[];
  setCampaigns: (c: Campaign[]) => void;
  leads: Lead[];
  setLeads: (l: Lead[]) => void;
  promotions: Promotion[];
  setPromotions: (p: Promotion[]) => void;
  currentUser: User;
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

const leadStatuses = ['cusub', 'la xiriiray', 'xubin noqday', 'diidmay'] as const;

export default function Marketing({ campaigns, setCampaigns, leads, setLeads, promotions, setPromotions, notify }: Props) {
  const [showCamp, setShowCamp] = useState(false);
  const [showLead, setShowLead] = useState(false);
  const [showPromo, setShowPromo] = useState(false);
  const [camp, setCamp] = useState({ name: '', channel: 'Facebook', budget: '', startDate: todayISO(), endDate: '' });
  const [lead, setLead] = useState({ name: '', phone: '', interest: 'Membership Bille', source: 'Walk-in' });
  const [promo, setPromo] = useState({ title: '', code: '', discountPct: '', validUntil: '' });

  const totalBudget = campaigns.reduce((s, c) => s + c.budget, 0);
  const totalLeads = campaigns.reduce((s, c) => s + c.leads, 0);
  const totalConv = campaigns.reduce((s, c) => s + c.conversions, 0);
  const convRate = totalLeads ? ((totalConv / totalLeads) * 100).toFixed(1) : '0';

  const saveCampaign = () => {
    const budget = parseFloat(camp.budget);
    if (!camp.name.trim() || isNaN(budget) || budget <= 0) { notify('error', 'Geli magac iyo miisaaniyad sax ah.'); return; }
    setCampaigns([...campaigns, {
      id: uid('c-'), name: camp.name.trim(), channel: camp.channel, budget,
      spent: 0, leads: 0, conversions: 0, startDate: camp.startDate,
      endDate: camp.endDate || camp.startDate, status: 'firfircoon',
    }]);
    setShowCamp(false);
    setCamp({ name: '', channel: 'Facebook', budget: '', startDate: todayISO(), endDate: '' });
    notify('success', 'Ololaha xayeysiiska la daray.');
  };

  const saveLead = () => {
    if (!lead.name.trim() || lead.name.trim().length < 3) { notify('error', 'Geli magac buuxa.'); return; }
    setLeads([{ id: uid('l-'), ...lead, name: lead.name.trim(), phone: lead.phone.trim() || '-', date: todayISO(), status: 'cusub' }, ...leads]);
    setShowLead(false);
    setLead({ name: '', phone: '', interest: 'Membership Bille', source: 'Walk-in' });
    notify('success', 'Xiriirka macmiilka cusub la daray.');
  };

  const savePromo = () => {
    const pct = parseFloat(promo.discountPct);
    if (!promo.title.trim() || !promo.code.trim() || isNaN(pct) || pct <= 0 || pct > 100) {
      notify('error', 'Geli cinwaan, code & qiimo-dhimis 1-100%.');
      return;
    }
    setPromotions([{ id: uid('pr-'), title: promo.title.trim(), code: promo.code.trim().toUpperCase(), discountPct: pct, validUntil: promo.validUntil || todayISO(), status: 'firfircoon' }, ...promotions]);
    setShowPromo(false);
    setPromo({ title: '', code: '', discountPct: '', validUntil: '' });
    notify('success', 'Dalacsiga la daray.');
  };

  const setLeadStatus = (id: string, status: Lead['status']) => {
    setLeads(leads.map((l) => (l.id === id ? { ...l, status } : l)));
    notify('info', `Xaaladda xiriirka la bedelay: ${status}`);
  };

  return (
    <div>
      <PageHeader
        title="Suuqgeynta (Marketing)"
        subtitle="Ololayaasha, dalacsyada, xiriirka macaamiisha & natiijooyinka"
        action={
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setShowCamp(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Plus size={18} /> Ololaha Cusub</button>
            <button onClick={() => setShowPromo(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Tag size={18} /> Dalacsi</button>
            <button onClick={() => setShowLead(true)} className="flex items-center gap-2 bg-charcoal-700 hover:bg-charcoal-600 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Users size={18} /> Xiriir Cusub</button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Miisaaniyadda Ololayaasha" value={fmtMoney(totalBudget)} icon={<Megaphone size={20} />} accent="blue" />
        <StatCard label="Xiriirada Cusub" value={String(totalLeads)} icon={<Users size={20} />} accent="amber" />
        <StatCard label="Xubno noqday" value={String(totalConv)} icon={<Target size={20} />} accent="emerald" />
        <StatCard label="Heerka Badbaadada" value={`${convRate}%`} icon={<TrendingUp size={20} />} accent="emerald" />
      </div>

      <h3 className="font-semibold text-white mb-4">Ololayaasha Xayeysiiska</h3>
      <Table head={['Magaca', 'Kanaalka', 'Miisaaniyad', 'La isticmaalay', 'Xubno', 'Xiriirada', 'Xaalad']}>
        {campaigns.length === 0 && <EmptyRow span={7} />}
        {campaigns.map((c) => (
          <tr key={c.id} className="hover:bg-charcoal-800/50">
            <Td className="font-medium">{c.name}</Td>
            <Td>{c.channel}</Td>
            <Td>{fmtMoney(c.budget)}</Td>
            <Td>{fmtMoney(c.spent)}</Td>
            <Td>{c.conversions}</Td>
            <Td>{c.leads}</Td>
            <Td><Badge tone={c.status === 'firfircoon' ? 'green' : c.status === 'dhammaaday' ? 'gray' : 'yellow'}>{c.status}</Badge></Td>
          </tr>
        ))}
      </Table>

      <h3 className="font-semibold text-white my-4">Dalacsiyada & Qiimo-dhimisyada</h3>
      <Table head={['Cinwaanka', 'Code', 'Dhimis', 'Waa inuu dhamaadaa', 'Xaalad']}>
        {promotions.map((p) => (
          <tr key={p.id} className="hover:bg-charcoal-800/50">
            <Td className="font-medium">{p.title}</Td>
            <Td><span className="font-mono text-emerald-400">{p.code}</span></Td>
            <Td>{p.discountPct}%</Td>
            <Td>{p.validUntil}</Td>
            <Td><Badge tone={p.status === 'firfircoon' ? 'green' : 'gray'}>{p.status}</Badge></Td>
          </tr>
        ))}
      </Table>

      <h3 className="font-semibold text-white my-4">Xiriirka Macaamiisha (Leads)</h3>
      <Table head={['Magac', 'Taleefan', 'Danaha', 'Xigga', 'Taariikh', 'Xaalad']}>
        {leads.length === 0 && <EmptyRow span={6} />}
        {leads.map((l) => (
          <tr key={l.id} className="hover:bg-charcoal-800/50">
            <Td className="font-medium">{l.name}</Td>
            <Td>{l.phone}</Td>
            <Td>{l.interest}</Td>
            <Td>{l.source}</Td>
            <Td>{l.date}</Td>
            <Td>
              <select
                value={l.status}
                onChange={(e) => setLeadStatus(l.id, e.target.value as Lead['status'])}
                className="bg-charcoal-700 border border-charcoal-600 rounded-lg px-2 py-1 text-xs text-white"
              >
                {leadStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Td>
          </tr>
        ))}
      </Table>

      {showCamp && (
        <Modal title="Ololaha Xayeysiis Cusub" onClose={() => setShowCamp(false)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Magaca *</label><input value={camp.name} onChange={(e) => setCamp({ ...camp, name: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="Tus: Facebook Ads" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Kanaalka</label>
                <select value={camp.channel} onChange={(e) => setCamp({ ...camp, channel: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  {['Facebook', 'Instagram', 'TikTok', 'WhatsApp', 'Radio', 'Banner'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Miisaaniyad ($) *</label><input type="number" min="0" value={camp.budget} onChange={(e) => setCamp({ ...camp, budget: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Bilowga</label><input type="date" value={camp.startDate} onChange={(e) => setCamp({ ...camp, startDate: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Dhamaadka</label><input type="date" value={camp.endDate} onChange={(e) => setCamp({ ...camp, endDate: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveCampaign} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Kaydi</button>
              <button onClick={() => setShowCamp(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}

      {showLead && (
        <Modal title="Xiriir Macmiil Cusub" onClose={() => setShowLead(false)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Magaca *</label><input value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Taleefan</label><input value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Danaha</label>
                <select value={lead.interest} onChange={(e) => setLead({ ...lead, interest: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  {['Membership Bille', 'Membership Sannadle', 'Personal Training', 'Cardio', 'Boxing'].map((i) => <option key={i}>{i}</option>)}
                </select>
              </div>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Xigga (Source)</label>
              <select value={lead.source} onChange={(e) => setLead({ ...lead, source: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                {['Walk-in', 'Facebook', 'Instagram', 'TikTok', 'Saaxiib', 'WhatsApp'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveLead} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Kaydi</button>
              <button onClick={() => setShowLead(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}

      {showPromo && (
        <Modal title="Dalacsi Cusub (Qiimo-dhimis)" onClose={() => setShowPromo(false)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Cinwaanka *</label><input value={promo.title} onChange={(e) => setPromo({ ...promo, title: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="Tus: Dalac Xilli-raad" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Code *</label><input value={promo.code} onChange={(e) => setPromo({ ...promo, code: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white font-mono" placeholder="FIT10" /></div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Dhimis (%) *</label><input type="number" min="1" max="100" value={promo.discountPct} onChange={(e) => setPromo({ ...promo, discountPct: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Waa inuu dhamaadaa</label><input type="date" value={promo.validUntil} onChange={(e) => setPromo({ ...promo, validUntil: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            <div className="flex gap-3 pt-2">
              <button onClick={savePromo} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Kaydi</button>
              <button onClick={() => setShowPromo(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
