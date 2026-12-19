import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';

function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('tcphone_user') || 'null');
  } catch {
    return null;
  }
}

export default function Profil() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(
    searchParams.get('mode') === 'register' ? 'register' : 'login'
  );

  useEffect(() => {
    setMode(searchParams.get('mode') === 'register' ? 'register' : 'login');
    setMessage('');
  }, [searchParams]);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nama, setNama] = useState('');
  const [alamat, setAlamat] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const savedUser = getSavedUser();

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setMessage('');
  };

  const handleLogout = () => {
    localStorage.removeItem('tcphone_user');
    localStorage.removeItem('tcphone_token');
    setMessage('Berhasil logout.');
    navigate('/profil');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('Memproses...');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await api.login({
          username: username.trim(),
          password,
        });

        if (res.token) {
          localStorage.setItem('tcphone_token', res.token);
        } else {
          localStorage.removeItem('tcphone_token');
        }

        const user = res.user || res.data || {
          username: username.trim(),
          role: 'pembeli',
        };
        localStorage.setItem('tcphone_user', JSON.stringify(user));
        setMessage('Login berhasil!');
        navigate(user.role === 'admin' ? '/admin' : '/');
      } else {
        await api.register({
          nama: nama.trim(),
          username: username.trim(),
          password,
          alamat: alamat.trim(),
        });
        setPassword('');
        setMessage('Registrasi berhasil! Silakan login.');
        setMode('login');
      }
    } catch (err) {
      const detail =
        err.errors && typeof err.errors === 'object'
          ? ` (${Object.values(err.errors).join(' ')})`
          : '';
      setMessage(`Info: ${err.message}${detail}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (savedUser) {
    return (
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl border border-light-border p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-light-primary">
              account_circle
            </span>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                {savedUser.username}
              </h1>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-light-primary capitalize">
                {savedUser.role || 'pembeli'}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-light-border flex gap-3">
            {savedUser.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="flex-1 py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover transition"
              >
                Dashboard Admin
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 text-sm font-bold hover:bg-rose-100 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-md w-full mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl border border-light-border p-6 shadow-xs">
        {!savedUser && searchParams.get('auth_required') === '1' && (
          <div className="mb-5 flex items-center gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-rose-700">
            <span className="material-symbols-outlined text-[18px] text-rose-600 shrink-0">
              error
            </span>
            <p className="text-xs font-semibold">
              Silahkan daftar atau login terlebih dahulu
            </p>
          </div>
        )}
        <div className="flex gap-2 mb-6 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${
              mode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Daftar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <input
                type="text"
                placeholder="Nama Lengkap"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
              <input
                type="text"
                placeholder="Alamat"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
            </>
          )}
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar Akun'}
          </button>
          {message && <p className="text-xs text-center text-slate-600">{message}</p>}
        </form>
      </div>
    </main>
  );
}
