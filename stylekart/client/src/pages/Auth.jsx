import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { errMsg } from '../api';
import { useAuth, useToast } from '../context';
import { btn, input } from '../utils';

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const u = isLogin ? await login(f.email, f.password) : await register(f.name, f.email, f.password);
      toast(`Welcome, ${u.name.split(' ')[0]}!`);
      nav(loc.state?.from || (u.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (e2) {
      setErr(errMsg(e2));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-[80vh] md:grid-cols-2">
      <div className="relative hidden items-end bg-linear-to-br from-amber-200 via-rose-100 to-sky-200 p-12 md:flex">
        <div className="fade-up">
          <p className="font-display text-5xl font-semibold leading-tight">Style that<br />speaks for you.</p>
          <p className="mt-4 max-w-sm text-stone-700">Join StyleKart to save your bag, track orders and shop faster.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-14">
        <form onSubmit={submit} className="fade-up w-full max-w-sm">
          <h1 className="font-display text-4xl font-semibold">{isLogin ? 'Welcome back' : 'Create account'}</h1>
          <p className="mt-2 text-sm text-stone-500">{isLogin ? 'Login to continue shopping.' : 'It takes less than a minute.'}</p>

          <div className="mt-8 space-y-4">
            {!isLogin && <input required placeholder="Full name" value={f.name} onChange={set('name')} className={input} />}
            <input required type="email" placeholder="Email address" value={f.email} onChange={set('email')} className={input} />
            <div className="relative">
              <input required type={show ? 'text' : 'password'} minLength={8} placeholder="Password" value={f.password} onChange={set('password')} className={input} />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-500" aria-label="Show password">
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {!isLogin && <p className="text-xs text-stone-500">Minimum 8 characters.</p>}
          </div>

          {err && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{err}</p>}

          <button disabled={busy} className={`${btn} mt-6 w-full`}>{busy ? 'Please wait...' : isLogin ? 'Login' : 'Create account'}</button>

          <p className="mt-6 text-center text-sm text-stone-600">
            {isLogin ? 'New to StyleKart? ' : 'Already have an account? '}
            <Link to={isLogin ? '/register' : '/login'} state={loc.state} className="font-medium text-ink underline underline-offset-4">
              {isLogin ? 'Create an account' : 'Login'}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}