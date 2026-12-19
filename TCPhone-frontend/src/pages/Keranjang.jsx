import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const INITIAL_CART = [
  {
    id: 1,
    merk: 'Samsung',
    tipe: 'Galaxy S24 Ultra',
    warna: 'Abu-abu',
    storage: '256GB',
    harga: 19999000,
    gambar: '/images/galaxy-s24-ultra.jpg',
    qty: 1,
    selected: true,
  },
];

const getItemKey = (item) => `${item.id}-${item.storage || ''}-${item.warna || ''}`;

function ProductImage({ src, alt, iconClassName, imgClassName }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <span className={`material-symbols-outlined ${iconClassName}`}>
        smartphone
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={imgClassName}
    />
  );
}

export default function Keranjang() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('tcphone_cart');
    return saved ? JSON.parse(saved) : INITIAL_CART;
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('tcphone_user')) {
      navigate('/profil?auth_required=1');
    }
  }, [navigate]);

  const updateItems = (next) => {
    setItems(next);
    localStorage.setItem('tcphone_cart', JSON.stringify(next));
  };

  const allSelected = items.length > 0 && items.every((i) => i.selected);
  const selectedItems = items.filter((i) => i.selected);
  const totalCount = selectedItems.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = selectedItems.reduce((sum, i) => sum + i.harga * i.qty, 0);

  const toggleAll = () => {
    const next = !allSelected;
    updateItems(items.map((i) => ({ ...i, selected: next })));
  };

  const toggleItem = (key) => {
    updateItems(
      items.map((i) => (getItemKey(i) === key ? { ...i, selected: !i.selected } : i))
    );
  };

  const deleteSelected = () => {
    updateItems(items.filter((i) => !i.selected));
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Keranjang Belanja</h1>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-2xl border border-light-border p-4 flex items-center justify-between">
            <label className="inline-flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                className="w-4 h-4 accent-light-primary rounded"
              />
              <span className="text-sm font-bold text-slate-800">Pilih Semua Produk</span>
            </label>
            <button
              type="button"
              onClick={deleteSelected}
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              Hapus Terpilih
            </button>
          </div>

          {items.length === 0 ? (
            <div className="bg-white rounded-2xl border border-light-border p-12 text-center">
              <span className="material-symbols-outlined text-5xl text-slate-300">shopping_cart</span>
              <h3 className="text-lg font-bold text-slate-800 mt-3">Keranjang masih kosong</h3>
              <p className="text-sm text-slate-500 mt-1">Yuk cari smartphone impianmu di katalog!</p>
              <Link
                to="/"
                className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-light-primary text-white text-sm font-bold"
              >
                Lihat Katalog
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const itemKey = getItemKey(item);
                return (
                  <div
                    key={itemKey}
                    className="bg-white rounded-2xl border border-light-border p-4 sm:p-5 flex items-center gap-4"
                  >
                    <input
                      type="checkbox"
                      checked={item.selected}
                      onChange={() => toggleItem(itemKey)}
                      className="w-4 h-4 accent-light-primary"
                    />
                    <div className="w-20 h-20 bg-slate-100 rounded-xl flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                      <ProductImage
                        src={item.gambar}
                        alt={`${item.merk} ${item.tipe}`}
                        iconClassName="text-3xl text-slate-400"
                        imgClassName="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-medium text-slate-500">
                        {item.merk} &bull; {item.warna} &bull; {item.storage}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 truncate">{item.tipe}</h3>
                      <p className="font-mono text-sm font-bold text-light-primary mt-1">
                        Rp {item.harga.toLocaleString('id-ID')}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-slate-700">x{item.qty}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-light-border p-6 sticky top-28">
          <h2 className="text-lg font-bold text-slate-900 pb-4 border-b border-light-border">
            Ringkasan Belanja
          </h2>
          <div className="space-y-3 py-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Total Item Terpilih</span>
              <span className="font-semibold text-slate-900">{totalCount} barang</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Total Harga</span>
              <span className="font-mono font-bold text-slate-900">
                Rp {totalPrice.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
          <div className="pt-4 border-t border-light-border">
            <button
              type="button"
              disabled={totalCount === 0}
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 px-5 rounded-xl bg-light-primary text-white font-bold text-sm hover:bg-light-primary-hover transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Checkout Sekarang
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
