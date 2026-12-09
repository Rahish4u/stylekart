import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, Truck, RefreshCcw } from 'lucide-react';
import api, { errMsg } from '../api';
import { Placeholder, ProductCard } from '../components';
import { useAuth, useCart, useToast } from '../context';
import { btn, btnOutline, inr } from '../utils';

export default function ProductDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const { add } = useCart();
  const toast = useToast();
  const isAdmin = user?.role === 'admin';
  const [p, setP] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [related, setRelated] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setP(null);
    setNotFound(false);
    setActive(0);
    setQty(1);
    api
      .get(`/products/${id}`)
      .then((r) => {
        setP(r.data);
        return api.get('/products', { params: { category: r.data.categoryId?._id, limit: 5 } });
      })
      .then((r) => setRelated((Array.isArray(r.data?.items) ? r.data.items : []).filter((x) => x._id !== id).slice(0, 4)))
      .catch(() => setNotFound(true));
  }, [id]);

  const addToBag = async (buyNow) => {
    if (!user) return nav('/login', { state: { from: `/product/${id}` } });
    setBusy(true);
    try {
      await add(p._id, qty);
      toast('Added to your bag');
      if (buyNow) nav('/cart');
    } catch (e) {
      toast(errMsg(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  if (notFound)
    return (
      <div className="py-32 text-center">
        <p className="font-display text-3xl">Product not found</p>
        <Link to="/shop" className={`${btn} mt-6`}>Back to shop</Link>
      </div>
    );

  if (!p)
    return (
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 md:grid-cols-2">
        <div className="skeleton rounded-3xl" style={{ aspectRatio: '4 / 5' }} />
        <div className="space-y-4"><div className="skeleton h-4 w-1/4 rounded" /><div className="skeleton h-10 w-3/4 rounded" /><div className="skeleton h-6 w-1/4 rounded" /></div>
      </div>
    );

  const images = p.images?.length ? p.images : [null];
  const chip = 'rounded-full border border-stone-300 px-4 py-1.5 text-sm';

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <p className="text-xs text-stone-500">
        <Link to="/" className="hover:text-ink">Home</Link> / <Link to="/shop" className="hover:text-ink">Shop</Link> / {p.name}
      </p>

      <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
        {/* Images */}
        <div className="fade-up">
          <div className="overflow-hidden rounded-3xl bg-stone-100" style={{ aspectRatio: '4 / 5' }}>
            {images[active] ? <img referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }}src={images[active]} alt={p.name} className="h-full w-full object-cover" /> : <Placeholder name={p.name} />}
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {images.map((src, i) => (
                <button key={i} onClick={() => setActive(i)} className={`h-20 w-16 overflow-hidden rounded-xl border-2 transition ${active === i ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                  <img referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }}src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="fade-up md:pt-4">
          <p className="text-xs uppercase tracking-[0.25em] text-accent">{p.categoryId?.title}</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight">{p.name}</h1>
          <p className="mt-4 text-2xl font-semibold">{inr(p.price)}</p>
          <p className="mt-1 text-xs text-stone-500">Inclusive of all taxes</p>

          {p.sizes?.length > 0 && (
            <div className="mt-8">
              <p className="text-xs font-semibold uppercase tracking-widest">Available sizes</p>
              <div className="mt-3 flex flex-wrap gap-2">{p.sizes.map((s) => <span key={s} className={chip}>{s}</span>)}</div>
            </div>
          )}
          {p.colors?.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-widest">Colours</p>
              <div className="mt-3 flex flex-wrap gap-2">{p.colors.map((c) => <span key={c} className={chip}>{c}</span>)}</div>
            </div>
          )}

          <p className={`mt-8 text-sm font-medium ${p.stock === 0 ? 'text-red-600' : p.stock <= 5 ? 'text-accent' : 'text-emerald-600'}`}>
            {p.stock === 0 ? 'Out of stock' : p.stock <= 5 ? `Hurry, only ${p.stock} left` : 'In stock'}
          </p>

          {p.stock > 0 && !isAdmin && (
            <>
            {isAdmin && <p className="mt-6 rounded-xl bg-stone-100 p-4 text-sm text-stone-600">You are logged in as admin. Admin accounts manage the store and cannot place orders.</p>}
              <div className="mt-4 inline-flex items-center rounded-full border border-stone-300">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3 hover:text-accent" aria-label="Decrease"><Minus size={16} /></button>
                <span className="w-10 text-center text-sm font-medium">{qty}</span>
                <button onClick={() => setQty(Math.min(p.stock, qty + 1))} className="p-3 hover:text-accent" aria-label="Increase"><Plus size={16} /></button>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button disabled={busy} onClick={() => addToBag(false)} className={`${btn} flex-1`}>Add to bag</button>
                <button disabled={busy} onClick={() => addToBag(true)} className={`${btnOutline} flex-1`}>Buy now</button>
              </div>
            </>
          )}

          <div className="mt-8 grid gap-3 rounded-2xl bg-cream p-5 text-sm">
            <p className="flex items-center gap-3"><Truck size={18} className="text-accent" /> Free delivery on every order</p>
            <p className="flex items-center gap-3"><RefreshCcw size={18} className="text-accent" /> Easy returns on unused items</p>
          </div>

          <details open className="mt-8 border-t border-stone-200 py-4">
            <summary className="cursor-pointer text-sm font-semibold uppercase tracking-widest">Description</summary>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">{p.description || 'No description available.'}</p>
          </details>
          <details className="border-y border-stone-200 py-4">
            <summary className="cursor-pointer text-sm font-semibold uppercase tracking-widest">Delivery & returns</summary>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">Orders are delivered to your address after confirmation. Unused items can be returned as per store policy.</p>
          </details>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display text-3xl font-semibold">You may also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {(Array.isArray(related) ? related : []).map((r) => <ProductCard key={r._id} p={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}