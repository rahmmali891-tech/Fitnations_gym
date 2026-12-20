import { useMemo, useState } from 'react';
import { BookOpen, Plus, Scale, Landmark, FileSpreadsheet, ChevronDown, ChevronUp } from 'lucide-react';
import type { CoaAccount, Expense, JournalEntry, Payment } from '../lib/types';
import { PageHeader, Table, Td, Badge, Modal, StatCard, EmptyRow } from './ui';
import { fmtMoney, todayISO, uid } from '../lib/format';

interface Props {
  coa: CoaAccount[];
  setCoa: (c: CoaAccount[]) => void;
  journal: JournalEntry[];
  setJournal: (j: JournalEntry[]) => void;
  payments: Payment[];
  expenses: Expense[];
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

const TABS = ['COA', 'Jurnalada', 'General Ledger', 'Trial Balance', 'Income Statement', 'Balance Sheet'] as const;
type Tab = (typeof TABS)[number];

export default function Accounting({ coa, setCoa, journal, setJournal, payments, expenses, notify }: Props) {
  const [tab, setTab] = useState<Tab>('COA');
  const [showAddAcct, setShowAddAcct] = useState(false);
  const [showAddJe, setShowAddJe] = useState(false);
  const [openJe, setOpenJe] = useState<string | null>(null);
  const [form, setForm] = useState({ code: '', name: '', type: 'Assets' as CoaAccount['type'] });
  const [je, setJe] = useState({ date: todayISO(), desc: '', debitAcct: '', creditAcct: '', amount: '' });

  const autoEntries = useMemo<JournalEntry[]>(() => {
    const out: JournalEntry[] = [];
    payments.slice(0, 8).forEach((p, i) => out.push({
      id: `auto-p-${p.id}`, date: p.date, description: `Membership: ${p.memberName}`,
      lines: [
        { accountId: p.method === 'cash' ? 'ca-1' : 'ca-2', accountName: p.method === 'cash' ? 'Cash' : 'Bank Account', debit: p.amount, credit: 0 },
        { accountId: 'ca-8', accountName: 'Dakhliga Membership-ka', debit: 0, credit: p.amount },
      ],
    }));
    expenses.slice(0, 8).forEach((e, i) => out.push({
      id: `auto-e-${e.id}`, date: e.date, description: `${e.category}: ${e.paidTo}`,
      lines: [
        { accountId: e.category === 'Koronto' ? 'ca-10' : e.category === 'Mushahar' ? 'ca-11' : e.category === 'Kiro' ? 'ca-12' : 'ca-13', accountName: e.category, debit: e.amount, credit: 0 },
        { accountId: e.method === 'cash' ? 'ca-1' : 'ca-2', accountName: e.method === 'cash' ? 'Cash' : 'Bank Account', debit: 0, credit: e.amount },
      ],
    }));
    return out.sort((a, b) => b.date.localeCompare(a.date));
  }, [payments, expenses]);

  const allEntries = useMemo(() => [...journal, ...autoEntries].sort((a, b) => b.date.localeCompare(a.date)), [journal, autoEntries]);

  // ledger: account -> rows
  const ledger = useMemo(() => {
    const map = new Map<string, { date: string; desc: string; debit: number; credit: number }[]>();
    allEntries.forEach((e) => e.lines.forEach((l) => {
      if (!map.has(l.accountName)) map.set(l.accountName, []);
      map.get(l.accountName)!.push({ date: e.date, desc: e.description, debit: l.debit, credit: l.credit });
    }));
    return map;
  }, [allEntries]);

  const trialBalance = useMemo(() => {
    const rows = coa.map((a) => {
      const rowsL = ledger.get(a.name) ?? [];
      const debit = rowsL.reduce((s, r) => s + r.debit, 0);
      const credit = rowsL.reduce((s, r) => s + r.credit, 0);
      return { name: a.name, type: a.type, debit, credit, balance: debit - credit };
    }).filter((r) => r.debit !== 0 || r.credit !== 0);
    return rows;
  }, [coa, ledger]);

  const tbDebit = trialBalance.filter((r) => r.balance > 0).reduce((s, r) => s + r.balance, 0);
  const tbCredit = trialBalance.filter((r) => r.balance < 0).reduce((s, r) => s - r.balance, 0);

  const revenue = trialBalance.filter((r) => r.type === 'Revenue');
  const expenseRows = trialBalance.filter((r) => r.type === 'Expenses');
  const totalRevenue = revenue.reduce((s, r) => s - r.balance, 0);
  const totalExpense = expenseRows.reduce((s, r) => s + r.balance, 0);
  const profit = totalRevenue - totalExpense;

  const assets = trialBalance.filter((r) => r.type === 'Assets').map((r) => ({ ...r, bal: r.balance }));
  const liabilities = trialBalance.filter((r) => r.type === 'Liabilities').map((r) => ({ ...r, bal: -r.balance }));
  const equity = trialBalance.filter((r) => r.type === 'Equity').map((r) => ({ ...r, bal: -r.balance }));

  const saveAccount = () => {
    if (!form.code.trim() || !form.name.trim()) { notify('error', 'Fadlan buuxi koodhka iyo magaca xisaabta.'); return; }
    if (coa.some((a) => a.code === form.code.trim())) { notify('error', 'Koodhkan horey wuu jiray.'); return; }
    setCoa([...coa, { id: uid('ca-'), code: form.code.trim(), name: form.name.trim(), type: form.type }]);
    setShowAddAcct(false);
    setForm({ code: '', name: '', type: 'Assets' });
    notify('success', 'Xisaabta cusub la daray Chart of Accounts-ka.');
  };

  const saveJe = () => {
    const amt = parseFloat(je.amount);
    if (!je.date || !je.desc.trim() || !je.debitAcct || !je.creditAcct || isNaN(amt) || amt <= 0) {
      notify('error', 'Fadlan buuxi dhammaan meelaha (qaddar > 0).');
      return;
    }
    if (je.debitAcct === je.creditAcct) { notify('error', 'Debit iyo Credit waa inuu kala duwan yahay.'); return; }
    const debitAcct = coa.find((a) => a.id === je.debitAcct)!;
    const creditAcct = coa.find((a) => a.id === je.creditAcct)!;
    setJournal([{
      id: uid('je-'), date: je.date, description: je.desc.trim(),
      lines: [
        { accountId: debitAcct.id, accountName: debitAcct.name, debit: amt, credit: 0 },
        { accountId: creditAcct.id, accountName: creditAcct.name, debit: 0, credit: amt },
      ],
    }, ...journal]);
    setShowAddJe(false);
    setJe({ date: todayISO(), desc: '', debitAcct: '', creditAcct: '', amount: '' });
    notify('success', 'Jurnal-ka si guul leh loo kaydiyay (Debit = Credit).');
  };

  return (
    <div>
      <PageHeader
        title="Accounting"
        subtitle="COA, Jurnalada, Ledger & Warbixinno maaliyadeed"
        action={tab === 'COA' ? (
          <button onClick={() => setShowAddAcct(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Plus size={18} /> Xisaab Cusub</button>
        ) : tab === 'Jurnalada' ? (
          <button onClick={() => setShowAddJe(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Plus size={18} /> Jurnal Cusub</button>
        ) : undefined}
      />

      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === t ? 'bg-emerald-600 text-white' : 'bg-charcoal-800 text-charcoal-300 hover:text-white border border-charcoal-700'}`}>{t}</button>
        ))}
      </div>

      {tab === 'COA' && (
        <div className="space-y-4">
          {(['Assets', 'Liabilities', 'Equity', 'Revenue', 'Expenses'] as const).map((type) => (
            <div key={type} className="bg-charcoal-800 border border-charcoal-700 rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 bg-charcoal-800/60 border-b border-charcoal-700">
                {type === 'Assets' ? <Landmark size={16} className="text-emerald-400" /> : <BookOpen size={16} className="text-blue-400" />}
                <h3 className="font-semibold text-white">{type}</h3>
                <span className="text-xs text-charcoal-400">({coa.filter((a) => a.type === type).length})</span>
              </div>
              <Table head={['Koodh', 'Magaca Xisaabta']}>
                {coa.filter((a) => a.type === type).map((a) => (
                  <tr key={a.id} className="hover:bg-charcoal-800/50">
                    <Td className="font-mono text-emerald-400">{a.code}</Td>
                    <Td>{a.name}</Td>
                  </tr>
                ))}
              </Table>
            </div>
          ))}
        </div>
      )}

      {tab === 'Jurnalada' && (
        <div className="space-y-3">
          {allEntries.length === 0 && <Table head={[]}><EmptyRow span={1} /></Table>}
          {allEntries.map((e) => (
            <div key={e.id} className="bg-charcoal-800 border border-charcoal-700 rounded-xl overflow-hidden">
              <button onClick={() => setOpenJe(openJe === e.id ? null : e.id)} className="w-full flex items-center justify-between px-4 py-3 hover:bg-charcoal-800/60 transition-colors">
                <div className="text-left">
                  <p className="text-white font-medium text-sm">{e.description}</p>
                  <p className="text-xs text-charcoal-400">{e.date}</p>
                </div>
                {openJe === e.id ? <ChevronUp size={18} className="text-charcoal-300" /> : <ChevronDown size={18} className="text-charcoal-300" />}
              </button>
              {openJe === e.id && (
                <div className="px-4 pb-4">
                  <table className="w-full text-sm">
                    <thead><tr className="text-left text-xs text-charcoal-400 uppercase"><th className="py-2">Xisaab</th><th className="py-2 text-right">Debit</th><th className="py-2 text-right">Credit</th></tr></thead>
                    <tbody>
                      {e.lines.map((l, i) => (
                        <tr key={i} className="border-t border-charcoal-700">
                          <td className="py-2 text-charcoal-100">{l.accountName}</td>
                          <td className="py-2 text-right text-charcoal-100">{l.debit ? fmtMoney(l.debit) : '-'}</td>
                          <td className="py-2 text-right text-charcoal-100">{l.credit ? fmtMoney(l.credit) : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'General Ledger' && (
        <div className="space-y-4">
          {Array.from(ledger.entries()).length === 0 && <EmptyRowInline />}
          {Array.from(ledger.entries()).map(([acct, rows]) => (
            <div key={acct} className="bg-charcoal-800 border border-charcoal-700 rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-charcoal-800/60 border-b border-charcoal-700 font-semibold text-white">{acct}</div>
              <Table head={['Taariikh', 'Sharraxaad', 'Debit', 'Credit']}>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <Td>{r.date}</Td>
                    <Td>{r.desc}</Td>
                    <Td>{r.debit ? fmtMoney(r.debit) : '-'}</Td>
                    <Td>{r.credit ? fmtMoney(r.credit) : '-'}</Td>
                  </tr>
                ))}
              </Table>
            </div>
          ))}
        </div>
      )}

      {tab === 'Trial Balance' && (
        <div>
          <Table head={['Xisaab', 'Nooc', 'Debit', 'Credit']}>
            {trialBalance.map((r) => (
              <tr key={r.name}>
                <Td className="font-medium">{r.name}</Td>
                <Td><Badge tone="gray">{r.type}</Badge></Td>
                <Td>{r.balance > 0 ? fmtMoney(r.balance) : '-'}</Td>
                <Td>{r.balance < 0 ? fmtMoney(-r.balance) : '-'}</Td>
              </tr>
            ))}
            <tr className="bg-charcoal-800/60 font-bold">
              <Td>Wadarta</Td><Td></Td>
              <Td className="text-emerald-400">{fmtMoney(tbDebit)}</Td>
              <Td className="text-emerald-400">{fmtMoney(tbCredit)}</Td>
            </tr>
          </Table>
          <p className={`mt-3 text-sm ${Math.abs(tbDebit - tbCredit) < 0.01 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {Math.abs(tbDebit - tbCredit) < 0.01 ? 'Trial Balance waa isku deysan yahay (balanced).' : 'Waadarka ma isku deysana!'}
          </p>
        </div>
      )}

      {tab === 'Income Statement' && (
        <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-6 max-w-2xl">
          <h3 className="flex items-center gap-2 font-bold text-white text-lg mb-4"><FileSpreadsheet size={20} className="text-emerald-400" /> Income Statement</h3>
          <div className="space-y-2">
            <p className="text-charcoal-300 text-sm font-semibold uppercase">Dakhliga (Revenue)</p>
            {revenue.map((r) => (
              <div key={r.name} className="flex justify-between text-sm"><span className="text-charcoal-100">{r.name}</span><span className="text-emerald-400">{fmtMoney(-r.balance)}</span></div>
            ))}
            <div className="flex justify-between font-semibold border-t border-charcoal-700 pt-2"><span className="text-white">Wadarta Dakhliga</span><span className="text-emerald-400">{fmtMoney(totalRevenue)}</span></div>
            <p className="text-charcoal-300 text-sm font-semibold uppercase pt-3">Kharashaadka (Expenses)</p>
            {expenseRows.map((r) => (
              <div key={r.name} className="flex justify-between text-sm"><span className="text-charcoal-100">{r.name}</span><span className="text-red-400">{fmtMoney(r.balance)}</span></div>
            ))}
            <div className="flex justify-between font-semibold border-t border-charcoal-700 pt-2"><span className="text-white">Wadarta Kharashaadka</span><span className="text-red-400">{fmtMoney(totalExpense)}</span></div>
            <div className={`flex justify-between font-bold text-lg border-t-2 ${profit >= 0 ? 'border-emerald-500' : 'border-red-500'} pt-3 mt-3`}>
              <span className="text-white">{profit >= 0 ? "Faa'iido" : 'Khasaaro'}</span>
              <span className={profit >= 0 ? 'text-emerald-400' : 'text-red-400'}>{fmtMoney(Math.abs(profit))}</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'Balance Sheet' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">
          <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-6">
            <h3 className="font-bold text-white mb-4">Hantida (Assets)</h3>
            {assets.map((r) => <div key={r.name} className="flex justify-between text-sm mb-2"><span className="text-charcoal-100">{r.name}</span><span className="text-emerald-400">{fmtMoney(r.bal)}</span></div>)}
            <div className="flex justify-between font-bold border-t border-charcoal-700 pt-2 mt-2"><span className="text-white">Wadarta Hantida</span><span className="text-emerald-400">{fmtMoney(assets.reduce((s, r) => s + r.bal, 0))}</span></div>
          </div>
          <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-6">
            <h3 className="font-bold text-white mb-4">Deymaha & Ra'sumaalka</h3>
            {liabilities.map((r) => <div key={r.name} className="flex justify-between text-sm mb-2"><span className="text-charcoal-100">{r.name}</span><span className="text-amber-400">{fmtMoney(r.bal)}</span></div>)}
            {equity.map((r) => <div key={r.name} className="flex justify-between text-sm mb-2"><span className="text-charcoal-100">{r.name}</span><span className="text-blue-400">{fmtMoney(r.bal)}</span></div>)}
            <div className="flex justify-between text-sm mb-2"><span className="text-charcoal-100">Faa'iidada (Yooska)</span><span className="text-emerald-400">{fmtMoney(profit)}</span></div>
            <div className="flex justify-between font-bold border-t border-charcoal-700 pt-2 mt-2"><span className="text-white">Wadarta Liab + Equity</span><span className="text-emerald-400">{fmtMoney(liabilities.reduce((s, r) => s + r.bal, 0) + equity.reduce((s, r) => s + r.bal, 0) + profit)}</span></div>
          </div>
        </div>
      )}

      {showAddAcct && (
        <Modal title="Xisaab Cusub (COA)" onClose={() => setShowAddAcct(false)}>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Koodh</label><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="1400" /></div>
              <div className="col-span-2"><label className="block text-sm text-charcoal-300 mb-1.5">Magac</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="Xisaabta maaliyadda" /></div>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Nooc</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as CoaAccount['type'] })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                {(['Assets', 'Liabilities', 'Equity', 'Revenue', 'Expenses'] as const).map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveAccount} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Kaydi</button>
              <button onClick={() => setShowAddAcct(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}

      {showAddJe && (
        <Modal title="Jurnal Cusub (Debit / Credit)" onClose={() => setShowAddJe(false)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Taariikh</label><input type="date" value={je.date} onChange={(e) => setJe({ ...je, date: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Qaddar ($)</label><input type="number" min="0" value={je.amount} onChange={(e) => setJe({ ...je, amount: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="100" /></div>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Sharraxaad</label><input value={je.desc} onChange={(e) => setJe({ ...je, desc: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="Tus: Iibka membership-ka" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Debit</label>
                <select value={je.debitAcct} onChange={(e) => setJe({ ...je, debitAcct: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  <option value="">Dooro...</option>
                  {coa.map((a) => <option key={a.id} value={a.id}>{a.code} - {a.name}</option>)}
                </select>
              </div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Credit</label>
                <select value={je.creditAcct} onChange={(e) => setJe({ ...je, creditAcct: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                  <option value="">Dooro...</option>
                  {coa.map((a) => <option key={a.id} value={a.id}>{a.code} - {a.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveJe} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Kaydi Jurnal-ka</button>
              <button onClick={() => setShowAddJe(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function EmptyRowInline() {
  return <div className="text-center text-charcoal-400 py-8 text-sm bg-charcoal-800 rounded-xl border border-charcoal-700">Xog lama helin.</div>;
}
