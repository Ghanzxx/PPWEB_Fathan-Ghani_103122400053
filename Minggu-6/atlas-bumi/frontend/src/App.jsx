import { useState } from "react";
import Header from "./components/Header";
import Ringkasan from "./components/Ringkasan";
import FormTambahLokasi from "./components/FormTambahLokasi";
import DaftarLokasi from "./components/DaftarLokasi";
import Footer from "./components/Footer";
import "./index.css";

const INITIAL_LOKASI = [
  {
    id: "loc-bromo",
    nama: "Gunung Bromo",
    wilayah: "Indonesia, Jawa Timur",
    kategori: "Pegunungan",
    latitude: -7.9425,
    longitude: 112.953,
    gambar: "https://via.placeholder.com/400x240?text=Gunung+Bromo",
    alt: "Pemandangan kawah Gunung Bromo di pagi hari dengan kabut tipis",
    deskripsi:
      "Gunung berapi aktif di kawasan Taman Nasional Bromo Tengger Semeru dengan lautan pasir luas.",
  },
  {
    id: "loc-raja-ampat",
    nama: "Raja Ampat",
    wilayah: "Indonesia, Papua Barat Daya",
    kategori: "Bahari",
    latitude: -0.2346,
    longitude: 130.5079,
    gambar: "https://via.placeholder.com/400x240?text=Raja+Ampat",
    alt: "Gugusan pulau karst hijau di perairan biru Raja Ampat",
    deskripsi:
      "Kepulauan dengan keanekaragaman hayati laut tinggi dan gugusan pulau karst ikonik.",
  },
  {
    id: "loc-rinjani",
    nama: "Gunung Rinjani",
    wilayah: "Indonesia, Nusa Tenggara Barat",
    kategori: "Pegunungan",
    latitude: -8.4113,
    longitude: 116.4573,
    gambar: "https://via.placeholder.com/400x240?text=Gunung+Rinjani",
    alt: "Puncak Gunung Rinjani dengan latar belakang Danau Segara Anak",
    deskripsi:
      "Gunung berapi tertinggi kedua di Indonesia dengan kaldera Danau Segara Anak.",
  },
];

export default function App() {
  const [lokasiList, setLokasiList] = useState(INITIAL_LOKASI);
  const [selectedId, setSelectedId] = useState(INITIAL_LOKASI[0].id);

  function handleTambahLokasi(lokasiBaru) {
    const item = {
      ...lokasiBaru,
      id: `loc-${Date.now()}`,
      alt: `Foto ${lokasiBaru.nama} di ${lokasiBaru.wilayah}`,
    };
    setLokasiList((prev) => [item, ...prev]);
    setSelectedId(item.id);
  }

  function handleHapusLokasi(id) {
    setLokasiList((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? null);
      }
      return next;
    });
  }

  const lokasiTerpilih =
    lokasiList.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="app-shell">
      <Header
        judul="Atlas Bumi"
        tagline="Katalog dan pemetaan lokasi geografis (React Dasar - Minggu 6)"
      />

      <main className="container">
        <Ringkasan items={lokasiList} />

        <section className="panel" aria-labelledby="detail-aktif-title">
          <h2 id="detail-aktif-title">Detail Lokasi Terpilih</h2>
          {lokasiTerpilih ? (
            <article className="detail-box">
              <h3>{lokasiTerpilih.nama}</h3>
              <p>
                <strong>Wilayah:</strong> {lokasiTerpilih.wilayah} |{" "}
                <strong>Kategori:</strong> {lokasiTerpilih.kategori}
              </p>
              <p>
                <strong>Koordinat:</strong> {lokasiTerpilih.latitude},{" "}
                {lokasiTerpilih.longitude}
              </p>
              <p>{lokasiTerpilih.deskripsi}</p>
            </article>
          ) : (
            <p className="empty-state">Belum ada data Lokasi</p>
          )}
        </section>

        <FormTambahLokasi onTambah={handleTambahLokasi} />

        <DaftarLokasi
          items={lokasiList}
          selectedId={selectedId}
          onPilih={setSelectedId}
          onHapus={handleHapusLokasi}
        />
      </main>

      <Footer teks="© 2026 Atlas Bumi — Proyek Fullstack Pemrograman Web" />
    </div>
  );
}
