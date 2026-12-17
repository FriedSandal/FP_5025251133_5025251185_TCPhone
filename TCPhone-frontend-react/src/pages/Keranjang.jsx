import { Link } from 'react-router-dom';

export default function Keranjang() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-8 w-full">
      <h1 className="text-2xl font-bold text-slate-900 mb-4">Keranjang Belanja</h1>
      <div className="bg-white border border-light-border rounded-2xl p-6 text-center text-slate-500">
        <p>Keranjang belanja Anda siap dihubungkan dengan state &amp; API.</p>
        <Link
          to="/checkout"
          className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-light-primary text-white text-sm font-semibold hover:bg-light-primary-hover"
        >
          Lanjut ke Checkout
        </Link>
      </div>
    </div>
  );
}
