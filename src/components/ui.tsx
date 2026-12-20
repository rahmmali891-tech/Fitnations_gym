import { useEffect, type ReactNode } from 'react';
import { X, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export function Modal({ title, children, onClose, wide }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 animate-fadeIn" onClick={onClose}>
      <div
        className={`bg-charcoal-800 border border-charcoal-700 rounded-2xl w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto shadow-2xl animate-slideUp`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-charcoal-700 sticky top-0 bg-charcoal-800 z-10">
          <h3 className="font-bold text-white">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-charcoal-700 text-charcoal-300 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

type ToastKind = 'success' | 'error' | 'info';
export function Toast({ kind, text }: { kind: ToastKind; text: string }) {
  const styles: Record<ToastKind, string> = {
    success: 'bg-emerald-600 border-emerald-400',
    error: 'bg-red-600 border-red-400',
    info: 'bg-blue-600 border-blue-400',
  };
  const Icon = kind === 'success' ? CheckCircle2 : kind === 'error' ? AlertTriangle : Info;
  return (
    <div className={`fixed bottom-6 right-6 z-[60] flex items-center gap-2 px-4 py-3 rounded-xl text-white text-sm font-medium shadow-2xl border ${styles[kind]} animate-slideUp max-w-sm`}>
      <Icon size={18} className="shrink-0" />
      <span>{text}</span>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        {subtitle && <p className="text-sm text-charcoal-300 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, icon, accent = 'emerald', sub }: { label: string; value: string; icon: ReactNode; accent?: 'emerald' | 'red' | 'blue' | 'amber'; sub?: string }) {
  const accents: Record<string, string> = {
    emerald: 'bg-emerald-500/10 text-emerald-400',
    red: 'bg-red-500/10 text-red-400',
    blue: 'bg-blue-500/10 text-blue-400',
    amber: 'bg-amber-500/10 text-amber-400',
  };
  return (
    <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-4 hover:border-emerald-500/40 transition-colors">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-xs text-charcoal-300 uppercase tracking-wide">{label}</p>
          <p className="text-xl font-bold text-white mt-1 truncate">{value}</p>
          {sub && <p className="text-xs text-charcoal-400 mt-1">{sub}</p>}
        </div>
        <div className={`p-2 rounded-lg ${accents[accent]}`}>{icon}</div>
      </div>
    </div>
  );
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-charcoal-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-charcoal-800/60 text-left">
            {head.map((h) => (
              <th key={h} className="px-4 py-3 text-xs font-semibold text-charcoal-300 uppercase tracking-wider whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-charcoal-700">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <td className={`px-4 py-3 text-charcoal-100 whitespace-nowrap ${className}`}>{children}</td>;
}

export function Badge({ children, tone = 'gray' }: { children: ReactNode; tone?: 'green' | 'red' | 'yellow' | 'blue' | 'gray' }) {
  const tones: Record<string, string> = {
    green: 'bg-emerald-500/15 text-emerald-400',
    red: 'bg-red-500/15 text-red-400',
    yellow: 'bg-amber-500/15 text-amber-400',
    blue: 'bg-blue-500/15 text-blue-400',
    gray: 'bg-charcoal-600/50 text-charcoal-200',
  };
  return <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function EmptyRow({ span }: { span: number }) {
  return (
    <tr>
      <td colSpan={span} className="px-4 py-8 text-center text-charcoal-400 text-sm">Xog lama helin.</td>
    </tr>
  );
}
