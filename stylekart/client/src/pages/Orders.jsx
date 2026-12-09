import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Check, PackageOpen } from 'lucide-react';
import api, { errMsg } from '../api';
import { useToast } from '../context';
import { btn, btnOutline, inr } from '../utils';

const tone = {
  placed: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-sky-100 text-sky-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-700',
  paid: 'bg-emerald-100 text-emerald-800',
  pending: 'bg-stone-200 text-stone-700',
  failed: 'bg-red-100 text-red-700',
};
export const Badge = ({ v }) => (
  <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${tone[v] || 'bg-stone-100'}`}>{v}</span>
);
export const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function OrderList() {
  const [orders, setOrders] = useState(null);
  useEffect(() => {
    api.get('/orders/mine').then((r) => setOrders(Array.isArray(r.data) ? r.data : [])).catch(() => setOrders([]));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="font-display text-4xl font-semibold">My orders</h1>
      <div className="mt-8 space-y-4">
        {orders === null && [0, 1, 2].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        {orders?.length === 0 && (
          <div className="py-20 text-center">
            <PackageOpen size={48} strokeWidth={1.2} className="mx-auto text-stone-400" />
            <p className="mt-4 font-display text-2xl">No orders yet</p>
            <Link to="/shop" className={`${btn} mt-6`}>Start shopping</Link>
          </div>
        )}
        {(Array.isArray(orders) ? orders : []).map((o) => (
          <Link key={o._id} to={`/orders/${o._id}`} className="fade-up block rounded-2xl border border-stone-200 p-5 transition hover:border-ink hover:shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-stone-500">Order #{o._id.slice(-8).toUpperCase()} · {fmtDate(o.createdAt)}</p>
                <p className="mt-1 text-sm">{o.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge v={o.status} />
                <span className="font-semibold">{inr(o.total)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

const steps = ['placed', 'confirmed', 'shipped', 'delivered'];

export function OrderDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const toast = useToast();
  const [o, setO] = useState(null);
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/orders/${id}`).then((r) => setO(r.data)).catch(() => setMissing(true));
  }, [id]);

  const act = async (fn) => {
    setBusy(true);
    try {
      setO(await fn());
    } catch (e) {
      toast(errMsg(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const payNow = () => act(async () => (await api.post(`/orders/${id}/pay`)).data.order);
  const cancel = () => act(async () => (await api.patch(`/orders/${id}/cancel`)).data);

  if (missing) return <div className="py-28 text-center font-display text-3xl">Order not found</div>;
  if (!o) return <div className="mx-auto max-w-4xl px-5 py-10"><div className="skeleton h-80 rounded-3xl" /></div>;

  const cur = steps.indexOf(o.status);
  const a = o.shippingAddress || {};

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      {state?.placed && (
        <div className="fade-up mb-8 rounded-3xl bg-emerald-50 p-6 text-center">
          <p className="font-display text-2xl font-semibold text-emerald-800">Thank you! Your order is placed 🎉</p>
          <p className="mt-1 text-sm text-emerald-700">{state.paid ? 'Payment received (sandbox).' : 'You can pay now or on delivery.'}</p>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Order #{o._id.slice(-8).toUpperCase()}</h1>
          <p className="mt-1 text-sm text-stone-500">Placed on {fmtDate(o.createdAt)}</p>
        </div>
        <div className="flex gap-2"><Badge v={o.status} /><Badge v={o.paymentStatus} /></div>
      </div>

      {o.status !== 'cancelled' ? (
        <div className="mt-10 grid grid-cols-4 text-center text-xs">
          {steps.map((s, i) => (
            <div key={s} className="relative">
              <div className={`mx-auto grid h-9 w-9 place-items-center rounded-full border-2 transition ${i <= cur ? 'border-ink bg-ink text-white' : 'border-stone-300 text-stone-400'}`}>
                {i <= cur ? <Check size={16} /> : i + 1}
              </div>
              <p className={`mt-2 capitalize ${i <= cur ? 'font-medium' : 'text-stone-400'}`}>{s}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-2xl bg-red-50 p-4 text-center text-sm text-red-700">This order was cancelled.</p>
      )}

      <div className="mt-10 grid gap-6 md:grid-cols-[1fr_300px]">
        <div className="rounded-3xl border border-stone-200 p-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest">Items</h2>
          <div className="mt-4 divide-y divide-stone-100 text-sm">
            {(Array.isArray(o?.items) ? o.items : []).map((i) => (
              <div key={i.productId} className="flex justify-between py-3">
                <span>{i.name} <span className="text-stone-500">× {i.quantity}</span></span>
                <span>{inr(i.price * i.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between border-t border-stone-200 pt-4 font-semibold"><span>Total</span><span>{inr(o.total)}</span></div>
        </div>
        <div className="rounded-3xl bg-cream p-6 text-sm">
          <h2 className="text-xs font-semibold uppercase tracking-widest">Delivery to</h2>
          <p className="mt-4 font-medium">{a.fullName}</p>
          <p className="mt-1 leading-relaxed text-stone-600">{a.line1}, {a.city}, {a.state} - {a.pincode}</p>
          <p className="mt-1 text-stone-600">{a.phone}</p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        {o.status !== 'cancelled' && o.paymentStatus !== 'paid' && <button disabled={busy} onClick={payNow} className={btn}>Pay {inr(o.total)} now</button>}
        {['placed', 'confirmed'].includes(o.status) && <button disabled={busy} onClick={cancel} className={btnOutline}>Cancel order</button>}
        <Link to="/orders" className={btnOutline}>All orders</Link>
      </div>
    </div>
  );
}