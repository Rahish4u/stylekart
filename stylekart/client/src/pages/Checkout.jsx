import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Banknote } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth, useCart, useToast } from '../context';
import { btn, input, inr } from '../utils';

export default function Checkout() {
  const { user } = useAuth();
  const { cart, refresh } = useCart();
  const toast = useToast();
  const nav = useNavigate();
  const [f, setF] = useState({ fullName: user?.name || '', phone: '', line1: '', city: '', state: '', pincode: '' });
  const [pay, setPay] = useState('online');
  const [busy, setBusy] = useState(false);
  const [errs, setErrs] = useState({});

  const validate = () => {
    const e = {};
    if (f.fullName.trim().length < 2) e.fullName = 'Enter your full name';
    if (!/^[0-9+\-\s]{7,15}$/.test(f.phone)) e.phone = 'Enter a valid phone number';
    if (!f.line1.trim()) e.line1 = 'Enter your address';
    if (!f.city.trim()) e.city = 'Enter city';
    if (!f.state.trim()) e.state = 'Enter state';
    if (!/^\d{6}$/.test(f.pincode)) e.pincode = 'Pincode must be 6 digits';
    setErrs(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      const { data: order } = await api.post('/orders', { shippingAddress: f });
      let paid = false;
      if (pay === 'online') {
        try {
          await api.post(`/orders/${order._id}/pay`);
          paid = true;
        } catch {
          toast('Payment failed. You can pay again from My orders.', 'error');
        }
      }
      await refresh();
      nav(`/orders/${order._id}`, { replace: true, state: { placed: true, paid } });
    } catch (e) {
      toast(errMsg(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  // component nahi, function hai, taaki typing mein focus na jaye
  const field = (k, label, extra = '') => (
    <div className={extra}>
      <input
        placeholder={label}
        value={f[k]}
        onChange={(e) => setF({ ...f, [k]: e.target.value })}
        className={`${input} ${errs[k] ? 'border-red-400' : ''}`}
      />
      {errs[k] && <p className="mt-1 text-xs text-red-600">{errs[k]}</p>}
    </div>
  );

  if (!Array.isArray(cart?.items) || cart.items.length === 0)
    return (
      <div className="py-28 text-center">
        <p className="font-display text-3xl">Your bag is empty</p>
        <Link to="/shop" className={`${btn} mt-6`}>Go to shop</Link>
      </div>
    );

  const option = (v, Icon, title, sub) => (
    <button
      type="button"
      onClick={() => setPay(v)}
      className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${pay === v ? 'border-ink bg-stone-50' : 'border-stone-200 hover:border-stone-400'}`}
    >
      <Icon size={22} className="text-accent" />
      <div><p className="text-sm font-medium">{title}</p><p className="text-xs text-stone-500">{sub}</p></div>
    </button>
  );

  return (
    <form onSubmit={submit} className="mx-auto max-w-7xl px-5 py-10">
      <h1 className="font-display text-4xl font-semibold">Checkout</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section>
            <h2 className="text-xs font-semibold uppercase tracking-widest">Delivery address</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {field('fullName', 'Full name')}
              {field('phone', 'Phone number')}
              {field('line1', 'House no, street, area', 'sm:col-span-2')}
              {field('city', 'City')}
              {field('state', 'State')}
              {field('pincode', 'Pincode (6 digits)')}
            </div>
          </section>
          <section>
            <h2 className="text-xs font-semibold uppercase tracking-widest">Payment</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {option('online', CreditCard, 'Pay now (sandbox)', 'Demo payment, no real money')}
              {option('cod', Banknote, 'Cash on delivery', 'Pay when it arrives')}
            </div>
            <p className="mt-3 text-xs text-stone-500">No card details are collected or stored.</p>
          </section>
        </div>

        <aside className="h-fit rounded-3xl bg-cream p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl font-semibold">Your order</h2>
          <div className="mt-5 space-y-3 text-sm">
            {cart.items.map(({ product: p, quantity, lineTotal }) => (
              <div key={p._id} className="flex justify-between gap-3">
                <span className="text-stone-600">{p.name} × {quantity}</span>
                <span>{inr(lineTotal)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-stone-300 pt-4 text-base font-semibold"><span>Total</span><span>{inr(cart.total)}</span></div>
          </div>
          <button disabled={busy} className={`${btn} mt-6 w-full`}>{busy ? 'Placing order...' : pay === 'online' ? `Pay ${inr(cart.total)}` : 'Place order'}</button>
        </aside>
      </div>
    </form>
  );
}