import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import type { ChatMsg } from '../lib/types';
import { fmtMoney } from '../lib/format';
import type { Plan } from '../lib/types';

interface Props {
  plans: Plan[];
  open: boolean;
  onClose: () => void;
}

const SUGGESTIONS = [
  'Membership-yada qiimaha',
  'Sidee loo isticmaalaa QR-ka?',
  'Talo jimicsi bilow ah',
  'Cunto caafimaad leh iyo protein',
];

export function botReply(text: string, plans: Plan[]): string {
  const t = text.toLowerCase();
  if (t.includes('membership') || t.includes('qiimo') || t.includes('lacag') || t.includes('bille') || t.includes('sannad')) {
    return plans.map((p) => `${p.name}: ${fmtMoney(p.price)} (${p.months} bilood)`).join('\n') + '\n\nWaxaad ku diiwaan gelisan kartaa qaybta "Xubnaha" hore.';
  }
  if (t.includes('qr') || t.includes('imaanshah') || t.includes('scan')) {
    return 'QR Code-ka xubin kastaa wuu leeyahay. Marka aad timaado gym-ka, QR-kaaga la scan-gareeyo reception-ka, imaanshahaaga si toos ah ayaa la diiwaan gelinayaa. Imaanshaha isla maalinta laba jeer lama diiwaan gelin karo.';
  }
  if (t.includes('jimicsi') || t.includes('tababar') || t.includes('workout') || t.includes('qorsh')) {
    return 'Waxaan kugula talinayaa inaad bilowdo qorsho Bilow ah: 3 maalmood toddobaadkii (Isniin, Arbac, Jimce) oo ka kooban cardio 20 daqiiqo + dumbbells fudud. Ka dib 4 toddobaad, u gudub qorsho Dhexdhexaad ah. Tababarayada gym-ka waxay kaa caawin karaan qorsho gaar ah!';
  }
  if (t.includes('cunto') || t.includes('protein') || t.includes('cunt') || t.includes('gaarsii') || t.includes('delivery') || t.includes('iib')) {
    return 'Qaybta "Iibka & Gaarsiinta" waxaad ka iibsan kartaa cuntooyin caafimaad leh, protein, cabitaanno iyo miro cusub. Gaadhiga ku dar alaabta, geli cinwaanka gaarsiinta, oo dalbo. La soco dalabkaaga halkaas.';
  }
  if (t.includes('user') || t.includes('isticmaal') || t.includes('password') || t.includes('geli') || t.includes('login')) {
    return 'System-ka waxaa loo gelayaa username & password. Admin-ku wuxuu abuuri karaa isticmaaleyo cusub oo leh password bilow ah. Haddii aad illowday password-kaaga, la xidiiq Admin-ka inuu ku beddelo. Qaybaha aan fasaxa u hayn lama furi karo.';
  }
  if (t.includes('saac') || t.includes('waqti') || t.includes('go\'do') || t.includes('furan')) {
    return 'FitNation Gym waxuu furan yahay 6:00 subaxnimo ilaa 10:00 habeenkii, ama maalintii Jimce iyo Sabti 8:00 ilaa 9:00.';
  }
  if (t.includes('salaan') || t.includes('hello') || t.includes('hi') || t.includes('asc')) {
    return 'Salaan! Waan kaa caawin karaa su\'aalo ku saabsan membership-ka, jimicsiga, cuntada caafimaad leh, iyo isticmaalka system-ka. Waa maxay su\'aashaada?';
  }
  return 'Waa i sax! Waan fahmay. Waxaan kaa caawin karaa: membership-yada, QR imaanshaha, qorshayaasha jimicsiga, cuntooyinka caafimaad leh & iibka, iyo isticmaalka system-ka. Fadlan cadee su\'aashaada.';
}

export default function Chatbot({ plans, open, onClose }: Props) {
  const [msgs, setMsgs] = useState<ChatMsg[]>([
    { from: 'bot', text: 'Salaan! Ana waa FitNation Assistant. sidee aan kaa caawin karaa maanta? (Tani waa chatbot demo ah — jawaabaha waa mid toos ah.)', time: new Date().toTimeString().slice(0, 5) },
  ]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, open]);

  const send = (text?: string) => {
    const val = (text ?? input).trim();
    if (!val) return;
    const time = new Date().toTimeString().slice(0, 5);
    setMsgs((prev) => [...prev, { from: 'user', text: val, time }]);
    setInput('');
    setTimeout(() => {
      setMsgs((prev) => [...prev, { from: 'bot', text: botReply(val, plans), time }]);
    }, 400);
  };

  if (!open) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[70] w-[calc(100vw-2rem)] max-w-sm bg-charcoal-800 border border-charcoal-700 rounded-2xl shadow-2xl flex flex-col animate-slideUp" style={{ height: '480px' }}>
      <div className="flex items-center justify-between px-4 py-3 bg-emerald-600 rounded-t-2xl">
        <div className="flex items-center gap-2">
          <span className="bg-white/20 p-1.5 rounded-lg"><Bot size={18} /></span>
          <div>
            <p className="text-white font-semibold text-sm">FitNation Assistant</p>
            <p className="text-emerald-100 text-xs">Demo chatbot · waan jawaabayaa</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/20 text-white transition-colors"><X size={18} /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm whitespace-pre-line ${m.from === 'user' ? 'bg-emerald-600 text-white rounded-br-md' : 'bg-charcoal-700 text-charcoal-100 rounded-bl-md'}`}>
              {m.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto">
        {SUGGESTIONS.map((s) => (
          <button key={s} onClick={() => send(s)} className="flex items-center gap-1 shrink-0 bg-charcoal-700 hover:bg-charcoal-600 text-charcoal-200 text-xs px-2.5 py-1.5 rounded-full transition-colors">
            <Sparkles size={11} className="text-emerald-400" /> {s}
          </button>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 p-3 border-t border-charcoal-700">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Qor su'aashaada..." className="flex-1 bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
        <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white p-2.5 rounded-xl transition-colors"><Send size={18} /></button>
      </form>
    </div>
  );
}
