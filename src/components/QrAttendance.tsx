import { useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode as QrIcon, ScanLine, CheckCircle2, XCircle, Search, Printer } from 'lucide-react';
import type { Attendance, Member, Plan } from '../lib/types';
import { PageHeader, Table, Td, Badge, EmptyRow, StatCard } from './ui';
import { fmtDate, todayISO, uid } from '../lib/format';
import { Modal } from './ui';

interface Props {
  members: Member[];
  plans: Plan[];
  attendance: Attendance[];
  setAttendance: (a: Attendance[]) => void;
  currentUser: { fullName: string };
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

export default function QrAttendance({ members, plans, attendance, setAttendance, notify }: Props) {
  const [qrData, setQrData] = useState<{ member: Member; img: string } | null>(null);
  const [scanInput, setScanInput] = useState('');
  const [scanResult, setScanResult] = useState<{ ok: boolean; msg: string; member?: Member } | null>(null);

  const today = todayISO();
  const todayCount = attendance.filter((a) => a.date === today).length;

  const generateQr = async (m: Member) => {
    const img = await QRCode.toDataURL(`FITNATION:${m.code}`, { width: 240, margin: 1, color: { dark: '#0f1512', light: '#ffffff' } });
    setQrData({ member: m, img });
  };

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = scanInput.trim();
    if (!raw) return;
    const code = raw.replace('FITNATION:', '').trim();
    const m = members.find((x) => x.code.toLowerCase() === code.toLowerCase());
    if (!m) {
      setScanResult({ ok: false, msg: 'QR-kaan lama garanayo. Xubin lama helin.' });
      notify('error', 'QR-kaan lama garanayo.');
      setScanInput('');
      return;
    }
    if (!m.active) {
      setScanResult({ ok: false, msg: `Membership-ka ${m.fullName} wuu dhacay. Fadlan la cusboonaysii.`, member: m });
      notify('error', 'Membership-ku wuu dhacay.');
      setScanInput('');
      return;
    }
    const already = attendance.find((a) => a.memberId === m.id && a.date === today);
    if (already) {
      setScanResult({ ok: false, msg: `${m.fullName} horey u galay gym-ka maanta (${already.time}). Lama diiwaan gelin laba jeer.`, member: m });
      notify('info', 'Imaanshaha maanta horey loo diiwaan geliyay.');
      setScanInput('');
      return;
    }
    const rec: Attendance = {
      id: uid('att-'),
      memberId: m.id,
      memberName: m.fullName,
      date: today,
      time: new Date().toTimeString().slice(0, 5),
      method: 'qr',
    };
    setAttendance([rec, ...attendance]);
    setScanResult({ ok: true, msg: `Imaanshaha ${m.fullName} si guul leh loo diiwaan geliyay!`, member: m });
    notify('success', `Imaanshaha ${m.fullName} la diiwaan geliyay.`);
    setScanInput('');
  };

  const scanPreview = useMemo(() => {
    if (!scanResult?.member) return null;
    const m = scanResult.member;
    const plan = plans.find((p) => p.id === m.planId);
    return { m, plan };
  }, [scanResult, plans]);

  const recent = attendance.slice(0, 15);

  return (
    <div>
      <PageHeader title="QR Code Imaanshaha" subtitle="Soo saar QR xubinta & xaqiiji imaanshaha" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Imaanshaha Maanta" value={String(todayCount)} icon={<CheckCircle2 size={20} />} accent="emerald" />
        <StatCard label="Xubnaha Firfircoon" value={String(members.filter((m) => m.active).length)} icon={<QrIcon size={20} />} accent="blue" />
        <StatCard label="Dhammaan Imaanshaha" value={String(attendance.length)} icon={<ScanLine size={20} />} accent="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-5">
          <h3 className="font-semibold text-white mb-1">Xaqiijinta Imaanshaha (Scan)</h3>
          <p className="text-xs text-charcoal-400 mb-4">Geli koodhka QR-ka (tus.: FITNATION:FN-0001) ama scan-garee.</p>
          <form onSubmit={handleScan} className="flex gap-2">
            <input
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="FITNATION:FN-0001"
              className="flex-1 bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
            />
            <button type="submit" className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors">
              <ScanLine size={16} /> Xaqiiji
            </button>
          </form>

          {scanResult && (
            <div className={`mt-4 rounded-xl border p-4 ${scanResult.ok ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-red-500/50 bg-red-500/10'}`}>
              <div className="flex items-center gap-2 font-semibold">
                {scanResult.ok ? <CheckCircle2 size={18} className="text-emerald-400" /> : <XCircle size={18} className="text-red-400" />}
                <span className={scanResult.ok ? 'text-emerald-300' : 'text-red-300'}>{scanResult.msg}</span>
              </div>
              {scanPreview && (
                <div className="mt-3 flex items-center gap-3">
                  <img src={scanPreview.m.photoUrl} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-charcoal-600" />
                  <div className="text-sm">
                    <p className="text-white font-medium">{scanPreview.m.fullName} <span className="text-charcoal-400 font-mono">({scanPreview.m.code})</span></p>
                    <p className="text-charcoal-300">{scanPreview.plan?.name} — dhamaadka: {fmtDate(scanPreview.m.endDate)}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-5">
          <h3 className="font-semibold text-white mb-1">QR Code Xubinta</h3>
          <p className="text-xs text-charcoal-400 mb-4">Raadi xubin si aad u soo saarto QR code u gaar ah.</p>
          <QrPicker members={members} onPick={generateQr} />
          {qrData && (
            <div className="mt-4 flex flex-col items-center gap-3">
              <div className="bg-white p-3 rounded-xl">
                <img src={qrData.img} alt="QR Code" className="w-40 h-40" />
              </div>
              <p className="text-white font-medium">{qrData.member.fullName} <span className="font-mono text-emerald-400">{qrData.member.code}</span></p>
              <button
                onClick={() => {
                  const w = window.open('', '_blank');
                  if (!w) { notify('error', 'Furista printer-ka way fashilantay.'); return; }
                  w.document.write(`<html><head><title>QR ${qrData.member.code}</title></head><body style="text-align:center;font-family:sans-serif"><h2>FitNation Gym</h2><h3>${qrData.member.fullName} (${qrData.member.code})</h3><img src="${qrData.img}" onload="window.print()" /></body></html>`);
                  w.document.close();
                }}
                className="flex items-center gap-2 bg-charcoal-700 hover:bg-charcoal-600 text-white px-4 py-2 rounded-xl text-sm transition-colors"
              >
                <Printer size={15} /> Daabac QR-ka
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <h3 className="font-semibold text-white mb-4">Taariikhda Imaanshaha (Ugu dambeeyay)</h3>
        <Table head={['Taariikh', 'Waqtiga', 'Xubin', 'Habka', 'Xaalad']}>
          {recent.length === 0 && <EmptyRow span={5} />}
          {recent.map((a) => (
            <tr key={a.id} className="hover:bg-charcoal-800/50">
              <Td>{fmtDate(a.date)}</Td>
              <Td>{a.time}</Td>
              <Td className="font-medium">{a.memberName}</Td>
              <Td><Badge tone={a.method === 'qr' ? 'green' : 'gray'}>{a.method === 'qr' ? 'QR Scan' : 'Gacanta'}</Badge></Td>
              <Td><Badge tone="green">La diiwaan geliyay</Badge></Td>
            </tr>
          ))}
        </Table>
      </div>

      {qrData && <Modal title={`QR: ${qrData.member.fullName}`} onClose={() => setQrData(null)}>
        <div className="flex flex-col items-center gap-3">
          <img src={qrData.img} alt="QR" className="w-48 h-48 bg-white p-2 rounded-xl" />
          <p className="text-charcoal-300 text-sm font-mono">FITNATION:{qrData.member.code}</p>
        </div>
      </Modal>}
    </div>
  );
}

function QrPicker({ members, onPick }: { members: Member[]; onPick: (m: Member) => void }) {
  const [q, setQ] = useState('');
  const list = members.filter((m) => (m.fullName + m.code).toLowerCase().includes(q.toLowerCase())).slice(0, 6);
  return (
    <div>
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Raadi xubin..." className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
      </div>
      <div className="space-y-1.5 max-h-44 overflow-y-auto">
        {list.map((m) => (
          <button key={m.id} onClick={() => onPick(m)} className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-charcoal-700 transition-colors text-left">
            <img src={m.photoUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
            <div className="min-w-0">
              <p className="text-sm text-white truncate">{m.fullName}</p>
              <p className="text-xs text-charcoal-400 font-mono">{m.code}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
