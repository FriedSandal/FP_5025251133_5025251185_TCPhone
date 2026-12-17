import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import DetailProduk from './pages/DetailProduk';
import Keranjang from './pages/Keranjang';
import Checkout from './pages/Checkout';
import BeliSekarang from './pages/BeliSekarang';
import Profil from './pages/Profil';
import Riwayat from './pages/Riwayat';
import Admin from './pages/Admin';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/produk/:id" element={<DetailProduk />} />
            <Route path="/keranjang" element={<Keranjang />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/beli-sekarang" element={<BeliSekarang />} />
            <Route path="/profil" element={<Profil />} />
            <Route path="/riwayat" element={<Riwayat />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
