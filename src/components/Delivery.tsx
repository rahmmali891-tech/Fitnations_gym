import { useState } from 'react';
import { ShoppingBag, ShoppingCart, Plus, Minus, Trash2, Package, MapPin, Phone } from 'lucide-react';
import type { Order, OrderItem } from '../lib/types';
import { PageHeader, StatCard, Table, Td, Badge, Modal, EmptyRow } from './ui';
import { fmtMoney, todayISO, uid } from '../lib/format';
import { FOOD_CORN, FOOD_QUINO, FOOD_SALAD, FOOD_VEGGIE, FRUITS, FRUITS2, PROTEIN1, PROTEIN2, SHAKER } from '../lib/seed';

export interface Product {
  id: string;
  name: string;
  category: 'Cunto Caafimaad' | 'Protein' | 'Cabitaan' | 'Khudaar & Miro';
  price: number;
  img: string;
}

export const PRODUCTS: Product[] = [
  { id: 'pd-1', name: 'Salad Caafimaad', category: 'Cunto Caafimaad', price: 6.5, img: FOOD_SALAD },
  { id: 'pd-2', name: 'Quinoa & Beetroot Bowl', category: 'Cunto Caafimaad', price: 8, img: FOOD_QUINO },
  { id: 'pd-3', name: 'Vegetable Salad Mix', category: 'Cunto Caafimaad', price: 5.5, img: FOOD_VEGGIE },
  { id: 'pd-4', name: 'Corn & Beans Bowl', category: 'Cunto Caafimaad', price: 5, img: FOOD_CORN },
  { id: 'pd-5', name: 'Whey Protein 1kg', category: 'Protein', price: 35, img: PROTEIN1 },
  { id: 'pd-6', name: 'Casein Protein 1kg', category: 'Protein', price: 38, img: PROTEIN2 },
  { id: 'pd-7', name: 'Shaker Bottle', category: 'Cabitaan', price: 4, img: SHAKER },
  { id: 'pd-8', name: 'Miro Cusub (Box)', category: 'Khudaar & Miro', price: 7, img: FRUITS },
  { id: 'pd-9', name: 'Khudaar La Wasakhay (Box)', category: 'Khudaar & Miro', price: 6, img: FRUITS2 },
];

const categories = ['Dhammaan', 'Cunto Caafimaad', 'Protein', 'Cabitaan', 'Khudaar & Miro'] as const;

interface Props {
  orders: Order[];
  setOrders: (o: Order[]) => void;
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

export default function Delivery({ orders, setOrders, notify }: Props) {
  const [cat, setCat] = useState<(typeof categories)[number]>('Dhammaan');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [checkout, setCheckout] = useState({ name: '', phone: '', address: '', payment: 'cash' as Order['payment'] });

  const list = cat === 'Dhammaan' ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  const addToCart = (p: Product) => {
    setCart((prev) => {
      const ex = prev.find((i) => i.productId === p.id);
      if (ex) return prev.map((i) => (i.productId === p.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { productId: p.id, name: p.name, price: p.price, qty: 1 }];
    });
  };

  const changeQty = (id: string, delta: number) => {
    setCart((prev) => prev
      .map((i) => (i.productId === id ? { ...i, qty: i.qty + delta } : i))
      .filter((i) => i.qty > 0));
  };

  const placeOrder = () => {
    if (cart.length === 0) { notify('error', 'Gaadhigaada waa madhan yahay.'); return; }
    if (!checkout.name.trim() || checkout.name.trim().length < 3) { notify('error', 'Geli magaca macmiilka.'); return; }
    if (!/^0\d{2}-\d{6}$/.test(checkout.phone.trim())) { notify('error', 'Taleefanka waa inuu noqdaa 061-XXXXXX.'); return; }
    if (!checkout.address.trim() || checkout.address.trim().length < 5) { notify('error', 'Geli cinwaan gaarsiin oo buuxa.'); return; }
    const order: Order = {
      id: uid('ord-'),
      date: todayISO(),
      customerName: checkout.name.trim(),
      phone: checkout.phone.trim(),
      address: checkout.address.trim(),
      items: cart,
      total: cartTotal,
      status: 'cusub',
      payment: checkout.payment,
    };
    setOrders([order, ...orders]);
    setCart([]);
    setShowCart(false);
    setCheckout({ name: '', phone: '', address: '', payment: 'cash' });
    notify('success', 'Dalabkaaga waa la qabtay! Waa la ogeysi doonaa marka la diyaariyo.');
  };

  const setStatus = (id: string, status: Order['status']) => {
    setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)));
    notify('info', 'Xaaladda dalabka la cusboonaysiiyay.');
  };

  const todayOrders = orders.filter((o) => o.date === todayISO());

  return (
    <div>
      <PageHeader
        title="Iibka & Gaarsiinta Cuntooyinka"
        subtitle="Cuntooyin caafimaad leh, protein & miro — la gaarsiin guriga"
        action={
          <button onClick={() => setShowCart(true)} className="relative flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors">
            <ShoppingCart size={18} /> Gaadhiga
            {cart.length > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">{cart.reduce((s, i) => s + i.qty, 0)}</span>}
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Dalabyada Maanta" value={String(todayOrders.length)} icon={<ShoppingBag size={20} />} accent="blue" />
        <StatCard label="Dalabyada Guud" value={String(orders.length)} icon={<Package size={20} />} accent="amber" />
        <StatCard label="Iibka Maanta" value={fmtMoney(todayOrders.reduce((s, o) => s + o.total, 0))} icon={<ShoppingCart size={20} />} accent="emerald" />
        <StatCard label="Iibka Guud" value={fmtMoney(orders.reduce((s, o) => s + o.total, 0))} icon={<ShoppingBag size={20} />} accent="emerald" />
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {categories.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${cat === c ? 'bg-emerald-600 text-white' : 'bg-charcoal-800 text-charcoal-300 hover:text-white border border-charcoal-700'}`}>{c}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
        {list.map((p) => (
          <div key={p.id} className="bg-charcoal-800 border border-charcoal-700 rounded-2xl overflow-hidden hover:border-emerald-500/50 transition-all hover:-translate-y-1 hover:shadow-xl group">
            <div className="h-40 overflow-hidden">
              <img src={p.img} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
            </div>
            <div className="p-4">
              <p className="text-xs text-emerald-400 mb-1">{p.category}</p>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-white text-sm">{p.name}</h4>
                <span className="font-bold text-emerald-400">{fmtMoney(p.price)}</span>
              </div>
              <button onClick={() => addToCart(p)} className="w-full flex items-center justify-center gap-2 bg-charcoal-700 hover:bg-emerald-600 text-white py-2 rounded-xl text-sm font-medium transition-colors">
                <Plus size={15} /> Ku dar gaadhiga
              </button>
            </div>
          </div>
        ))}
      </div>

      <h3 className="font-semibold text-white mb-4">Dalabyada & La Socodka</h3>
      <Table head={['Taariikh', 'Macmiil', 'Taleefan', 'Alaabta', 'Wadarta', 'Lacag-bixinta', 'Xaalad', 'Ficil']}>
        {orders.length === 0 && <EmptyRow span={8} />}
        {orders.map((o) => (
          <tr key={o.id} className="hover:bg-charcoal-800/50">
            <Td>{o.date}</Td>
            <Td className="font-medium">{o.customerName}</Td>
            <Td>{o.phone}</Td>
            <Td>{o.items.map((i) => `${i.name} x${i.qty}`).join(', ')}</Td>
            <Td className="font-semibold text-emerald-400">{fmtMoney(o.total)}</Td>
            <Td><Badge tone={o.payment === 'cash' ? 'yellow' : 'blue'}>{o.payment.toUpperCase()}</Badge></Td>
            <Td>
              <select
                value={o.status}
                onChange={(e) => setStatus(o.id, e.target.value as Order['status'])}
                className="bg-charcoal-700 border border-charcoal-600 rounded-lg px-2 py-1 text-xs text-white"
              >
                {(['cusub', 'wala diyaariyay', 'gaaray', 'la bixiyay'] as const).map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Td>
            <Td>
              <button onClick={() => setStatus(o.id, 'la bixiyay')} className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors">La bixiyay</button>
            </Td>
          </tr>
        ))}
      </Table>

      {showCart && (
        <Modal title="Gaadhiga Iibka" onClose={() => setShowCart(false)}>
          <div className="space-y-4">
            {cart.length === 0 && <p className="text-charcoal-400 text-sm text-center py-4">Gaadhigu waa madhan yahay.</p>}
            {cart.map((i) => (
              <div key={i.productId} className="flex items-center justify-between bg-charcoal-700 rounded-xl px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium truncate">{i.name}</p>
                  <p className="text-xs text-charcoal-300">{fmtMoney(i.price)} x {i.qty}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => changeQty(i.productId, -1)} className="p-1.5 rounded-lg bg-charcoal-600 hover:bg-red-600 text-white transition-colors"><Minus size={13} /></button>
                  <span className="text-white font-medium w-6 text-center">{i.qty}</span>
                  <button onClick={() => changeQty(i.productId, 1)} className="p-1.5 rounded-lg bg-charcoal-600 hover:bg-emerald-600 text-white transition-colors"><Plus size={13} /></button>
                  <button onClick={() => setCart(cart.filter((x) => x.productId !== i.productId))} className="p-1.5 rounded-lg bg-charcoal-600 hover:bg-red-600 text-white transition-colors"><Trash2 size={13} /></button>
                </div>
              </div>
            ))}
            {cart.length > 0 && (
              <>
                <div className="flex justify-between font-bold text-white border-t border-charcoal-700 pt-3">
                  <span>Wadarta</span><span className="text-emerald-400">{fmtMoney(cartTotal)}</span>
                </div>
                <div className="space-y-3">
                  <div><label className="block text-sm text-charcoal-300 mb-1.5 flex items-center gap-1"><Phone size={13} /> Magaca Macmiilka *</label><input value={checkout.name} onChange={(e) => setCheckout({ ...checkout, name: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" /></div>
                  <div><label className="block text-sm text-charcoal-300 mb-1.5">Taleefan (061-XXXXXX) *</label><input value={checkout.phone} onChange={(e) => setCheckout({ ...checkout, phone: e.target.value })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="061-123456" /></div>
                  <div><label className="block text-sm text-charcoal-300 mb-1.5 flex items-center gap-1"><MapPin size={13} /> Cinwaanka Gaarsiinta *</label><textarea value={checkout.address} onChange={(e) => setCheckout({ ...checkout, address: e.target.value })} rows={2} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white" placeholder="Wadada, xaafada, guriga..." /></div>
                  <div><label className="block text-sm text-charcoal-300 mb-1.5">Xaaladda Lacag-bixinta</label>
                    <select value={checkout.payment} onChange={(e) => setCheckout({ ...checkout, payment: e.target.value as Order['payment'] })} className="w-full bg-charcoal-700 border border-charcoal-600 rounded-xl px-3 py-2.5 text-white">
                      <option value="cash">Cash (marka la gaarsiinayo)</option>
                      <option value="mobile">Mobile Money</option>
                      <option value="bank">Bank</option>
                    </select>
                  </div>
                </div>
                <button onClick={placeOrder} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-bold transition-colors">Dalbo ({fmtMoney(cartTotal)})</button>
              </>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
