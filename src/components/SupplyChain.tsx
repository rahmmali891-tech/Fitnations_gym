import { useState } from 'react';
import { Truck, Package, PackageCheck, AlertTriangle, Plus, DollarSign } from 'lucide-react';
import type { InventoryItem, SupplyOrder, Supplier, User } from '../lib/types';
import { PageHeader, StatCard, Table, Td, Badge, Modal, EmptyRow } from './ui';
import { fmtMoney, todayISO, uid } from '../lib/format';

interface Props {
  suppliers: Supplier[];
  setSuppliers: (s: Supplier[]) => void;
  orders: SupplyOrder[];
  setOrders: (o: SupplyOrder[]) => void;
  inventory: InventoryItem[];
  setInventory: (i: InventoryItem[]) => void;
  currentUser: User;
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

export default function SupplyChain({ suppliers, setSuppliers, orders, setOrders, inventory, setInventory, notify }: Props) {
  const [tab, setTab] = useState<'inventory' | 'suppliers' | 'orders'>('inventory');
  const [showSupplier, setShowSupplier] = useState(false);
  const [showOrder, setShowOrder] = useState(false);
  const [sup, setSup] = useState({ name: '', contactPerson: '', phone: '', category: 'Qalab Jimicsi' });
  const [ord, setOrd] = useState({ supplierId: suppliers[0]?.id ?? '', itemName: '', qty: '', unitPrice: '' });

  const lowStock = inventory.filter((i) => i.qty < i.minQty);
  const totalValue = inventory.reduce((s, i) => s + i.qty * i.cost, 0);
  const pendingPay = suppliers.reduce((s, x) => s + x.balance, 0);

  const saveSupplier = () => {
    if (!sup.name.trim()) { notify('error', 'Geli magaca shirkadda.'); return; }
    setSuppliers([...suppliers, { id: uid('s-'), name: sup.name.trim(), contactPerson: sup.contactPerson.trim() || '-', phone: sup.phone.trim() || '-', category: sup.category, balance: 0 }]);
    setShowSupplier(false);
    setSup({ name: '', contactPerson: '', phone: '', category: 'Qalab Jimicsi' });
    notify('success', 'Shirkadda wax-keenta la diiwaan geliyay.');
  };

  const saveOrder = () => {
    const qty = parseInt(ord.qty);
    const price = parseFloat(ord.unitPrice);
    const supplier = suppliers.find((s) => s.id === ord.supplierId);
    if (!supplier) { notify('error', 'Dooro shirkad wax-keenta.'); return; }
    if (!ord.itemName.trim() || isNaN(qty) || qty <= 0 || isNaN(price) || price <= 0) {
      notify('error', 'Buuxi alaabta, tiro & qiimaha sax ah.');
      return;
    }
    setOrders([{ id: uid('so-'), date: todayISO(), supplierId: supplier.id, supplierName: supplier.name, itemName: ord.itemName.trim(), qty, unitPrice: price, status: 'la dalbay' }, ...orders]);
    // increase supplier balance (pending payment)
    setSuppliers(suppliers.map((s) => (s.id === supplier.id ? { ...s, balance: s.balance + qty * price } : s)));
    setShowOrder(false);
    setOrd({ supplierId: suppliers[0]?.id ?? '', itemName: '', qty: '', unitPrice: '' });
    notify('success', 'Dalabka alaabta la daray.');
  };

  const markReceived = (o: SupplyOrder) => {
    setOrders(orders.map((x) => (x.id === o.id ? { ...x, status: 'la helay' } : x)));
    // auto-add to inventory
    const existing = inventory.find((i) => i.name.toLowerCase() === o.itemName.toLowerCase());
    if (existing) {
      setInventory(inventory.map((i) => (i.id === existing.id ? { ...i, qty: i.qty + o.qty } : i)));
    } else {
      setInventory([...inventory, { id: uid('inv-'), name: o.itemName, category: 'Kale', qty: o.qty, minQty: 5, unit: "go'o", cost: o.unitPrice }]);
    }
    notify('success', `Alaabta "${o.itemName}" la helay & bakhaarka la cusboonaysiiyay.`);
  };

  const paySupplier = (s: Supplier) => {
    if (s.balance <= 0) { notify('info', 'Deynta la bixiyay horey.'); return; }
    setSuppliers(suppliers.map((x) => (x.id === s.id ? { ...x, balance: 0 } : x)));
    notify('success', `Lacagta ${s.name} la bixiyay (${fmtMoney(s.balance)}).`);
  };

  return (
    <div>
      <PageHeader
        title="Maamulka Sahayda (Supply Chain)"
        subtitle="Shirkadaha, dalabada, bakhaarka & qalabka gym-ka"
        action={
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setShowSupplier(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Plus size={18} /> Shirkad Cusub</button>
            <button onClick={() => setShowOrder(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"><Truck size={18} /> Dalab Alaab</button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Alaabta Bakhaarka" value={String(inventory.length)} icon={<Package size={20} />} accent="blue" />
        <StatCard label="Qiimaha Bakhaarka" value={fmtMoney(totalValue)} icon={<PackageCheck size={20} />} accent="emerald" />
        <StatCard label="Alaab Gabaabsiga Ah" value={String(lowStock.length)} icon={<AlertTriangle size={20} />} accent="red" sub={lowStock.map((l) => l.name).join(', ') || 'Ma jiro'} />
        <StatCard label="Deynta Suppliers" value={fmtMoney(pendingPay)} icon={<DollarSign size={20} />} accent="amber" />
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {([['inventory', 'Bakhaarka & Qalabka'], ['suppliers', 'Shirkadaha Wax-keena'], ['orders', 'Dalabada Alaabta']] as const).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === k ? 'bg-emerald-600 text-white' : 'bg-charcoal-800 text-charcoal-300 hover:text-white border border-charcoal-700'}`}>{label}</button>
        ))}
      </div>

      {tab === 'inventory' && (
        <Table head={['Alaabta', 'Qaybta', 'Tiro', 'Min', 'Qiimaha', 'Xaalad']}>
          {inventory.map((i) => (
            <tr key={i.id} className="hover:bg-charcoal-800/50">
              <Td className="font-medium">{i.name}</Td>
              <Td>{i.category}</Td>
              <Td>{i.qty} {i.unit}</Td>
              <Td>{i.minQty}</Td>
              <Td>{fmtMoney(i.cost)}</Td>
              <Td>{i.qty < i.minQty ? <Badge tone="red">Gabaabsiga ah</Badge> : <Badge tone="green">Ku filan</Badge>}</Td>
            </tr>
          ))}
        </Table>
      )}

      {tab === 'suppliers' && (
        <Table head={['Shirkadda', 'Xiriiriye', 'Taleefan', 'Qaybta', 'Deynta Lacagta', 'Ficil']}>
          {suppliers.map((s) => (
            <tr key={s.id} className="hover:bg-charcoal-800/50">
              <Td className="font-medium">{s.name}</Td>
              <Td>{s.contactPerson}</Td>
              <Td>{s.phone}</Td>
              <Td>{s.category}</Td>
              <Td className={s.balance > 0 ? 'text-amber-400 font-semibold' : 'text-emerald-400'}>{fmtMoney(s.balance)}</Td>
              <Td>
                {s.balance > 0 && (
                  <button onClick={() => paySupplier(s)} className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors">Bixi Deynta</button>
                )}
              </Td>
            </tr>
          ))}
        </Table>
      )}

      {tab === 'orders' && (
        <Table head={['Taariikh', 'Shirkadda', 'Alaabta', 'Tiro', 'Qiimaha Unit', 'Wadarta', 'Xaalad', 'Ficil']}>
          {orders.map((o) => (
            <tr key={o.id} className="hover:bg-charcoal-800/50">
              <Td>{o.date}</Td>
              <Td>{o.supplierName}</Td>
              <Td className="font-medium">{o.itemName}</Td>
              <Td>{o.qty}</Td>
              <Td>{fmtMoney(o.unitPrice)}</Td>
              <Td className="font-semibold">{fmtMoney(o.qty * o.unitPrice)}</Td>
              <Td><Badge tone={o.status === 'la bixiyay' ? 'green' : o.status === 'la helay' ? 'blue' : 'yellow'}>{o.status}</Badge></Td>
              <Td>
                {o.status === 'la dalbay' && (
                  <button onClick={() => markReceived(o)} className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors">Alaab la helay</button>
                )}
              </Td>
            </tr>
          ))}
        </Table>
      )}

      {showSupplier && (
        <Modal title="Shirkad Wax-keeno Cusub" onClose={() => setShowSupplier(false)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Magaca Shirkadda *</label><input value={sup.name} onChange={(e) => setSup({ ...sup, name: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Xiriiriye</label><input value={sup.contactPerson} onChange={(e) => setSup({ ...sup, contactPerson: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Taleefan</label><input value={sup.phone} onChange={(e) => setSup({ ...sup, phone: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Qaybta</label>
              <select value={sup.category} onChange={(e) => setSup({ ...sup, category: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                {['Qalab Jimicsi', 'Cunto Caafimaad', 'Protein & Supplements', 'Cabitaan', 'Kale'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveSupplier} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Kaydi</button>
              <button onClick={() => setShowSupplier(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}

      {showOrder && (
        <Modal title="Dalab Alaab Cusub" onClose={() => setShowOrder(false)}>
          <div className="space-y-4">
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Shirkadda *</label>
              <select value={ord.supplierId} onChange={(e) => setOrd({ ...ord, supplierId: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div><label className="block text-sm text-charcoal-300 mb-1.5">Alaabta *</label><input value={ord.itemName} onChange={(e) => setOrd({ ...ord, itemName: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="Tus: Dumbbell 10kg" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Tiro *</label><input type="number" min="1" value={ord.qty} onChange={(e) => setOrd({ ...ord, qty: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
              <div><label className="block text-sm text-charcoal-300 mb-1.5">Qiimaha Unit ($) *</label><input type="number" min="0" step="0.01" value={ord.unitPrice} onChange={(e) => setOrd({ ...ord, unitPrice: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={saveOrder} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-medium">Dalbo</button>
              <button onClick={() => setShowOrder(false)} className="flex-1 bg-charcoal-600 hover:bg-charcoal-500 text-white py-2.5 rounded-xl font-medium">Jooji</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
