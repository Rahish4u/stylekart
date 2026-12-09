import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { errMsg } from '../api';
import { Placeholder } from '../components';
import { useAuth, useCart, useToast } from '../context';
import { btn, inr } from '../utils';

export default function Cart() {
  const { user } = useAuth();
  const { cart, setQty, remove } = useCart();
  const toast = useToast();
  const cartItems = Array.isArray(cart?.items) ? cart.items : [];

  const run = async (fn) => {
    try {
      await fn();
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  if (!user || cartItems.length === 0)
    return (
      <div className="fade-up py-28 text-center">
        <ShoppingBag size={48} strokeWidth={1.2} className="mx-auto text-stone-400" />
        <h1 className="mt-6 font-display text-3xl font-semibold">{user ? 'Your bag is empty' : 'Login to see your bag'}</h1>
        <p className="mt-2 text-sm text-stone-500">{user ? 'Looks like you have not added anything yet.' : 'Your saved items will appear here.'}</p>
        <Link to={user ? '/shop' : '/login'} state={{ from: '/cart' }} className={`${btn} mt-8`}>{user ? 'Start shopping' : 'Login'}</Link>
      </div>
    );

  const blocked = cartItems.some((i) => !i.available);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <h1 className="font-display text-4xl font-semibold">Shopping bag</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="divide-y divide-stone-100">
          {cartItems.map(({ product: p, quantity, lineTotal, available }) => (
            <div key={p._id} className="fade-up flex gap-4 py-6">
              <Link to={`/product/${p._id}`} className="h-32 w-24 shrink-0 overflow-hidden rounded-2xl bg-stone-100">
                {p.images?.[0] ? <img referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }}src={p.images[0]} alt={p.name} className="h-full w-full object-cover" /> : <Placeholder name={p.name} />}
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between gap-3">
                  <div>
                    <Link to={`/product/${p._id}`} className="font-medium hover:text-accent">{p.name}</Link>
                    <p className="mt-1 text-sm text-stone-500">{inr(p.price)}</p>
                  </div>
                  <p className="font-semibold">{inr(lineTotal)}</p>
                </div>
                {!available && <p className="text-xs text-red-600">Only {p.stock} left. Please reduce the quantity.</p>}
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-stone-300">
                    <button disabled={quantity <= 1} onClick={() => run(() => setQty(p._id, quantity - 1))} className="p-2.5 hover:text-accent disabled:opacity-30" aria-label="Decrease"><Minus size={14} /></button>
                    <span className="w-8 text-center text-sm">{quantity}</span>
                    <button disabled={quantity >= p.stock} onClick={() => run(() => setQty(p._id, quantity + 1))} className="p-2.5 hover:text-accent disabled:opacity-30" aria-label="Increase"><Plus size={14} /></button>
                  </div>
                  <button onClick={() => run(() => remove(p._id))} className="flex items-center gap-1 text-sm text-stone-500 transition hover:text-red-600">
                    <Trash2 size={15} /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-3xl bg-cream p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl font-semibold">Order summary</h2>
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-stone-600">Subtotal</span><span>{inr(cart.total)}</span></div>
            <div className="flex justify-between"><span className="text-stone-600">Delivery</span><span className="text-emerald-600">Free</span></div>
            <div className="flex justify-between border-t border-stone-300 pt-4 text-base font-semibold"><span>Total</span><span>{inr(cart.total)}</span></div>
          </div>
          {blocked ? (
            <p className="mt-6 rounded-xl bg-white p-3 text-center text-xs text-red-600">Fix the quantities marked above to continue.</p>
          ) : (
            <Link to="/checkout" className={`${btn} mt-6 w-full`}>Proceed to checkout</Link>
          )}
          <Link to="/shop" className="mt-4 block text-center text-sm underline underline-offset-4 hover:text-accent">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}