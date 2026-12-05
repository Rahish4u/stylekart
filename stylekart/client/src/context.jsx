import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from './api';

const AuthCtx = createContext(null);
const CartCtx = createContext(null);
const ToastCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);
export const useCart = () => useContext(CartCtx);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setList((l) => [...l, { id, message, type }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 3000);
  }, []);
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="fixed bottom-5 right-5 z-\[100\] flex flex-col gap-2">
        {list.map((t) => (
          <div key={t.id} className={`fade-up rounded-xl px-5 py-3 text-sm text-white shadow-xl ${t.type === 'error' ? 'bg-red-600' : 'bg-ink'}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

const readUser = () => {
  try {
    return localStorage.getItem('sk_token') ? JSON.parse(localStorage.getItem('sk_user')) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  const save = (data) => {
    localStorage.setItem('sk_token', data.token);
    localStorage.setItem('sk_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };
  const login = async (email, password) => save((await api.post('/auth/login', { email, password })).data);
  const register = async (name, email, password) => save((await api.post('/auth/register', { name, email, password })).data);
  const logout = () => {
    localStorage.removeItem('sk_token');
    localStorage.removeItem('sk_user');
    setUser(null);
  };

  return <AuthCtx.Provider value={{ user, login, register, logout }}>{children}</AuthCtx.Provider>;
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], total: 0 });

  const refresh = useCallback(async () => {
    if (!user) return setCart({ items: [], total: 0 });
    try {
      setCart((await api.get('/cart')).data);
    } catch {
      /* ignore */
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = async (productId, quantity = 1) => setCart((await api.post('/cart/items', { productId, quantity })).data);
  const setQty = async (productId, quantity) => setCart((await api.put(`/cart/items/${productId}`, { quantity })).data);
  const remove = async (productId) => setCart((await api.delete(`/cart/items/${productId}`)).data);
  const count = cart.items.reduce((s, i) => s + i.quantity, 0);

  return <CartCtx.Provider value={{ cart, count, add, setQty, remove, refresh }}>{children}</CartCtx.Provider>;
}