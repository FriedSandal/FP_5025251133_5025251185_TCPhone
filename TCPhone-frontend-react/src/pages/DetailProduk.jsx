import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';

export default function DetailProduk() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getProductById(id)
      .then((res) => setProduct(res.data || res))
      .catch((err) => setError(err.message));
  }, [id]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 w-full">
      <Link to="/" className="text-sm font-semibold text-light-primary hover:underline">
        &larr; Kembali ke Katalog
      </Link>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {product ? (
        <div className="mt-6 bg-white border border-light-border rounded-2xl p-6 shadow-sm">
          <span className="text-xs font-semibold uppercase text-light-primary">{product.merk}</span>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">{product.tipe}</h1>
          <p className="text-sm text-slate-600 mt-2">Warna: {product.warna} | Stok: {product.stok}</p>
          <div className="mt-6 flex gap-3">
            <Link
              to="/keranjang"
              className="px-5 py-2.5 rounded-xl border border-light-border font-semibold text-sm hover:bg-slate-50"
            >
              Tambah ke Keranjang
            </Link>
            <Link
              to="/beli-sekarang"
              className="px-5 py-2.5 rounded-xl bg-light-primary text-white font-semibold text-sm hover:bg-light-primary-hover"
            >
              Beli Sekarang
            </Link>
          </div>
        </div>
      ) : (
        !error && <p className="mt-4 text-slate-500">Memuat detail produk...</p>
      )}
    </div>
  );
}
