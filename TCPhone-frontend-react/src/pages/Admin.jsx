import { useState } from 'react';
import { api } from '../services/api';

export default function Admin() {
  const [form, setForm] = useState({
    merk: '',
    tipe: '',
    warna: '',
    stok: 10,
    spesifikasi: '{}',
  });
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Mengirim...');
    try {
      await api.createProduct({
        ...form,
        stok: Number(form.stok),
      });
      setStatus('Produk berhasil ditambahkan!');
      setForm({ merk: '', tipe: '', warna: '', stok: 10, spesifikasi: '{}' });
    } catch (err) {
      setStatus(`Gagal: ${err.message}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 w-full">
      <h1 className="text-2xl font-bold text-slate-900 mb-4">Admin Dashboard — Tambah Produk</h1>
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-light-border rounded-2xl p-6 space-y-4 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Merk (mis: Samsung)"
            value={form.merk}
            onChange={(e) => setForm({ ...form, merk: e.target.value })}
            required
            className="px-3.5 py-2.5 rounded-xl border border-light-border text-sm"
          />
          <input
            type="text"
            placeholder="Tipe (mis: Galaxy S25)"
            value={form.tipe}
            onChange={(e) => setForm({ ...form, tipe: e.target.value })}
            required
            className="px-3.5 py-2.5 rounded-xl border border-light-border text-sm"
          />
          <input
            type="text"
            placeholder="Warna (mis: Hitam)"
            value={form.warna}
            onChange={(e) => setForm({ ...form, warna: e.target.value })}
            required
            className="px-3.5 py-2.5 rounded-xl border border-light-border text-sm"
          />
          <input
            type="number"
            placeholder="Stok"
            value={form.stok}
            onChange={(e) => setForm({ ...form, stok: e.target.value })}
            required
            className="px-3.5 py-2.5 rounded-xl border border-light-border text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-light-primary text-white text-sm font-semibold hover:bg-light-primary-hover"
        >
          Simpan Produk
        </button>
        {status && <p className="text-sm text-slate-600 mt-2">{status}</p>}
      </form>
    </div>
  );
}
