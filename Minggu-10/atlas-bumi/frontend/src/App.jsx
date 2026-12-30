import { useEffect, useState } from "react";
import Header from "./components/Header";
import Ringkasan from "./components/Ringkasan";
import FormTambahLokasi from "./components/FormTambahLokasi";
import DaftarLokasi from "./components/DaftarLokasi";
import Footer from "./components/Footer";
import {
  getLokasiList,
  createLokasi,
  updateLokasi,
  deleteLokasi,
} from "./api";
import "./index.css";

export default function App() {
  const [lokasiList, setLokasiList] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError("");
        const data = await getLokasiList();
        setLokasiList(data);
        setSelectedId(data[0]?.id ?? null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleTambahLokasi(lokasiBaru) {
    try {
      setError("");
      const created = await createLokasi(lokasiBaru);
      setLokasiList((prev) => [created, ...prev]);
      setSelectedId(created.id);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleFavorit(lokasi) {
    try {
      setError("");
      const updated = await updateLokasi(lokasi.id, {
        isFavorit: !lokasi.isFavorit,
      });
      setLokasiList((prev) =>
        prev.map((item) => (item.id === lokasi.id ? updated : item)),
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleHapusLokasi(id) {
    try {
      setError("");
      await deleteLokasi(id);
      setLokasiList((prev) => {
        const next = prev.filter((item) => item.id !== id);
        if (selectedId === id) {
          setSelectedId(next[0]?.id ?? null);
        }
        return next;
      });
    } catch (err) {
      setError(err.message);
    }
  }

  const lokasiTerpilih =
    lokasiList.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="app-shell">
      <Header
        judul="Atlas Bumi"
        tagline="Katalog dan pemetaan lokasi geografis (React + NestJS - Minggu 9)"
      />

      <main className="container">
        {error && <p className="empty-state">{error}</p>}
        {loading ? (
          <p className="empty-state">Memuat data Lokasi...</p>
        ) : (
          <>
            <Ringkasan items={lokasiList} />

            <section className="panel" aria-labelledby="detail-aktif-title">
              <h2 id="detail-aktif-title">Detail Lokasi Terpilih</h2>
              {lokasiTerpilih ? (
                <article className="detail-box">
                  <h3>{lokasiTerpilih.nama}</h3>
                  <p>
                    <strong>Wilayah:</strong> {lokasiTerpilih.wilayah} |{" "}
                    <strong>Kategori:</strong> {lokasiTerpilih.kategori} |{" "}
                    <strong>Favorit:</strong>{" "}
                    {lokasiTerpilih.isFavorit ? "Ya" : "Tidak"}
                  </p>
                  <p>
                    <strong>Koordinat:</strong> {lokasiTerpilih.latitude},{" "}
                    {lokasiTerpilih.longitude}
                  </p>
                  <p>{lokasiTerpilih.deskripsi}</p>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleToggleFavorit(lokasiTerpilih)}
                  >
                    {lokasiTerpilih.isFavorit
                      ? "Hapus dari Favorit"
                      : "Tandai Favorit"}
                  </button>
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
          </>
        )}
      </main>

      <Footer teks="© 2026 Atlas Bumi — Proyek Fullstack Pemrograman Web" />
    </div>
  );
}
