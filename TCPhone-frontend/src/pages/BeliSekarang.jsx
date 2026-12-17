import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function BeliSekarang() {
  const navigate = useNavigate();
  const [nama, setNama] = useState('');
  const [alamat, setAlamat] = useState('');

  const handleOrder = (e) => {
    e.preventDefault();
    alert('Pesanan langsung berhasil diproses!');
    navigate('/riwayat');
  };

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Beli Sekarang (Direct Checkout)</h1>
      <form onSubmit={handleOrder} className="bg-white rounded-2xl border border-light-border p-6 space-y-4">
        <div>
          <label className="block text-sm font-bold text-slate-900 mb-1.5">Nama Penerima</label>
          <input
            type="text"
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Masukkan nama lengkap"
            className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-900 mb-1.5">Alamat Pengiriman</label>
          <textarea
            rows={3}
            required
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            placeholder="Masukkan alamat lengkap pengiriman"
            className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-light-primary text-white font-bold text-sm hover:bg-light-primary-hover transition"
        >
          Konfirmasi &amp; Bayar
        </button>
      </form>
    </main>
  );
}
