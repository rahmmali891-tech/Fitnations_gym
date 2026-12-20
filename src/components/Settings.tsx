import { RefreshCcw, Database, Palette, Info } from 'lucide-react';
import { PageHeader } from './ui';
import { resetAllData } from '../lib/store';
import { seedCoa, seedCampaigns, seedEmployees, seedInventory, seedLeads, seedPromotions, seedSuppliers, seedSupplyOrders, seedTrainers, seedWorkoutPlans, seedAssignments, seedPlans, seedMembers, seedAttendance, seedPayments, seedExpenses, seedJournal } from '../lib/seed';
import { DEFAULT_USERS, saveUsers } from '../lib/auth';
import type { User } from '../lib/types';

interface Props {
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

export default function Settings({ notify }: Props) {
  const reseed = () => {
    resetAllData();
    // re-seed every store with fresh demo data
    localStorage.setItem('fn_plans', JSON.stringify(seedPlans));
    localStorage.setItem('fn_members', JSON.stringify(seedMembers()));
    localStorage.setItem('fn_attendance', JSON.stringify(seedAttendance()));
    localStorage.setItem('fn_payments', JSON.stringify(seedPayments()));
    localStorage.setItem('fn_expenses', JSON.stringify(seedExpenses()));
    localStorage.setItem('fn_trainers', JSON.stringify(seedTrainers));
    localStorage.setItem('fn_employees', JSON.stringify(seedEmployees));
    localStorage.setItem('fn_payroll', JSON.stringify([]));
    localStorage.setItem('fn_campaigns', JSON.stringify(seedCampaigns));
    localStorage.setItem('fn_leads', JSON.stringify(seedLeads));
    localStorage.setItem('fn_promotions', JSON.stringify(seedPromotions));
    localStorage.setItem('fn_suppliers', JSON.stringify(seedSuppliers));
    localStorage.setItem('fn_supply_orders', JSON.stringify(seedSupplyOrders));
    localStorage.setItem('fn_inventory', JSON.stringify(seedInventory));
    localStorage.setItem('fn_workout_plans', JSON.stringify(seedWorkoutPlans));
    localStorage.setItem('fn_assignments', JSON.stringify(seedAssignments()));
    localStorage.setItem('fn_orders', JSON.stringify([]));
    localStorage.setItem('fn_coa', JSON.stringify(seedCoa));
    localStorage.setItem('fn_journal', JSON.stringify(seedJournal()));
    saveUsers(DEFAULT_USERS);
    notify('success', 'Xogta demo-ka dib loo soo dejiyay. Bogga la cusboonaysii.');
    setTimeout(() => window.location.reload(), 800);
  };

  return (
    <div>
      <PageHeader title="Dejinta System-ka" subtitle="Maamulka xogta demo & macluumaadka" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Database size={20} className="text-emerald-400" />
            <h3 className="font-semibold text-white">Xogta Demo-ka</h3>
          </div>
          <p className="text-sm text-charcoal-300 mb-4">Dhammaan xogta (xubnaha, lacag-bixinnada, shaqaalaha, iwm.) waxaa lagu kaydiyay browser-kaaga (localStorage). Waxaad dib u soo dejisan kartaa xogta tijaabada ee asalka ah wakigta kasta.</p>
          <button onClick={reseed} className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors">
            <RefreshCcw size={16} /> Dib u deji Xogta Demo-ka
          </button>
          <p className="text-xs text-amber-400 mt-3">Digniin: Tani waa la tirtiri doontaa dhammaan isbedelada aad samaysay!</p>
        </div>

        <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Palette size={20} className="text-emerald-400" />
            <h3 className="font-semibold text-white">Naqshadda</h3>
          </div>
          <ul className="text-sm text-charcoal-300 space-y-2">
            <li>Midabada: Madow, Caddaan, Cagaar (Emerald) & Dark Charcoal</li>
            <li>Sidebar: dhinaca bidix (mobile: hamburger menu)</li>
            <li>Top Navigation: hore, leh magaca user-ka & Logout</li>
            <li>Responsive: Computer, Tablet & Mobile</li>
            <li>Af-Soomaali: dhammaan qoraallada & fariimaha</li>
          </ul>
        </div>

        <div className="bg-charcoal-800 border border-charcoal-700 rounded-xl p-5 lg:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <Info size={20} className="text-blue-400" />
            <h3 className="font-semibold text-white">Ku saabsan System-ka</h3>
          </div>
          <p className="text-sm text-charcoal-300">
            <span className="text-white font-medium">FitNation Gym Management</span> — nidaam dhammaystiran oo maamulka gym-ka: xubnaha, membership-ka, QR imaanshaha, accounting, finance, cash, HRM, suuqgeynta, sahayda, jimicsiga, iibka cuntooyinka & chatbot.
          </p>
          <p className="text-xs text-charcoal-400 mt-3">System-kani waa mashruuc waxbarasho (Demo), mana aha nidaam amni oo ku habboon xog maaliyadeed ama xog shaqsiyeed oo dhab ah.</p>
        </div>
      </div>
    </div>
  );
}
