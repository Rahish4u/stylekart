import { useEffect, useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import api, { errMsg } from "../api";
import { useToast } from "../context";
import { btn, btnOutline, input, inr } from "../utils";
import { Badge, fmtDate } from "./Orders";

const STATUSES = ["placed", "confirmed", "shipped", "delivered", "cancelled"];
const blank = {
  name: "",
  categoryId: "",
  price: "",
  stock: "",
  description: "",
  images: "",
  sizes: "",
  colors: "",
  isActive: true,
};
const byLine = (s) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
const byComma = (s) =>
  s
    .split(/[\n,]/)
    .map((x) => x.trim())
    .filter(Boolean);

export default function Admin() {
  const toast = useToast();
  const [tab, setTab] = useState("overview");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cats, setCats] = useState([]);
  const [modal, setModal] = useState(null); // { id, form }
  const [catForm, setCatForm] = useState({ title: '', description: '', image: '' });

  const load = () => {
   api.get("/products/admin/all").then((r) => setProducts(Array.isArray(r.data) ? r.data : [])).catch(() => setProducts([]));
   api.get("/orders").then((r) => setOrders(Array.isArray(r.data) ? r.data : [])).catch(() => setOrders([]));
    api.get("/categories/admin/all").then((r) => setCats(Array.isArray(r.data) ? r.data : [])).catch(() => setCats([]));
  };
  useEffect(() => {
    load();
  }, []);

  const call = async (fn, msg) => {
    try {
      await fn();
      if (msg) toast(msg);
      load();
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  const stats = useMemo(() => {
  const orderList = Array.isArray(orders) ? orders : [];
  const productList = Array.isArray(products) ? products : [];
  const paid = orderList.filter((o) => o.paymentStatus === "paid" && o.status !== "cancelled");
  const live = productList.filter((p) => p.isActive);
  return {
    revenue: paid.reduce((s, o) => s + (Number(o.total) || 0), 0),
    orders: orderList.length,
    pending: orderList.filter((o) => ["placed", "confirmed"].includes(o.status)).length,
    products: live.length,
    low: live.filter((p) => p.stock <= 5),
  };
}, [orders, products]);

  const openEdit = (p) =>
    setModal({
      id: p._id,
      form: {
        name: p.name,
        categoryId: p.categoryId?._id || "",
        price: p.price,
        stock: p.stock,
        description: p.description || "",
        images: (p.images || []).join("\n"),
        sizes: (p.sizes || []).join(", "),
        colors: (p.colors || []).join(", "),
        isActive: p.isActive,
      },
    });

  const saveProduct = (e) => {
    e.preventDefault();
    const m = modal.form;
    const body = {
      categoryId: m.categoryId,
      name: m.name,
      description: m.description,
      price: Number(m.price),
      stock: Number(m.stock),
      images: byLine(m.images),
      sizes: byComma(m.sizes),
      colors: byComma(m.colors),
    };
    call(async () => {
      if (modal.id)
        await api.put(`/products/${modal.id}`, {
          ...body,
          isActive: m.isActive,
        });
      else await api.post("/products", body);
      setModal(null);
    }, "Product saved");
  };

  const setM = (k) => (e) =>
    setModal({
      ...modal,
      form: {
        ...modal.form,
        [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
      },
    });

  const tabs = ["overview", "products", "categories", "orders"];
  const card = "rounded-2xl border border-stone-200 p-5";
  const th =
    "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-stone-500";
  const td = "px-4 py-3 text-sm";

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <h1 className="font-display text-4xl font-semibold">Admin dashboard</h1>
      <div className="mt-6 flex gap-2 overflow-x-auto border-b border-stone-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-5 py-2 text-sm capitalize transition ${tab === t ? "bg-ink text-white" : "hover:bg-stone-100"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="fade-up mt-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              ["Revenue (paid)", inr(stats.revenue)],
              ["Total orders", stats.orders],
              ["Pending orders", stats.pending],
              ["Active products", stats.products],
            ].map(([l, v]) => (
              <div key={l} className={card}>
                <p className="text-xs uppercase tracking-wider text-stone-500">
                  {l}
                </p>
                <p className="mt-2 font-display text-3xl font-semibold">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className={card}>
              <h2 className="font-semibold">Low stock (5 or fewer)</h2>
              {stats.low.length === 0 && (
                <p className="mt-3 text-sm text-stone-500">
                  All products are well stocked.
                </p>
              )}
              {(Array.isArray(stats?.low) ? stats.low : []).map((p) => (
                <div key={p._id} className="mt-3 flex justify-between text-sm">
                  <span>{p.name}</span>
                  <span className="font-medium text-red-600">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
            <div className={card}>
              <h2 className="font-semibold">Recent orders</h2>
              {orders.length === 0 && (
                <p className="mt-3 text-sm text-stone-500">No orders yet.</p>
              )}
              {(Array.isArray(orders) ? orders.slice(0, 5) : []).map((o) => (
                <div
                  key={o._id}
                  className="mt-3 flex items-center justify-between text-sm"
                >
                  <span>
                    #{o._id.slice(-6).toUpperCase()} · {o.userId?.name}
                  </span>
                  <span className="flex items-center gap-2">
                    <Badge v={o.status} />
                    {inr(o.total)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === "products" && (
        <div className="fade-up mt-8">
          <button
            onClick={() =>
              setModal({
                id: null,
                form: { ...blank, categoryId: cats[0]?._id || "" },
              })
            }
            className={btn}
          >
            <Plus size={16} /> Add product
          </button>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200">
            <table className="w-full">
              <thead className="bg-stone-50">
                <tr>
                  <th className={th}>Product</th>
                  <th className={th}>Category</th>
                  <th className={th}>Price</th>
                  <th className={th}>Stock</th>
                  <th className={th}>Status</th>
                  <th className={th}></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {(Array.isArray(products) ? products : []).map((p) => (
                  <tr key={p._id}>
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-10 overflow-hidden rounded-lg bg-stone-100">
                          {p.images?.[0] && (
                            <img
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                              src={p.images[0]}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        {p.name}
                      </div>
                    </td>
                    <td className={td}>{p.categoryId?.title}</td>
                    <td className={td}>{inr(p.price)}</td>
                    <td
                      className={`${td} ${p.stock <= 5 ? "font-medium text-red-600" : ""}`}
                    >
                      {p.stock}
                    </td>
                    <td className={td}>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${p.isActive ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-700"}`}
                      >
                        {p.isActive ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className={`${td} whitespace-nowrap text-right`}>
                      <button
                        onClick={() => openEdit(p)}
                        className="mr-4 underline underline-offset-4 hover:text-accent"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          call(
                            () =>
                              api.put(`/products/${p._id}`, {
                                isActive: !p.isActive,
                              }),
                            p.isActive ? "Product hidden" : "Product visible",
                          )
                        }
                        className="text-stone-500 hover:text-ink"
                      >
                        {p.isActive ? "Hide" : "Show"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && (
              <p className="p-8 text-center text-sm text-stone-500">
                No products yet. Create a category first, then add a product.
              </p>
            )}
          </div>
        </div>
      )}

      {/* CATEGORIES */}
      {tab === 'categories' && (
  <div className="fade-up mt-8 grid gap-8 lg:grid-cols-[360px_1fr]">
    <form
      onSubmit={(e) => {
        e.preventDefault();
        call(async () => {
          await api.post('/categories', catForm);
          setCatForm({ title: '', description: '', image: '' });
        }, 'Category added');
      }}
      className={`${card} h-fit space-y-3`}
    >
      <h2 className="font-semibold">Add category</h2>
      <input required placeholder="Title (e.g. Men)" value={catForm.title} onChange={(e) => setCatForm({ ...catForm, title: e.target.value })} className={input} />
      <input placeholder="Description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} className={input} />
      <input placeholder="Cover image URL" value={catForm.image} onChange={(e) => setCatForm({ ...catForm, image: e.target.value })} className={input} />
      <button className={`${btn} w-full`}>Add</button>
    </form>

    <div className="divide-y divide-stone-100 rounded-2xl border border-stone-200">
      {(Array.isArray(cats) ? cats : []).map((c) => (
        <div key={c._id} className="flex items-center justify-between gap-4 px-5 py-4 text-sm">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-stone-100">
              {c.image && (
                <img referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }} src={c.image} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <div>
              <p className="font-medium">
                {c.title}
                {!c.isActive && <span className="ml-2 rounded-full bg-stone-200 px-2 py-0.5 text-xs">Hidden</span>}
              </p>
              <p className="text-stone-500">{c.description}</p>
            </div>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => {
                const url = window.prompt(`Paste image URL for ${c.title}`, c.image || '');
                if (url !== null) call(() => api.put(`/categories/${c._id}`, { image: url.trim() }), 'Image updated');
              }}
              className="text-stone-500 hover:text-ink"
            >
              Image
            </button>
            <button
              onClick={() => call(() => api.put(`/categories/${c._id}`, { isActive: !c.isActive }), c.isActive ? 'Category hidden' : 'Category visible')}
              className="text-stone-500 hover:text-ink"
            >
              {c.isActive ? 'Hide' : 'Show'}
            </button>
            <button
              onClick={() => window.confirm(`Delete ${c.title}?`) && call(() => api.delete(`/categories/${c._id}`), 'Category deleted')}
              className="text-red-600 hover:underline"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
      {cats.length === 0 && <p className="p-8 text-center text-sm text-stone-500">No categories yet.</p>}
    </div>
  </div>
)}


      {/* ORDERS */}
      {tab === "orders" && (
        <div className="fade-up mt-8 overflow-x-auto rounded-2xl border border-stone-200">
          <table className="w-full">
            <thead className="bg-stone-50">
              <tr>
                <th className={th}>Order</th>
                <th className={th}>Customer</th>
                <th className={th}>Date</th>
                <th className={th}>Total</th>
                <th className={th}>Payment</th>
                <th className={th}>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {(Array.isArray(orders) ? orders : []).map((o) => (
                <tr key={o._id}>
                  <td className={td}>#{o._id.slice(-6).toUpperCase()}</td>
                  <td className={td}>
                    {o.userId?.name}
                    <p className="text-xs text-stone-500">{o.userId?.email}</p>
                  </td>
                  <td className={td}>{fmtDate(o.createdAt)}</td>
                  <td className={td}>{inr(o.total)}</td>
                  <td className={td}>
                    <Badge v={o.paymentStatus} />
                  </td>
                  <td className={td}>
                    <select
                      value={o.status}
                      disabled={o.status === "cancelled"}
                      onChange={(e) =>
                        call(
                          () =>
                            api.patch(`/orders/${o._id}/status`, {
                              status: e.target.value,
                            }),
                          "Status updated",
                        )
                      }
                      className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm capitalize outline-none"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && (
            <p className="p-8 text-center text-sm text-stone-500">
              No orders yet.
            </p>
          )}
        </div>
      )}

      {/* PRODUCT MODAL */}
      {modal && (
        <div
          className="fixed inset-0 z-90 flex items-start justify-center overflow-y-auto bg-black/50 p-4"
          onClick={() => setModal(null)}
        >
          <form
            onSubmit={saveProduct}
            onClick={(e) => e.stopPropagation()}
            className="fade-up my-8 w-full max-w-xl space-y-4 rounded-3xl bg-white p-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">
                {modal.id ? "Edit product" : "Add product"}
              </h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Close"
              >
                <X />
              </button>
            </div>
            <input
              required
              placeholder="Product name"
              value={modal.form.name}
              onChange={setM("name")}
              className={input}
            />
            <select
              required
              value={modal.form.categoryId}
              onChange={setM("categoryId")}
              className={input}
            >
              <option value="">Select category</option>
              {(Array.isArray(cats) ? cats.filter((c) => c.isActive) : []).map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
            </select>
            <div className="grid grid-cols-2 gap-4">
              <input
                required
                type="number"
                min="0"
                placeholder="Price (₹)"
                value={modal.form.price}
                onChange={setM("price")}
                className={input}
              />
              <input
                required
                type="number"
                min="0"
                placeholder="Stock"
                value={modal.form.stock}
                onChange={setM("stock")}
                className={input}
              />
            </div>
            <textarea
              rows="3"
              placeholder="Description"
              value={modal.form.description}
              onChange={setM("description")}
              className={input}
            />
            <textarea
              rows="3"
              placeholder={"Image URLs (one per line)\nhttps://..."}
              value={modal.form.images}
              onChange={setM("images")}
              className={input}
            />
            <div className="grid grid-cols-2 gap-4">
              <input
                placeholder="Sizes (S, M, L)"
                value={modal.form.sizes}
                onChange={setM("sizes")}
                className={input}
              />
              <input
                placeholder="Colours (Black, White)"
                value={modal.form.colors}
                onChange={setM("colors")}
                className={input}
              />
            </div>
            {modal.id && (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={modal.form.isActive}
                  onChange={setM("isActive")}
                />{" "}
                Visible in store
              </label>
            )}
            <div className="flex gap-3 pt-2">
              <button className={`${btn} flex-1`}>Save product</button>
              <button
                type="button"
                onClick={() => setModal(null)}
                className={btnOutline}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
