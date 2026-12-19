import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const FALLBACK_LIST = [
  {
    id: 1,
    merk: 'Samsung',
    tipe: 'Galaxy S24 Ultra',
    warna: 'Abu-abu',
    stok: 12,
    harga: 19999000,
    gambar: '/images/galaxy-s24-ultra.jpg',
    desc: 'Smartphone flagship dengan S-Pen terintegrasi, kamera 200MP, dan layar Dynamic AMOLED 2X.',
    storage: ['256GB', '512GB', '1TB'],
    colors: ['Abu-abu', 'Hitam', 'Ungu'],
  },
  {
    id: 2,
    merk: 'Apple',
    tipe: 'iPhone 15 Pro',
    warna: 'Biru',
    stok: 8,
    harga: 20999000,
    gambar: '/images/iphone-15-pro.jpg',
    desc: 'Desain titanium kelas dirgantara dengan chip A17 Pro dan kamera Pro 48MP.',
    storage: ['128GB', '256GB', '512GB'],
    colors: ['Biru', 'Hitam', 'Silver'],
  },
  {
    id: 3,
    merk: 'Xiaomi',
    tipe: 'Xiaomi 14',
    warna: 'Hitam',
    stok: 15,
    harga: 11999000,
    gambar: '/images/xiaomi-14.jpg',
    desc: 'Kolaborasi optik Leica Summilux dengan performa Snapdragon 8 Gen 3.',
    storage: ['256GB', '512GB'],
    colors: ['Hitam', 'Hijau', 'Silver'],
  },
  {
    id: 4,
    merk: 'Oppo',
    tipe: 'Reno 11 Pro',
    warna: 'Silver',
    stok: 10,
    harga: 8999000,
    gambar: '/images/oppo-reno-11-pro.jpg',
    desc: 'Kamera portrait telefoto profesional dengan pengisian daya super cepat SUPERVOOC.',
    storage: ['256GB', '512GB'],
    colors: ['Silver', 'Abu-abu'],
  },
];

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
      onError={() => setFailedSrc(src)}
      className={imgClassName}
    />
  );
}

export default function DetailProduk() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [selectedStorage, setSelectedStorage] = useState('256GB');
  const [selectedColor, setSelectedColor] = useState('Hitam');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const exactFallback = FALLBACK_LIST.find((p) => p.id === Number(id));
    const fallbackItem = exactFallback || FALLBACK_LIST[0];
    api
      .getProductById(id)
      .then((res) => {
        const data = res.data || res;
        setProduct({
          ...fallbackItem,
          ...data,
          gambar: data.gambar || exactFallback?.gambar || '',
          storage: data.storage || fallbackItem.storage,
          colors: data.colors || [data.warna || fallbackItem.colors[0]],
        });
        setSelectedStorage((data.storage || fallbackItem.storage)[0]);
        setSelectedColor(data.warna || fallbackItem.colors[0]);
      })
      .catch(() => {
        setProduct(fallbackItem);
        setSelectedStorage(fallbackItem.storage[0]);
        setSelectedColor(fallbackItem.colors[0]);
      });
  }, [id]);

  if (!product) {
    return <div className="max-w-7xl mx-auto px-4 py-8 text-slate-500">Memuat detail produk...</div>;
  }

  const extra = (product.storage || []).indexOf(selectedStorage) * 1500000;
  const displayPrice = Number(product.harga || 19999000) + Math.max(0, extra);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-light-primary mb-6 transition"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        Kembali ke Katalog
      </Link>

      <div className="bg-white rounded-2xl border border-light-border p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-slate-100 rounded-2xl p-6 flex items-center justify-center min-h-[320px] max-h-[460px] overflow-hidden">
          <ProductImage
            src={product.gambar}
            alt={`${product.merk} ${product.tipe}`}
            iconClassName="text-[120px] text-slate-400"
            imgClassName="w-full h-full max-h-[412px] object-contain rounded-xl"
          />
        </div>

        <div className="lg:col-span-7 flex flex-col">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-light-primary text-xs font-bold uppercase">
              {product.merk}
            </span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
              Stok Tersedia: {product.stok}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">{product.tipe}</h1>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-light-primary mt-3">
            Rp {displayPrice.toLocaleString('id-ID')}
          </p>
          <p className="text-sm text-slate-600 leading-relaxed mt-4 pb-6 border-b border-light-border">
            {product.desc}
          </p>

          <div className="mt-5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Pilih Kapasitas Penyimpanan
            </label>
            <div className="flex flex-wrap gap-2.5">
              {product.storage.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSelectedStorage(st)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                    st === selectedStorage
                      ? 'border-light-primary bg-indigo-50 text-light-primary'
                      : 'border-light-border text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Pilih Warna
            </label>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((cl) => (
                <button
                  key={cl}
                  type="button"
                  onClick={() => setSelectedColor(cl)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                    cl === selectedColor
                      ? 'border-light-primary bg-indigo-50 text-light-primary'
                      : 'border-light-border text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cl}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Jumlah
            </label>
            <div className="inline-flex items-center border border-light-border rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 font-bold"
              >
                -
              </button>
              <input
                type="number"
                value={qty}
                readOnly
                className="w-12 text-center text-sm font-bold text-slate-900 outline-none"
              />
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 font-bold"
              >
                +
              </button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-light-border flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => {
                const cart = JSON.parse(localStorage.getItem('tcphone_cart') || '[]');
                const existing = cart.find(
                  (c) =>
                    c.id === product.id &&
                    c.storage === selectedStorage &&
                    c.warna === selectedColor
                );
                if (existing) {
                  existing.qty += qty;
                  existing.gambar = product.gambar || existing.gambar || '';
                } else {
                  cart.push({
                    id: product.id,
                    merk: product.merk,
                    tipe: product.tipe,
                    warna: selectedColor,
                    storage: selectedStorage,
                    harga: displayPrice,
                    gambar: product.gambar || '',
                    qty,
                    selected: true,
                  });
                }
                localStorage.setItem('tcphone_cart', JSON.stringify(cart));
                navigate('/keranjang');
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border-2 border-light-primary text-light-primary font-bold text-sm hover:bg-indigo-50 transition"
            >
              <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
              Tambah ke Keranjang
            </button>
            <button
              type="button"
              onClick={() =>
                navigate('/beli-sekarang', {
                  state: {
                    product: {
                      id: product.id,
                      merk: product.merk,
                      tipe: product.tipe,
                      warna: selectedColor,
                      storage: selectedStorage,
                      harga: displayPrice,
                      qty,
                    },
                  },
                })
              }

              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-light-primary text-white font-bold text-sm hover:bg-light-primary-hover shadow-sm transition"
            >
              <span className="material-symbols-outlined text-[20px]">bolt</span>
              Beli Sekarang
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
