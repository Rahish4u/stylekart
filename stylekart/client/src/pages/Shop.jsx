import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import api from '../api';
import { ProductCard, ProductSkeleton } from '../components';
import { btn, input } from '../utils';

const sorts = [
  ['-createdAt', 'Newest'],
  ['price', 'Price: low to high'],
  ['-price', 'Price: high to low'],
  ['name', 'Name: A to Z'],
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [cats, setCats] = useState([]);
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(false);
  const [min, setMin] = useState(params.get('minPrice') || '');
  const [max, setMax] = useState(params.get('maxPrice') || '');

  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || '-createdAt';
  const page = Number(params.get('page')) || 1;
  const key = params.toString();

  useEffect(() => {
    api.get('/categories').then((r) => setCats(Array.isArray(r.data) ? r.data : [])).catch(() => setCats([]));
  }, []);

  useEffect(() => {
    setData(null);
    api
      .get('/products', {
        params: {
          q: q || undefined,
          category: category || undefined,
          minPrice: params.get('minPrice') || undefined,
          maxPrice: params.get('maxPrice') || undefined,
          sort,
          page,
          limit: 12,
        },
      })
      .then((r) => setData(r.data))
      .catch(() => setData({ items: [], pages: 1, total: 0 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [key]);

  // URL mein filter set karo (page reset ho jata hai)
  const set = (obj) => {
    const p = new URLSearchParams(params);
    Object.entries(obj).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    if (!('page' in obj)) p.delete('page');
    setParams(p);
  };

  const clearAll = () => {
    setMin('');
    setMax('');
    setParams({});
  };

  const activeTitle = cats.find((c) => c._id === category)?.title;

  const filters = (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest">Category</p>
        <div className="mt-4 space-y-2 text-sm">
          {[{ _id: '', title: 'All products' }, ...cats].map((c) => (
            <button
              key={c._id}
              onClick={() => set({ category: c._id })}
              className={`block w-full rounded-lg px-3 py-2 text-left transition ${category === c._id ? 'bg-ink text-white' : 'hover:bg-stone-100'}`}
            >
              {c.title}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest">Price (₹)</p>
        <div className="mt-4 flex items-center gap-2">
          <input type="number" min="0" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} className={input} />
          <span className="text-stone-400">-</span>
          <input type="number" min="0" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)} className={input} />
        </div>
        <button onClick={() => set({ minPrice: min, maxPrice: max })} className={`${btn} mt-3 w-full py-2.5`}>Apply</button>
      </div>
      <button onClick={clearAll} className="text-sm underline underline-offset-4 hover:text-accent">Clear all filters</button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <div className="fade-up">
        <h1 className="font-display text-4xl font-semibold">{q ? `Results for "${q}"` : activeTitle || 'All products'}</h1>
        <p className="mt-2 text-sm text-stone-500">{data ? `${data.total} item${data.total === 1 ? '' : 's'}` : 'Loading...'}</p>
      </div>

      <div className="mt-8 flex items-center justify-between border-y border-stone-100 py-3">
        <button onClick={() => setOpen(!open)} className="flex items-center gap-2 text-sm font-medium lg:hidden">
          {open ? <X size={16} /> : <SlidersHorizontal size={16} />} Filters
        </button>
        <span className="hidden text-sm text-stone-500 lg:block">Sort and filter your results</span>
        <select value={sort} onChange={(e) => set({ sort: e.target.value })} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm outline-none">
          {sorts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className={`${open ? 'block' : 'hidden'} lg:block`}>{filters}</aside>

        <div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
            {data === null
              ? Array.from({ length: 6 }).map((_, i) => <ProductSkeleton key={i} />)
              : (Array.isArray(data?.items) ? data.items : []).map((p) => <ProductCard key={p._id} p={p} />)}
          </div>

          {Array.isArray(data?.items) && data.items.length === 0 && (
            <div className="py-24 text-center">
              <p className="font-display text-2xl">No products found</p>
              <p className="mt-2 text-sm text-stone-500">Try a different search or clear the filters.</p>
              <button onClick={clearAll} className={`${btn} mt-6`}>Clear filters</button>
            </div>
          )}

          {data && data.pages > 1 && (
            <div className="mt-14 flex flex-wrap items-center justify-center gap-2">
              {Array.from({ length: data.pages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => set({ page: String(i + 1) })}
                  className={`h-10 w-10 rounded-full text-sm transition ${page === i + 1 ? 'bg-ink text-white' : 'hover:bg-stone-100'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}