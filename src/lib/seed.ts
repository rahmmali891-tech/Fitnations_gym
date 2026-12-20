import type {
  Attendance, Campaign, CoaAccount, Employee, Expense, InventoryItem,
  JournalEntry, Lead, Member, Payment, Plan, Promotion, SupplyOrder,
  Supplier, Trainer, WorkoutPlan,
} from './types';
import { addMonths, todayISO } from './format';

export const GYM_HERO =
  'https://images.pexels.com/photos/4720773/pexels-photo-4720773.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const GYM_WOMAN =
  'https://images.pexels.com/photos/863986/pexels-photo-863986.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const GYM_TRAINER =
  'https://images.pexels.com/photos/416754/pexels-photo-416754.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const GYM_EQUIPMENT =
  'https://images.pexels.com/photos/669580/pexels-photo-669580.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const GYM_EQUIPMENT2 =
  'https://images.pexels.com/photos/3999606/pexels-photo-3999606.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const FOOD_SALAD =
  'https://images.pexels.com/photos/4871111/pexels-photo-4871111.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const FOOD_QUINO =
  'https://images.pexels.com/photos/6895775/pexels-photo-6895775.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const FOOD_VEGGIE =
  'https://images.pexels.com/photos/3807050/pexels-photo-3807050.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const FOOD_CORN =
  'https://images.pexels.com/photos/5514818/pexels-photo-5514818.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const PROTEIN1 =
  'https://images.pexels.com/photos/13779116/pexels-photo-13779116.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const PROTEIN2 =
  'https://images.pexels.com/photos/13779103/pexels-photo-13779103.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const SHAKER =
  'https://images.pexels.com/photos/16412053/pexels-photo-16412053.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const FRUITS =
  'https://images.pexels.com/photos/220911/pexels-photo-220911.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const FRUITS2 =
  'https://images.pexels.com/photos/10550259/pexels-photo-10550259.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const GYM_INTERIOR =
  'https://images.pexels.com/photos/40371849/pexels-photo-40371849.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const GYM_TREADMILLS =
  'https://images.pexels.com/photos/12250460/pexels-photo-12250460.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const GYM_YOGA =
  'https://images.pexels.com/photos/6339356/pexels-photo-6339356.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const GYM_PUSHUP =
  'https://images.pexels.com/photos/6390227/pexels-photo-6390227.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const GYM_KETTLEBELL =
  'https://images.pexels.com/photos/3766211/pexels-photo-3766211.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const GYM_COACH =
  'https://images.pexels.com/photos/6455906/pexels-photo-6455906.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
export const GYM_DUMBBELL_RACK =
  'https://images.pexels.com/photos/3916766/pexels-photo-3916766.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

const iso = (d: Date) => d.toISOString().slice(0, 10);
const ago = (days: number) => iso(new Date(Date.now() - days * 86400000));

export const seedPlans: Plan[] = [
  { id: 'pl-1', name: 'Membership Bille', months: 1, price: 30 },
  { id: 'pl-3', name: 'Membership Saddex-bille', months: 3, price: 80 },
  { id: 'pl-12', name: 'Membership Sannadle', months: 12, price: 280 },
];

const memberNames: [string, Member['gender']][] = [
  ['Cabdiraxmaan Yuusuf', 'lab'], ['Faadumo Cali', 'dumar'], ['Maxamed Aadan', 'lab'],
  ['Halima Maxamed', 'dumar'], ['Xasan Ibraahim', 'lab'], ['Layla Axmed', 'dumar'],
  ['Cabdiwali Nuur', 'lab'], ['Sagal Xuseen', 'dumar'], ['Yaasin Warsame', 'lab'],
  ['Hodan Abdirahman', 'dumar'], ['Guuleed Jama', 'lab'], ['Amina Shukri', 'dumar'],
  ['Ismail Xirsi', 'lab'], ['Deqa Sahra', 'dumar'], ['Bashir Omer', 'lab'],
  ['Naima Yusuf', 'dumar'], ['Khadar Gaani', 'lab'], ['Ubah Mahad', 'dumar'],
  ['Siciid Khalif', 'lab'], ['Roda Warsame', 'dumar'], ['Axmed Buux', 'lab'],
  ['Shukri Ismail', 'dumar'],
];

export const seedMembers = (): Member[] =>
  memberNames.map((m, i) => {
    const planId = ['pl-1', 'pl-3', 'pl-12'][i % 3];
    const plan = seedPlans.find((p) => p.id === planId)!;
    const start = ago(30 * (i % 6) + 5);
    const end = addMonths(start, plan.months);
    return {
      id: `m-${i + 1}`,
      code: `FN-${String(i + 1).padStart(4, '0')}`,
      fullName: m[0],
      gender: m[1],
      phone: `061-${String(1000000 + i * 54321).slice(0, 6)}`,
      email: i % 3 === 0 ? `member${i + 1}@gmail.com` : undefined,
      joinDate: start,
      planId,
      startDate: start,
      endDate: end,
      active: end >= todayISO(),
      photoUrl: m[1] === 'dumar' ? GYM_WOMAN : GYM_HERO,
    };
  });

export const seedTrainers: Trainer[] = [
  { id: 't-1', name: 'Maxamed Aadan', phone: '061-556677', specialty: 'Kabdho & Xoog', salary: 450, hireDate: '2024-01-15', active: true, photoUrl: GYM_TRAINER },
  { id: 't-2', name: 'Hodoan Barre', phone: '061-234567', specialty: 'Cardio & CrossFit', salary: 420, hireDate: '2024-03-20', active: true, photoUrl: GYM_HERO },
  { id: 't-3', name: 'Muna Isse', phone: '061-876543', specialty: 'Yoga & Stretching', salary: 380, hireDate: '2024-06-01', active: true, photoUrl: GYM_WOMAN },
  { id: 't-4', name: 'Jama Warsame', phone: '061-345678', specialty: 'Boxing', salary: 400, hireDate: '2025-01-10', active: false, photoUrl: GYM_COACH },
];

export const seedAttendance = (): Attendance[] => {
  const out: Attendance[] = [];
  for (let d = 0; d < 7; d++) {
    const n = 14 - d * 2;
    for (let i = 0; i < n; i++) {
      const mIdx = (i * 3 + d) % memberNames.length;
      out.push({
        id: `att-${d}-${i}`,
        memberId: `m-${mIdx + 1}`,
        memberName: memberNames[mIdx][0],
        date: ago(d),
        time: `${String(6 + ((i * 2) % 14)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`,
        method: i % 3 === 0 ? 'manual' : 'qr',
      });
    }
  }
  return out.reverse();
};

export const seedPayments = (): Payment[] => {
  const out: Payment[] = [];
  for (let i = 0; i < 40; i++) {
    const mIdx = i % memberNames.length;
    const plan = seedPlans[i % 3];
    out.push({
      id: `pay-${i + 1}`,
      date: ago(i * 4 + 1),
      memberId: `m-${mIdx + 1}`,
      memberName: memberNames[mIdx][0],
      description: `Bixinta ${plan.name}`,
      amount: plan.price,
      method: (['cash', 'mobile', 'bank'] as const)[i % 3],
      receivedBy: ['Halima Maxamed', 'Cabdiraxmaan Yuusuf'][i % 2],
    });
  }
  return out;
};

const expenseCats = ['Koronto', 'Biyo', 'Kiro', 'Mushahar', 'Qalab cusub', 'Nafaqo & Shaah', 'Suuqgeynta', 'Dayactir'];
export const seedExpenses = (): Expense[] => {
  const out: Expense[] = [];
  for (let i = 0; i < 30; i++) {
    const cat = expenseCats[i % expenseCats.length];
    out.push({
      id: `exp-${i + 1}`,
      date: ago(i * 6 + 2),
      category: cat,
      description: `${cat} - bisha ${new Date().getMonth() + 1}`,
      amount: 80 + ((i * 137) % 600),
      paidTo: ['Shirkadda Koronto', 'BECO Water', 'Sahaan Properties', 'Mushahar Shaqaale', 'GymPro Supplies'][i % 5],
      method: i % 2 === 0 ? 'cash' : 'bank',
    });
  }
  return out;
};

export const seedEmployees: Employee[] = [
  { id: 'e-1', name: 'Halima Maxamed', position: 'Receptionist', phone: '061-445566', salary: 250, hireDate: '2024-02-01', active: true, rating: 4.5, photoUrl: GYM_WOMAN },
  { id: 'e-2', name: 'Xasan Ibraahim', position: 'Accountant', phone: '061-334455', salary: 400, hireDate: '2024-01-05', active: true, rating: 4.8, photoUrl: GYM_HERO },
  { id: 'e-3', name: 'Nasra Daahir', position: 'Naxsoos (Cleaner)', phone: '061-998877', salary: 150, hireDate: '2024-05-12', active: true, leaveUntil: ago(-10), rating: 4 },
  { id: 'e-4', name: 'Warsame Cumar', position: 'Security', phone: '061-778899', salary: 180, hireDate: '2023-11-20', active: true, rating: 4.2, photoUrl: GYM_HERO },
  { id: 'e-5', name: 'Asha Baadi', position: 'Maamulka Xubnaha', phone: '061-101010', salary: 320, hireDate: '2024-04-18', active: false, rating: 3.9, photoUrl: GYM_WOMAN },
];

export const seedCampaigns: Campaign[] = [
  { id: 'c-1', name: 'Facebook Ads - Xilli-raad', channel: 'Facebook', budget: 500, spent: 380, leads: 64, conversions: 22, startDate: ago(30), endDate: ago(-15), status: 'firfircoon' },
  { id: 'c-2', name: 'TikTok Jimicsi Challenge', channel: 'TikTok', budget: 300, spent: 300, leads: 120, conversions: 35, startDate: ago(60), endDate: ago(20), status: 'dhammaaday' },
  { id: 'c-3', name: 'WhatsApp Broadcast', channel: 'WhatsApp', budget: 100, spent: 45, leads: 40, conversions: 12, startDate: ago(-5), endDate: ago(-35), status: 'qorsheysan' },
];

export const seedLeads: Lead[] = [
  { id: 'l-1', name: 'Nuura Faarax', phone: '061-401020', interest: 'Membership Bille', source: 'Facebook', date: ago(2), status: 'cusub' },
  { id: 'l-2', name: 'Gaashaan Abdi', phone: '061-402030', interest: 'Personal Training', source: 'Saaxiib', date: ago(4), status: 'la xiriiray' },
  { id: 'l-3', name: 'Raxma Jama', phone: '061-403040', interest: 'Membership Sannadle', source: 'Instagram', date: ago(6), status: 'xubin noqday' },
  { id: 'l-4', name: 'Cumar Shucayb', phone: '061-404050', interest: 'Cardio', source: 'Walk-in', date: ago(9), status: 'diidmay' },
];

export const seedPromotions: Promotion[] = [
  { id: 'pr-1', title: 'Qiimo-dhimis Ramadaan', code: 'RAMADAN20', discountPct: 20, validUntil: ago(-30), status: 'firfircoon' },
  { id: 'pr-2', title: 'Dalac Si Caddeesho Ah', code: 'WELCOME10', discountPct: 10, validUntil: ago(-10), status: 'firfircoon' },
  { id: 'pr-3', title: 'Dalac xilliga xagaaga', code: 'SUMMER15', discountPct: 15, validUntil: ago(20), status: 'dhacay' },
];

export const seedSuppliers: Supplier[] = [
  { id: 's-1', name: 'GymPro Trading', contactPerson: 'Ali Warsame', phone: '061-500100', category: 'Qalab Jimicsi', balance: 1200 },
  { id: 's-2', name: 'FreshFoods Ltd', contactPerson: 'Muna Ali', phone: '061-500200', category: 'Cunto Caafimaad', balance: 450 },
  { id: 's-3', name: 'SuppliWell Co', contactPerson: 'Daahir Osman', phone: '061-500300', category: 'Protein & Supplements', balance: 0 },
];

export const seedSupplyOrders: SupplyOrder[] = [
  { id: 'so-1', date: ago(5), supplierId: 's-1', supplierName: 'GymPro Trading', itemName: 'Dumbbell Set (50kg)', qty: 10, unitPrice: 60, status: 'la helay' },
  { id: 'so-2', date: ago(8), supplierId: 's-2', supplierName: 'FreshFoods Ltd', itemName: 'Khudaar (box)', qty: 30, unitPrice: 5, status: 'la bixiyay' },
  { id: 'so-3', date: ago(1), supplierId: 's-3', supplierName: 'SuppliWell Co', itemName: 'Whey Protein 2kg', qty: 20, unitPrice: 22, status: 'la dalbay' },
];

export const seedInventory: InventoryItem[] = [
  { id: 'inv-1', name: 'Dumbbell 10kg', category: 'Qalab', qty: 24, minQty: 10, unit: 'go\'o', cost: 18 },
  { id: 'inv-2', name: 'Bench Press', category: 'Qalab', qty: 6, minQty: 3, unit: 'go\'o', cost: 140 },
  { id: 'inv-3', name: 'Whey Protein 2kg', category: 'Supplement', qty: 8, minQty: 12, unit: 'boorso', cost: 22 },
  { id: 'inv-4', name: 'Treadmill', category: 'Cardio', qty: 4, minQty: 2, unit: 'go\'o', cost: 900 },
  { id: 'inv-5', name: 'Yoga Mat', category: 'Qalab', qty: 9, minQty: 15, unit: 'go\'o', cost: 8 },
  { id: 'inv-6', name: 'Shaker Bottle', category: 'Accessories', qty: 40, minQty: 20, unit: 'go\'o', cost: 3 },
];

export const seedWorkoutPlans: WorkoutPlan[] = [
  { id: 'wp-1', name: 'Xoog & Musqul', type: 'Strength', level: 'Dhexdhexaad', durationWeeks: 8, trainerId: 't-1', description: 'Qorsho xor ah oo kabdaha iyo dhabarka xoojinaya.' },
  { id: 'wp-2', name: 'Cardio Fat Burn', type: 'Cardio', level: 'Bilow', durationWeeks: 4, trainerId: 't-2', description: 'Kaga caawi quruxda sare iyo dufanka gubashada.' },
  { id: 'wp-3', name: 'Yoga & Flexibility', type: 'Yoga', level: 'Bilow', durationWeeks: 6, trainerId: 't-3', description: 'Dulqaadka jirka iyo kakan-wanaaga la xidhiidha.' },
  { id: 'wp-4', name: 'Boxing Fit', type: 'Boxing', level: 'Horudhac', durationWeeks: 10, trainerId: 't-4', description: 'Tababar dagaal oo xoog leh.' },
];

export const seedAssignments = (): { id: string; memberId: string; memberName: string; trainerId: string; planId: string; scheduleDay: string; time: string }[] => [
  { id: 'as-1', memberId: 'm-1', memberName: 'Cabdiraxmaan Yuusuf', trainerId: 't-1', planId: 'wp-1', scheduleDay: 'Isniin & Rac', time: '06:00' },
  { id: 'as-2', memberId: 'm-2', memberName: 'Faadumo Cali', trainerId: 't-3', planId: 'wp-3', scheduleDay: 'Talaado', time: '09:00' },
  { id: 'as-3', memberId: 'm-3', memberName: 'Maxamed Aadan', trainerId: 't-2', planId: 'wp-2', scheduleDay: 'Arbac & Khamiis', time: '17:00' },
  { id: 'as-4', memberId: 'm-5', memberName: 'Xasan Ibraahim', trainerId: 't-1', planId: 'wp-1', scheduleDay: 'Jimce', time: '07:30' },
  { id: 'as-5', memberId: 'm-8', memberName: 'Sagal Xuseen', trainerId: 't-2', planId: 'wp-2', scheduleDay: 'Sabti', time: '10:00' },
];

export const seedCoa: CoaAccount[] = [
  { id: 'ca-1', code: '1000', name: 'Cash', type: 'Assets' },
  { id: 'ca-2', code: '1100', name: 'Bank Account', type: 'Assets' },
  { id: 'ca-3', code: '1200', name: 'Qalabka Gym (Equipment)', type: 'Assets' },
  { id: 'ca-4', code: '2000', name: 'Deynta Alaab-qeybiyeyasha', type: 'Liabilities' },
  { id: 'ca-5', code: '2100', name: 'Mushaharka Sugaya', type: 'Liabilities' },
  { id: 'ca-6', code: '3000', name: "Ra'sumaalka", type: 'Equity' },
  { id: 'ca-7', code: '3100', name: 'Faa\'iidada Kaydsan', type: 'Equity' },
  { id: 'ca-8', code: '4000', name: 'Dakhliga Membership-ka', type: 'Revenue' },
  { id: 'ca-9', code: '4100', name: 'Dakhliga Iibka Cuntooyinka', type: 'Revenue' },
  { id: 'ca-10', code: '5000', name: 'Kharashaadka Koronto', type: 'Expenses' },
  { id: 'ca-11', code: '5100', name: 'Mushaharka', type: 'Expenses' },
  { id: 'ca-12', code: '5200', name: 'Kiro', type: 'Expenses' },
  { id: 'ca-13', code: '5300', name: 'Suuqgeynta', type: 'Expenses' },
];

export const seedJournal = (): JournalEntry[] => [
  {
    id: 'je-1', date: ago(12), description: 'Membership cash soo galay',
    lines: [
      { accountId: 'ca-1', accountName: 'Cash', debit: 450, credit: 0 },
      { accountId: 'ca-8', accountName: 'Dakhliga Membership-ka', debit: 0, credit: 450 },
    ],
  },
  {
    id: 'je-2', date: ago(9), description: 'Bixinto koronto (Kharashaad)',
    lines: [
      { accountId: 'ca-10', accountName: 'Kharashaadka Koronto', debit: 180, credit: 0 },
      { accountId: 'ca-1', accountName: 'Cash', debit: 0, credit: 180 },
    ],
  },
  {
    id: 'je-3', date: ago(6), description: 'Iibka cuntooyinka (mobile)',
    lines: [
      { accountId: 'ca-2', accountName: 'Bank Account', debit: 320, credit: 0 },
      { accountId: 'ca-9', accountName: 'Dakhliga Iibka Cuntooyinka', debit: 0, credit: 320 },
    ],
  },
  {
    id: 'je-4', date: ago(3), description: 'Mushaharka bishaan',
    lines: [
      { accountId: 'ca-11', accountName: 'Mushaharka', debit: 1600, credit: 0 },
      { accountId: 'ca-1', accountName: 'Cash', debit: 0, credit: 1600 },
    ],
  },
];
