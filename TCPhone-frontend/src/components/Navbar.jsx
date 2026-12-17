import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const { pathname } = useLocation();
  const user = JSON.parse(localStorage.getItem('tcphone_user') || 'null');

  const pills = [
    { to: '/', label: 'Katalog' },
    { to: '/keranjang', label: 'Keranjang' },
    { to: '/riwayat', label: 'Riwayat Pemesanan' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-light-border">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pt-4 pb-3.5">
        {/* Top Row: Brand | Centered Search | Auth Buttons */}
        <div className="flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-4 shrink-0">
            <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              TCPhone
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs sm:text-sm font-semibold bg-white text-slate-700 border border-light-border">
              <span className="material-symbols-outlined text-[16px] text-light-primary">
                verified
              </span>
              Official Store
            </span>
          </Link>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="hidden md:flex flex-1 max-w-lg relative"
          >
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
              search
            </span>
            <input
              type="text"
              placeholder="Cari merek atau tipe handphone..."
              className="w-full pl-11 pr-4 py-2.5 text-sm bg-slate-100/90 border border-transparent focus:border-light-primary focus:bg-white rounded-full outline-none transition"
            />
          </form>

          <div className="shrink-0 flex items-center gap-2.5">
            {user ? (
              <Link
                to="/profil"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-light-border bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
              >
                <span className="material-symbols-outlined text-[18px] text-light-primary">
                  account_circle
                </span>
                <span>Profil</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/profil?mode=login"
                  className="px-4 py-2 rounded-xl border border-light-border bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
                >
                  Masuk
                </Link>
                <Link
                  to="/profil?mode=register"
                  className="px-4 py-2 rounded-xl bg-light-primary text-white text-sm font-semibold hover:bg-light-primary-hover shadow-sm transition"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Bottom Row: Centered Segmented Pill Navigation */}
        <div className="flex justify-center mt-3.5">
          <nav className="inline-flex items-center gap-1 p-1 rounded-full bg-slate-100/90 border border-slate-200/70">
            {pills.map((pill) => {
              const active = pathname === pill.to;
              return (
                <Link
                  key={pill.to}
                  to={pill.to}
                  className={`px-5 py-1.5 rounded-full text-xs sm:text-sm transition ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900 font-medium'
                  }`}
                >
                  {pill.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
