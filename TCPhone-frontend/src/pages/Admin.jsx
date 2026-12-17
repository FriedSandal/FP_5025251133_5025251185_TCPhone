import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

const INITIAL_PRODUCTS = [
  { id: 1, merk: 'Samsung', tipe: 'Galaxy S24 Ultra', warna: 'Abu-abu', harga: 19999000, stok: 12 },
  { id: 2, merk: 'Apple', tipe: 'iPhone 15 Pro', warna: 'Biru', harga: 20999000, stok: 4 },
  { id: 3, merk: 'Xiaomi', tipe: 'Xiaomi 14', warna: 'Hitam', harga: 11999000, stok: 15 },
  { id: 4, merk: 'Oppo', tipe: 'Reno 11 Pro', warna: 'Silver', harga: 8999000, stok: 3 },
];

const INITIAL_ORDERS = [
  { id: 'INV-2026-001', pelanggan: 'Irsyad', produk: 'Samsung Galaxy S24 Ultra', total: 19999000, status: 'Diproses' },
  { id: 'INV-2026-002', pelanggan: 'Garda', produk: 'Apple iPhone 15 Pro', total: 20999000, status: 'Dikirim' },
];

export default function Admin() {
  const user = JSON.parse(localStorage.getItem('tcphone_user') || 'null');
  const isAdmin = user && user.role === 'admin';

  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [orders] = useState(INITIAL_ORDERS);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ merk: '', tipe: '', warna: '', harga: '', stok: 10 });

  useEffect(() => {
    api
      .getProducts()
      .then((res) => {
        const list = Array.isArray(res) ? res : res.data || [];
        if (list.length) setProducts(list);
      })
      .catch(() => {});
  }, []);

  const lowStockCount = products.filter((p) => Number(p.stok) <= 5).length;
  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);

  const filteredProducts = products.filter(
    (p) =>
      p.tipe.toLowerCase().includes(search.toLowerCase()) ||
      p.merk.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({ merk: '', tipe: '', warna: '', harga: '', stok: 10 });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({ merk: p.merk, tipe: p.tipe, warna: p.warna, harga: p.harga || '', stok: p.stok });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = { ...form, harga: Number(form.harga || 0), stok: Number(form.stok || 0) };
    if (editingId) {
      await api.updateProduct(editingId, payload).catch(() => {});
      setProducts(products.map((p) => (p.id === editingId ? { ...p, ...payload } : p)));
    } else {
      await api.createProduct(payload).catch(() => {});
      setProducts([...products, { id: Date.now(), ...payload }]);
    }
    setShowModal(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus produk ini?')) return;
    await api.deleteProduct(id).catch(() => {});
    setProducts(products.filter((p) => p.id !== id));
  };

  if (!isAdmin) {
    return (
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-light-border p-8 shadow-xs">
          <span className="material-symbols-outlined text-5xl text-rose-500">lock</span>
          <h1 className="text-xl font-extrabold text-slate-900 mt-3">Akses Khusus Admin</h1>
          <p className="text-sm text-slate-500 mt-2">
            Silakan login menggunakan akun <strong>Admin</strong> terlebih dahulu untuk mengakses halaman ini.
          </p>
          <Link
            to="/profil"
            className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover transition"
          >
            Login Sekarang
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* STATISTIK RINGKAS */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Total Produk HP</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{products.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Stok Menipis (&le; 5)</p>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">{lowStockCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Total Pesanan Masuk</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{orders.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-light-border p-5">
          <p className="text-xs font-semibold text-slate-500">Total Pendapatan</p>
          <p className="font-mono text-xl font-extrabold text-light-primary mt-1">
            Rp {totalRevenue.toLocaleString('id-ID')}
          </p>
        </div>
      </section>

      {/* TAB SWITCHER */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="inline-flex p-1 rounded-xl bg-white border border-light-border">
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`px-5 py-2 rounded-lg text-sm font-bold transition ${
              tab === 'products' ? 'bg-light-primary text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kelola Produk &amp; Stok
          </button>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`px-5 py-2 rounded-lg text-sm font-bold transition ${
              tab === 'orders' ? 'bg-light-primary text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Kelola Pesanan Pelanggan
          </button>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover shadow-sm transition"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          Tambah Produk Baru
        </button>
      </div>

      {/* PANEL 1: TABEL KELOLA PRODUK */}
      {tab === 'products' ? (
        <section className="bg-white rounded-2xl border border-light-border overflow-hidden">
          <div className="p-5 border-b border-light-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">Daftar Katalog Handphone</h2>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama / merk HP..."
              className="px-3.5 py-2 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-light-border text-xs font-bold uppercase text-slate-500">
                  <th className="py-3.5 px-5">Produk</th>
                  <th className="py-3.5 px-4">Merk &amp; Warna</th>
                  <th className="py-3.5 px-4">Harga</th>
                  <th className="py-3.5 px-4">Stok</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-5 font-bold text-slate-900">{p.tipe}</td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {p.merk} &bull; {p.warna}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">
                      Rp {Number(p.harga || 0).toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          Number(p.stok) <= 5
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {p.stok}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="px-3 py-1.5 rounded-lg border border-light-border text-xs font-semibold hover:bg-slate-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="bg-white rounded-2xl border border-light-border p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900 mb-3">Pesanan Pelanggan</h2>
          {orders.map((o) => (
            <div
              key={o.id}
              className="p-4 rounded-xl border border-light-border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <span className="font-mono text-xs font-bold text-slate-500">{o.id}</span>
                <p className="font-bold text-slate-900">
                  {o.pelanggan} &mdash; {o.produk}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold">
                  Rp {o.total.toLocaleString('id-ID')}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-light-primary">
                  {o.status}
                </span>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* MODAL TAMBAH / EDIT PRODUK */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-light-border p-6 w-full max-w-md space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              {editingId ? 'Edit Produk' : 'Tambah Produk Baru'}
            </h3>
            <input
              type="text"
              placeholder="Merk (mis: Samsung)"
              value={form.merk}
              onChange={(e) => setForm({ ...form, merk: e.target.value })}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
            />
            <input
              type="text"
              placeholder="Tipe (mis: Galaxy S25)"
              value={form.tipe}
              onChange={(e) => setForm({ ...form, tipe: e.target.value })}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
            />
            <input
              type="text"
              placeholder="Warna"
              value={form.warna}
              onChange={(e) => setForm({ ...form, warna: e.target.value })}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                placeholder="Harga (Rp)"
                value={form.harga}
                onChange={(e) => setForm({ ...form, harga: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
              <input
                type="number"
                placeholder="Stok"
                value={form.stok}
                onChange={(e) => setForm({ ...form, stok: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-light-border rounded-xl outline-none focus:border-light-primary"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl border border-light-border text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-light-primary text-white text-sm font-bold hover:bg-light-primary-hover"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
