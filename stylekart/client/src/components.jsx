import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { errMsg } from "./api";
import { useAuth, useCart, useToast } from "./context";
import { inr } from "./utils";

// Scroll karne par smooth fade-in
export function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          o.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition duration-700 ${shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"} ${className}`}
    >
      {children}
    </div>
  );
}

export function Placeholder({ name = "S" }) {
  return (
    <div className="grid h-full w-full place-items-center bg-linear-to-br from-stone-200 to-stone-100">
      <span className="font-display text-6xl text-stone-400">{name[0]}</span>
    </div>
  );
}

export function ProductSkeleton() {
  return (
    <div>
      <div className="skeleton rounded-2xl" style={{ aspectRatio: "3 / 4" }} />
      <div className="skeleton mt-3 h-3 w-1/3 rounded" />
      <div className="skeleton mt-2 h-4 w-3/4 rounded" />
      <div className="skeleton mt-2 h-4 w-1/4 rounded" />
    </div>
  );
}

export function ProductCard({ p }) {
  const { user } = useAuth();
  const { add } = useCart();
  const toast = useToast();
  const nav = useNavigate();

  const quickAdd = async (e) => {
    e.preventDefault();
    if (!user) return nav("/login", { state: { from: "/shop" } });
    try {
      await add(p._id, 1);
      toast("Added to your bag");
    } catch (err) {
      toast(errMsg(err), "error");
    }
  };

  return (
    <Link to={`/product/${p._id}`} className="group block">
    
      <div
        className="relative overflow-hidden rounded-2xl bg-stone-100"
        style={{ aspectRatio: "3 / 4" }}
      >
        {p.images?.[0] ? (
          <img
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            src={p.images[0]}
            alt={p.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <Placeholder name={p.name} />
        )}
        {p.stock === 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-medium">
            Sold out
          </span>
        )}
        {p.stock > 0 && p.stock <= 5 && (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-xs font-medium text-white">
            Only {p.stock} left
          </span>
        )}
        {p.stock > 0 && user?.role !== 'admin' && (
          <button
            onClick={quickAdd}
            className="absolute inset-x-3 bottom-3 flex translate-y-4 items-center justify-center gap-2 rounded-full bg-white/95 py-2.5 text-sm font-medium opacity-0 shadow-lg transition duration-300 hover:bg-ink hover:text-white group-hover:translate-y-0 group-hover:opacity-100"
          >
            <ShoppingBag size={15} /> Quick add
          </button>
        )}
      </div>
      <div className="mt-3 px-1">
        <p className="text-[11px] uppercase tracking-widest text-stone-500">
          {p.categoryId?.title}
        </p>
        <h3 className="mt-1 truncate text-sm font-medium">{p.name}</h3>
        <p className="mt-1 text-sm font-semibold">{inr(p.price)}</p>
      </div>
    </Link>
  );
}

// Login zaroori wale pages ke liye guard
export function Protected({ children, admin }) {
  const { user } = useAuth();
  const loc = useLocation();
  if (!user)
    return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
