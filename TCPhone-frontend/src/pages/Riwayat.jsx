import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const STATUS_TABS = [
  { key: 'ALL', label: 'Semua' },
  { key: 'Diproses', label: 'Diproses' },
  { key: 'Dikirim', label: 'Dikirim' },
  { key: 'Selesai', label: 'Selesai' },
];

const SAMPLE_ORDERS = [
  {
    id: 'INV-2026-001',
    tanggal: '17 Des 2026',
    produk: 'Samsung Galaxy S24 Ultra (256GB, Abu-abu)',
    total: 19999000,
    status: 'Diproses',
  },
  {
    id: 'INV-2026-002',
    tanggal: '15 Des 2026',
    produk: 'Apple iPhone 15 Pro (256GB, Biru)',
    total: 20999000,
    status: 'Dikirim',
  },
];

function getStatusBadge(status) {
  if (status === 'Selesai') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (status === 'Dikirim') return 'bg-sky-50 text-sky-700 border-sky-200';
  return 'bg-amber-50 text-amber-700 border-amber-200';
}

export default function Riwayat() {
  const navigate = useNavigate();
  const [activeStatus, setActiveStatus] = useState('ALL');

  useEffect(() => {
    if (!localStorage.getItem('tcphone_user')) {
      navigate('/profil?auth_required=1');
    }
  }, [navigate]);

  const filtered =
    activeStatus === 'ALL'
      ? SAMPLE_ORDERS
      : SAMPLE_ORDERS.filter((o) => o.status === activeStatus);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Riwayat Pemesanan</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Pantau status pengiriman dan detail transaksi Anda
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1.5 bg-white p-1.5 rounded-xl border border-light-border">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveStatus(tab.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                activeStatus === tab.key
                  ? 'bg-light-primary text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-light-border p-12 text-center">
          <span className="material-symbols-outlined text-5xl text-slate-300">receipt_long</span>
          <h3 className="text-lg font-bold text-slate-800 mt-3">Belum ada transaksi</h3>
          <p className="text-sm text-slate-500 mt-1">
            Tidak ada pesanan dengan status &ldquo;{activeStatus}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-light-border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">{order.id}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1">{order.produk}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{order.tanggal}</p>
              </div>
              <p className="font-mono text-base font-bold text-slate-900">
                Rp {order.total.toLocaleString('id-ID')}
              </p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
