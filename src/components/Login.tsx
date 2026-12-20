import { useState } from 'react';
import { Dumbbell, LogIn, Eye, EyeOff, ShieldX } from 'lucide-react';
import { login } from '../lib/auth';
import { GYM_INTERIOR } from '../lib/seed';
import { DEMO_ACCOUNTS, ROLE_LABELS } from '../lib/permissions';
import type { User } from '../lib/types';

export default function Login({ onLogin }: { onLogin: (u: User) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(username, password);
    if (res.error || !res.user) {
      setError(res.error ?? 'Khalad ayaa dhacay.');
      return;
    }
    setError('');
    onLogin(res.user);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left: brand image */}
      <div className="relative lg:w-1/2 h-56 lg:h-auto overflow-hidden">
        <img src={GYM_INTERIOR} alt="FitNation Gym" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/30" />
        <div className="relative z-10 h-full flex flex-col justify-end p-8 lg:p-14">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-emerald-500 p-3 rounded-2xl shadow-lg shadow-emerald-500/30"><Dumbbell size={28} className="text-black" /></span>
            <h1 className="text-3xl lg:text-4xl font-black text-white tracking-tight">FitNation <span className="text-emerald-400">Gym</span></h1>
          </div>
          <p className="text-charcoal-200 max-w-md">Nidaamka dhammaystiran ee maamulka gym-ka: xubnaha, membership, QR imaanshaha, maaliyadda & wado qaybaha kale.</p>
        </div>
      </div>

      {/* Right: login form */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 bg-charcoal-900">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold text-white mb-1">Ku soo dhawoow</h2>
          <p className="text-charcoal-300 text-sm mb-8">Geli username & password-kaaga si aad u galo system-ka.</p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm text-charcoal-300 mb-1.5">Username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                placeholder="tus: admin"
                className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-white placeholder:text-charcoal-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-charcoal-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="••••"
                  className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 pr-12 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-white transition-colors">
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/40 rounded-xl px-4 py-3 text-sm text-red-300">
                <ShieldX size={16} className="shrink-0" /> {error}
              </div>
            )}

            <button type="submit" className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl transition-colors shadow-lg shadow-emerald-600/20">
              <LogIn size={18} /> Gal System-ka
            </button>
          </form>

          <div className="mt-8 bg-charcoal-800 border border-charcoal-700 rounded-2xl p-4">
            <p className="text-xs text-charcoal-400 uppercase tracking-wide mb-3">Akoonnada Demo (guji si aad u buuxiso)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((a) => (
                <button
                  key={a.username}
                  onClick={() => { setUsername(a.username); setPassword(a.password); setError(''); }}
                  className="text-left bg-charcoal-700 hover:bg-charcoal-600 rounded-xl px-3 py-2 transition-colors"
                >
                  <p className="text-white text-sm font-medium">{ROLE_LABELS[a.role]}</p>
                  <p className="text-charcoal-400 text-xs font-mono">{a.username} / {a.password}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
