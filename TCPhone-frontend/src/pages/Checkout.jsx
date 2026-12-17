import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Checkout() {
  const navigate = useNavigate();
  const [alamat, setAlamat] = useState('Jl. Teknik Kimia, Keputih, Sukolilo, Surabaya');
  const [kurir, setKurir] = useState('JNE Regular (Gratis)');
  const [metode, setMetode] = useState('Transfer Bank (Virtual Account)');

  const handleBayar = (e) => {
    e.preventDefault();
    alert('Pesanan berhasil dibuat!');
    navigate('/riwayat');
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Checkout</h1>
      <form onSubmit={handleBayar} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white rounded-2xl border border-light-border p-6">
            <h2 className="text-base font-bold text-slate-900 mb-3">Alamat Pengiriman</h2>
            <textarea
              rows={3}
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
            />
          </div>

          <div className="bg-white rounded-2xl border border-light-border p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">Kurir Pengiriman</label>
              <select
                value={kurir}
                onChange={(e) => setKurir(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              >
                <option>JNE Regular (Gratis)</option>
                <option>J&amp;T Express (Rp 20.000)</option>
                <option>SiCepat BEST (Rp 25.000)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">Metode Pembayaran</label>
              <select
                value={metode}
                onChange={(e) => setMetode(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              >
                <option>Transfer Bank (Virtual Account)</option>
                <option>QRIS</option>
                <option>Kartu Kredit / Debit</option>
              </select>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-light-border p-6 sticky top-28">
          <h2 className="text-lg font-bold text-slate-900 pb-4 border-b border-light-border">
            Ringkasan Pembayaran
          </h2>
          <div className="space-y-2.5 py-4 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Kurir</span>
              <span className="font-semibold text-slate-900">{kurir}</span>
            </div>
            <div className="flex justify-between">
              <span>Pembayaran</span>
              <span className="font-semibold text-slate-900">{metode}</span>
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-xl bg-light-primary text-white font-bold text-sm hover:bg-light-primary-hover transition"
          >
            Bayar Sekarang
          </button>
        </div>
      </form>
    </main>
  );
}
