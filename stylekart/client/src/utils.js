export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

export const btn =
  'inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-white transition duration-300 hover:bg-accent active:scale-95 disabled:cursor-not-allowed disabled:opacity-50';
export const btnOutline =
  'inline-flex items-center justify-center gap-2 rounded-full border border-ink px-7 py-3.5 text-sm font-medium transition duration-300 hover:bg-ink hover:text-white active:scale-95';
export const input =
  'w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-ink focus:ring-4 focus:ring-stone-100';