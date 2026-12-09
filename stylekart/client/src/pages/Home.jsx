import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Truck,
  RefreshCcw,
  ShieldCheck,
  Headphones,
} from "lucide-react";
import api from "../api";
import { ProductCard, ProductSkeleton, Reveal } from "../components";
import { btn, btnOutline } from "../utils";

const grads = [
  "from-amber-200 to-orange-100",
  "from-rose-200 to-pink-100",
  "from-sky-200 to-indigo-100",
  "from-emerald-200 to-teal-100",
];

const perks = [
  [Truck, "Free delivery", "On every order"],
  [RefreshCcw, "Easy returns", "Hassle-free policy"],
  [ShieldCheck, "Secure payments", "No card data stored"],
  [Headphones, "Friendly support", "We are here to help"],
];

export default function Home() {
  const [cats, setCats] = useState([]);
  const [items, setItems] = useState(null);

  useEffect(() => {
    api.get("/categories").then((r) => setCats(Array.isArray(r.data) ? r.data : [])).catch(() => setCats([]));
    api.get("/products", { params: { limit: 8 } }).then((r) => setItems(Array.isArray(r.data?.items) ? r.data.items : [])).catch(() => setItems([]));
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="bg-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 md:grid-cols-2 md:py-24">
          <div className="fade-up">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-accent">
              New season · 2026
            </p>
            <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] md:text-7xl">
              Dress the way <em className="text-accent">you</em> feel.
            </h1>
            <p className="mt-6 max-w-md text-stone-600">
              Curated fashion for men, women and kids. Effortless essentials and
              statement pieces, delivered to your door.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop" className={btn}>
                Shop now <ArrowRight size={16} />
              </Link>
              <Link to="/shop?sort=-createdAt" className={btnOutline}>
                New arrivals
              </Link>
            </div>
          </div>
          <div className="grid h-\[420px\] grid-cols-2 gap-4 md\:h-\[520px]">
            {[0, 1, 2].map((i) => {
              const p = items?.[i];
              return (
                <Link
                  key={i}
                  to={p ? `/product/${p._id}` : "/shop"}
                  className={`group relative overflow-hidden rounded-3xl bg-linear-to-br ${grads[i]} ${i === 0 ? "row-span-2" : ""}`}
                >
                  {p?.images?.[0] && (
                    <img
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      src={p.images[0]}
                      alt={p.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  )}
                  {p && (
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-medium">
                      {p.name}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* PERKS */}
      <section className="border-b border-stone-100">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-8 md:grid-cols-4">
          {perks.map(([Icon, t, s]) => (
            <div key={t} className="flex items-center gap-3">
              <Icon size={26} className="text-accent" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium">{t}</p>
                <p className="text-xs text-stone-500">{s}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      {cats.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pt-20">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold md:text-4xl">
              Shop by category
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(Array.isArray(cats) ? cats : []).map((c, i) => (
              <Reveal key={c._id} delay={i * 80}>
                <Link
                  to={`/shop?category=${c._id}`}
                  className={`group relative block h-72 overflow-hidden rounded-3xl bg-linear-to-br ${grads[i % 4]}`}
                >
                  {c.image && (
                    <>
                      <img
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        src={c.image}
                        alt={c.title}
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />
                    </>
                  )}
                  <div
                    className={`absolute bottom-0 left-0 p-6 ${c.image ? "text-white" : "text-ink"}`}
                  >
                    <h3 className="font-display text-3xl font-semibold">
                      {c.title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-sm transition-all group-hover:gap-3">
                      Explore <ArrowRight size={15} />
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* NEW ARRIVALS */}
      <section className="mx-auto max-w-7xl px-5 pt-20">
        <div className="flex items-end justify-between">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold md:text-4xl">
              New arrivals
            </h2>
          </Reveal>
          <Link
            to="/shop"
            className="text-sm underline underline-offset-4 hover:text-accent"
          >
            View all
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {items === null
            ? Array.from({ length: 4 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))
            : (Array.isArray(items) ? items : []).map((p, i) => (
                <Reveal key={p._id} delay={(i % 4) * 80}>
                  <ProductCard p={p} />
                </Reveal>
              ))}
        </div>
        {items?.length === 0 && (
          <p className="py-16 text-center text-stone-500">
            No products yet. Add some from the admin panel.
          </p>
        )}
      </section>

      {/* BANNER */}
      <section className="mx-auto mt-24 max-w-7xl px-5">
        <Reveal>
          <div className="rounded-3xl bg-ink px-8 py-16 text-center text-white md:py-20">
            <p className="text-xs uppercase tracking-[0.3em] text-accent">
              StyleKart promise
            </p>
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-semibold md:text-5xl">
              Free delivery on every order, always.
            </h2>
            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-ink transition hover:bg-accent hover:text-white"
            >
              Start shopping <ArrowRight size={16} />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
