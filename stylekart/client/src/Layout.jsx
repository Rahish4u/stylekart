import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, Menu, X, ChevronDown } from 'lucide-react';
import api from './api';
import { useAuth, useCart } from './context';

function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const nav = useNavigate();
  const isAdmin = user?.role === 'admin';
  const [cats, setCats] = useState([]);
  const [menu, setMenu] = useState(false);
  const [acct, setAcct] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const [solid, setSolid] = useState(false);
  const acctRef = useRef(null);

  useEffect(() => {
    api.get('/categories').then((r) => setCats(Array.isArray(r.data) ? r.data : [])).catch(() => setCats([]));
    const onScroll = () => setSolid(window.scrollY > 8);
    const onDown = (e) => {
      if (acctRef.current && !acctRef.current.contains(e.target)) setAcct(false);
    };
    window.addEventListener('scroll', onScroll);
    document.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mousedown', onDown);
    };
  }, []);

  const go = (path) => {
    setMenu(false);
    setSearchOpen(false);
    setAcct(false);
    nav(path);
  };
  const onSearch = (e) => {
    e.preventDefault();
    go(`/shop?q=${encodeURIComponent(q.trim())}`);
  };
  const doLogout = () => {
    logout();
    go('/');
  };

  const link =
    'relative text-sm tracking-wide text-stone-600 transition hover:text-ink after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-ink after:transition-all hover:after:w-full';
  const dd = 'block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-stone-100';

  return (
    <header className={`sticky top-0 z-50 transition ${solid ? 'bg-white/90 shadow-sm backdrop-blur' : 'bg-white'}`}>
      <div className="bg-ink py-2 text-center text-xs tracking-wide text-white">Free delivery on every order · Easy returns</div>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
        <div className="flex items-center gap-2">
          <button className="p-2 md:hidden" onClick={() => setMenu(!menu)} aria-label="Menu">
            {menu ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Link to="/" className="font-display text-2xl font-semibold tracking-tight">
            Style<span className="text-accent">Kart</span>
          </Link>
        </div>

        <nav className="hidden items-center gap-8 md:flex">
          <Link to="/" className={link}>Home</Link>
          <Link to="/shop" className={link}>Shop</Link>
          {(Array.isArray(cats) ? cats : []).map((c) => (
            <Link key={c._id} to={`/shop?category=${c._id}`} className={link}>{c.title}</Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <button className="p-2" onClick={() => setSearchOpen(!searchOpen)} aria-label="Search"><Search size={20} /></button>

          {!user && (
            <>
              <Link to="/login" className="hidden px-3 text-sm hover:text-accent sm:block">Login</Link>
              <Link to="/register" className="hidden rounded-full bg-ink px-5 py-2 text-sm text-white transition hover:bg-accent sm:block">Sign up</Link>
            </>
          )}
          {user && !isAdmin && <Link to="/orders" className={`${link} mx-2 hidden lg:block`}>My orders</Link>}
          {isAdmin && (
            <Link to="/admin" className="hidden rounded-full border border-ink px-4 py-1.5 text-sm transition hover:bg-ink hover:text-white sm:block">Dashboard</Link>
          )}

          {user && (
            <div className="relative" ref={acctRef}>
              <button onClick={() => setAcct(!acct)} className="flex items-center gap-2 rounded-full p-1 pr-2 transition hover:bg-stone-100" aria-label="Account">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-sm font-medium text-white">{user.name[0].toUpperCase()}</span>
                <ChevronDown size={14} className={`transition ${acct ? 'rotate-180' : ''}`} />
              </button>
              {acct && (
                <div className="fade-up absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl">
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                  </div>
                  <hr className="my-1" />
                  {isAdmin ? (
                    <button onClick={() => go('/admin')} className={dd}>Admin dashboard</button>
                  ) : (
                    <button onClick={() => go('/orders')} className={dd}>My orders</button>
                  )}
                  <button onClick={doLogout} className={dd}>Logout</button>
                </div>
              )}
            </div>
          )}

          {!isAdmin && (
            <Link to="/cart" className="relative p-2" aria-label="Bag">
              <ShoppingBag size={20} />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">{count}</span>
              )}
            </Link>
          )}
        </div>
      </div>

      {searchOpen && (
        <form onSubmit={onSearch} className="fade-up border-t border-stone-100 bg-white px-5 py-3">
          <div className="mx-auto flex max-w-2xl items-center gap-3 rounded-full bg-stone-100 px-5 py-2.5">
            <Search size={18} className="text-stone-500" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shirts, jeans, dresses..." className="w-full bg-transparent text-sm outline-none" />
          </div>
        </form>
      )}

      {menu && (
        <div className="fade-up border-t border-stone-100 bg-white px-5 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            <button onClick={() => go('/')} className={dd}>Home</button>
            <button onClick={() => go('/shop')} className={dd}>Shop</button>
            {(Array.isArray(cats) ? cats : []).map((c) => (
              <button key={c._id} onClick={() => go(`/shop?category=${c._id}`)} className={dd}>{c.title}</button>
            ))}
            <hr className="my-2" />
            {!user && (
              <>
                <button onClick={() => go('/login')} className={dd}>Login</button>
                <button onClick={() => go('/register')} className={dd}>Sign up</button>
              </>
            )}
            {user && !isAdmin && <button onClick={() => go('/orders')} className={dd}>My orders</button>}
            {isAdmin && <button onClick={() => go('/admin')} className={dd}>Admin dashboard</button>}
            {user && <button onClick={doLogout} className={dd}>Logout</button>}
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
  const col = 'mt-4 space-y-2 text-sm text-stone-400';
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
        <div>
          <p className="font-display text-2xl">Style<span className="text-accent">Kart</span></p>
          <p className="mt-4 max-w-xs text-sm text-stone-400">Modern fashion for everyday life. Curated styles, honest prices, fast delivery.</p>
        </div>
        <div><p className="text-sm font-medium">Shop</p><ul className={col}><li>Men</li><li>Women</li><li>Kids</li><li>New arrivals</li></ul></div>
        <div><p className="text-sm font-medium">Help</p><ul className={col}><li>Track order</li><li>Returns</li><li>Shipping</li><li>Contact us</li></ul></div>
        <div><p className="text-sm font-medium">Secure shopping</p><ul className={col}><li>Encrypted checkout</li><li>No card data stored</li><li>Verified sellers</li></ul></div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-stone-500">© 2026 StyleKart. MCA Capstone Project.</div>
    </footer>
  );
}

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  );
}