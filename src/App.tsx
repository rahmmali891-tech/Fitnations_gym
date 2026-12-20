import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, Users, IdCard, CreditCard, QrCode, BookOpen, Wallet, Landmark,
  UserCog, Megaphone, Truck, ShoppingBag, Dumbbell, Settings, LogOut, Menu, X,
  Bot, ShieldX, Activity,
} from 'lucide-react';
import { useSession, getUsers, logout, saveUsers } from './lib/auth';
import { canAccess, visibleNav, ROLE_LABELS } from './lib/permissions';
import { useLocalStorage } from './lib/store';
import {
  seedPlans, seedMembers, seedAttendance, seedPayments, seedExpenses, seedTrainers,
  seedEmployees, seedCampaigns, seedLeads, seedPromotions, seedSuppliers, seedSupplyOrders,
  seedInventory, seedWorkoutPlans, seedAssignments, seedCoa, seedJournal,
} from './lib/seed';
import type { Order, PayrollRun, User } from './lib/types';

import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Members from './components/Members';
import Memberships from './components/Memberships';
import Payments from './components/Payments';
import QrAttendance from './components/QrAttendance';
import Accounting from './components/Accounting';
import Finance from './components/Finance';
import CashManagement from './components/CashManagement';
import Hrm from './components/Hrm';
import Marketing from './components/Marketing';
import SupplyChain from './components/SupplyChain';
import WorkoutManagement from './components/WorkoutManagement';
import Delivery from './components/Delivery';
import UserManagement from './components/UserManagement';
import SettingsPage from './components/Settings';
import Chatbot from './components/Chatbot';
import { Toast } from './components/ui';

const ICONS: Record<string, React.ReactNode> = {
  dashboard: <LayoutDashboard size={18} />,
  members: <Users size={18} />,
  memberships: <IdCard size={18} />,
  payments: <CreditCard size={18} />,
  qr: <QrCode size={18} />,
  accounting: <BookOpen size={18} />,
  ledger: <Landmark size={18} />,
  finance: <Wallet size={18} />,
  cash: <Landmark size={18} />,
  hrm: <UserCog size={18} />,
  payroll: <CreditCard size={18} />,
  marketing: <Megaphone size={18} />,
  supply: <Truck size={18} />,
  delivery: <ShoppingBag size={18} />,
  workout: <Dumbbell size={18} />,
  users: <UserCog size={18} />,
  settings: <Settings size={18} />,
};

type Notify = (kind: 'success' | 'error' | 'info', text: string) => void;

export default function App() {
  const user = useSession();
  const [users, setUsers] = useLocalStorage<User[]>('fn_users_db_v2', () => getUsers());
  const [page, setPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [toast, setToast] = useState<{ kind: 'success' | 'error' | 'info'; text: string } | null>(null);

  const notify: Notify = (kind, text) => {
    setToast({ kind, text });
    window.clearTimeout((notify as unknown as { t?: number }).t);
    (notify as unknown as { t?: number }).t = window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // sync users list into auth storage so session validation sees updates
  useEffect(() => {
    saveUsers(users);
  }, [users]);

  const [members, setMembers] = useLocalStorage('fn_members', () => seedMembers());
  const [plans] = useLocalStorage('fn_plans', () => seedPlans);
  const [attendance, setAttendance] = useLocalStorage('fn_attendance', () => seedAttendance());
  const [payments, setPayments] = useLocalStorage('fn_payments', () => seedPayments());
  const [expenses, setExpenses] = useLocalStorage('fn_expenses', () => seedExpenses());
  const [trainers] = useLocalStorage('fn_trainers', () => seedTrainers);
  const [employees, setEmployees] = useLocalStorage('fn_employees', () => seedEmployees);
  const [payroll, setPayroll] = useLocalStorage<PayrollRun[]>('fn_payroll', () => []);
  const [campaigns, setCampaigns] = useLocalStorage('fn_campaigns', () => seedCampaigns);
  const [leads, setLeads] = useLocalStorage('fn_leads', () => seedLeads);
  const [promotions, setPromotions] = useLocalStorage('fn_promotions', () => seedPromotions);
  const [suppliers, setSuppliers] = useLocalStorage('fn_suppliers', () => seedSuppliers);
  const [supplyOrders, setSupplyOrders] = useLocalStorage('fn_supply_orders', () => seedSupplyOrders);
  const [inventory, setInventory] = useLocalStorage('fn_inventory', () => seedInventory);
  const [workoutPlans, setWorkoutPlans] = useLocalStorage('fn_workout_plans', () => seedWorkoutPlans);
  const [assignments, setAssignments] = useLocalStorage('fn_assignments', () => seedAssignments());
  const [orders, setOrders] = useLocalStorage<Order[]>('fn_orders', () => []);
  const [coa, setCoa] = useLocalStorage('fn_coa', () => seedCoa);
  const [journal, setJournal] = useLocalStorage('fn_journal', () => seedJournal());

  const nav = useMemo(() => {
    const items = visibleNav(user);
    const sections: Record<string, typeof items> = {};
    items.forEach((i) => {
      if (!sections[i.section]) sections[i.section] = [];
      sections[i.section].push(i);
    });
    return sections;
  }, [user]);

  if (!user) {
    return <Login onLogin={() => { window.location.reload(); }} />;
  }

  const allowed = canAccess(user, page);
  const activePage = allowed ? page : 'dashboard';
  const allowedList = visibleNav(user);
  if (!allowed && !allowedList.some((n) => n.id === page)) {
    // page exists but not permitted
  }
  const render = () => {
    if (!allowed) {
      return (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <span className="bg-red-500/10 border border-red-500/40 p-4 rounded-2xl mb-4"><ShieldX size={40} className="text-red-400" /></span>
          <h2 className="text-xl font-bold text-white mb-2">Ma lihid oggolaanshaha gelitaanka qaybtaan.</h2>
          <p className="text-charcoal-300 text-sm">La xidiiq Admin-ka haddii aad u baahantahay fasaxa qaybtan.</p>
        </div>
      );
    }
    switch (activePage) {
      case 'dashboard': return <Dashboard members={members} plans={plans} payments={payments} expenses={expenses} attendance={attendance} trainers={trainers} />;
      case 'members': return <Members members={members} setMembers={setMembers} plans={plans} currentUser={user} onQr={(m) => setPage('qr')} notify={notify} />;
      case 'memberships': return <Memberships members={members} setMembers={setMembers} plans={plans} payments={payments} notify={notify} />;
      case 'payments': return <Payments payments={payments} setPayments={setPayments} members={members} setMembers={setMembers} plans={plans} currentUser={user} notify={notify} />;
      case 'qr': return <QrAttendance members={members} plans={plans} attendance={attendance} setAttendance={setAttendance} currentUser={user} notify={notify} />;
      case 'accounting': return <Accounting coa={coa} setCoa={setCoa} journal={journal} setJournal={setJournal} payments={payments} expenses={expenses} notify={notify} />;
      case 'ledger': return <Accounting coa={coa} setCoa={setCoa} journal={journal} setJournal={setJournal} payments={payments} expenses={expenses} notify={notify} />;
      case 'finance': return <Finance payments={payments} expenses={expenses} setExpenses={setExpenses} notify={notify} />;
      case 'cash': return <CashManagement payments={payments} expenses={expenses} notify={notify} />;
      case 'hrm': return <Hrm employees={employees} setEmployees={setEmployees} payroll={payroll} setPayroll={setPayroll} trainers={trainers} currentUser={user} notify={notify} />;
      case 'payroll': return <Hrm employees={employees} setEmployees={setEmployees} payroll={payroll} setPayroll={setPayroll} trainers={trainers} currentUser={user} notify={notify} />;
      case 'marketing': return <Marketing campaigns={campaigns} setCampaigns={setCampaigns} leads={leads} setLeads={setLeads} promotions={promotions} setPromotions={setPromotions} currentUser={user} notify={notify} />;
      case 'supply': return <SupplyChain suppliers={suppliers} setSuppliers={setSuppliers} orders={supplyOrders} setOrders={setSupplyOrders} inventory={inventory} setInventory={setInventory} currentUser={user} notify={notify} />;
      case 'delivery': return <Delivery orders={orders} setOrders={setOrders} notify={notify} />;
      case 'workout': return <WorkoutManagement plans={workoutPlans} setPlans={setWorkoutPlans} assignments={assignments} setAssignments={setAssignments} members={members} trainers={trainers} currentUser={user} notify={notify} />;
      case 'users': return <UserManagement users={users} setUsers={setUsers} currentUser={user} notify={notify} />;
      case 'settings': return <SettingsPage notify={notify} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-charcoal-900">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-charcoal-800 border-r border-charcoal-700 transition-transform duration-200 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-charcoal-700">
          <span className="bg-emerald-500 p-1.5 rounded-xl"><Dumbbell size={18} className="text-black" /></span>
          <span className="font-bold text-white">FitNation <span className="text-emerald-400">Gym</span></span>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden text-charcoal-400 hover:text-white"><X size={20} /></button>
        </div>
        <nav className="p-3 overflow-y-auto h-[calc(100vh-4rem)]">
          {Object.entries(nav).map(([section, items]) => (
            <div key={section} className="mb-4">
              <p className="text-[10px] uppercase tracking-widest text-charcoal-500 px-3 mb-1.5 font-semibold">{section}</p>
              {items.map((i) => (
                <button
                  key={i.id}
                  onClick={() => { setPage(i.id); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors mb-0.5 ${
                    page === i.id
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                      : 'text-charcoal-300 hover:text-white hover:bg-charcoal-700'
                  }`}
                >
                  {ICONS[i.id]} {i.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 h-16 px-4 lg:px-6 bg-charcoal-800/90 backdrop-blur border-b border-charcoal-700">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-charcoal-700 text-charcoal-300"><Menu size={20} /></button>
          <div className="hidden sm:flex items-center gap-2 text-sm text-charcoal-300">
            <Activity size={16} className="text-emerald-400" />
            <span className="font-medium text-white">{allowedList.find((n) => n.id === activePage)?.label ?? 'Dashboard'}</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button onClick={() => setChatOpen(true)} className="flex items-center gap-2 bg-charcoal-700 hover:bg-charcoal-600 text-charcoal-100 px-3 py-2 rounded-xl text-sm font-medium transition-colors">
              <Bot size={16} className="text-emerald-400" /> <span className="hidden sm:inline">Caawiye</span>
            </button>
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-white leading-tight">{user.fullName}</p>
              <p className="text-xs text-emerald-400">{ROLE_LABELS[user.role]}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-sm">
              {user.fullName.split(' ').map((w) => w[0]).slice(0, 2).join('')}
            </div>
            <button onClick={() => { logout(); window.location.reload(); }} className="flex items-center gap-1.5 bg-red-600/90 hover:bg-red-500 text-white px-3 py-2 rounded-xl text-sm font-medium transition-colors">
              <LogOut size={15} /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="p-4 lg:p-6">{render()}</main>
      </div>

      <Chatbot plans={plans} open={chatOpen} onClose={() => setChatOpen(false)} />
      {toast && <Toast kind={toast.kind} text={toast.text} />}
    </div>
  );
}
