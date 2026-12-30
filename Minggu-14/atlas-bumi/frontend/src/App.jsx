import { useEffect, useState } from 'react';
import Header from './components/Header';
import Ringkasan from './components/Ringkasan';
import AiDraftAssistant from './components/AiDraftAssistant';
import FormTambahLokasi from './components/FormTambahLokasi';
import DaftarLokasi from './components/DaftarLokasi';
import LoginForm from './components/LoginForm';
import Footer from './components/Footer';
import {
  apiFetch,
  clearToken,
  extractErrorMessage,
  getToken,
  setToken,
} from './services/api';

const EMPTY_FORM = {
  nama: '',
  wilayah: '',
  kategori: 'Pegunungan',
  latitude: '',
  longitude: '',
  deskripsi: '',
  isFavorit: false,
};

export default function App() {
  const [token, setTokenState] = useState(() => getToken());
  const [user, setUser] = useState(null);

  const [lokasiList, setLokasiList] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [stats, setStats] = useState({ total: 0, favorit: 0, pegunungan: 0 });
  const [filterKategori, setFilterKategori] = useState('');
  const [filterFavorit, setFilterFavorit] = useState('');

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [aiDraftMeta, setAiDraftMeta] = useState(null);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadAll(kategori = filterKategori, favorit = filterFavorit) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (kategori) params.set('kategori', kategori);
      if (favorit) params.set('favorit', favorit);
      const qs = params.toString() ? `?${params.toString()}` : '';

      const [resList, resStats] = await Promise.all([
        apiFetch(`/lokasi${qs}`),
        apiFetch('/lokasi/stats'),
      ]);

      if (resList.status === 401 || resStats.status === 401) return;

      if (!resList.ok) {
        const errData = await resList.json().catch(() => ({}));
        throw new Error(
          extractErrorMessage(errData, 'Gagal memuat data lokasi.'),
        );
      }

      const dataList = await resList.json();
      const rows = Array.isArray(dataList) ? dataList : [];
      setLokasiList(rows);
      setSelectedId((prev) =>
        rows.some((item) => item.id === prev) ? prev : rows[0]?.id ?? null,
      );

      if (resStats.ok) {
        const dataStats = await resStats.json();
        setStats(dataStats);
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat memuat data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const onUnauthorized = () => {
      setTokenState(null);
      setUser(null);
      setLokasiList([]);
      setSelectedId(null);
      setAiDraftMeta(null);
      setEditingId(null);
      setForm(EMPTY_FORM);
    };
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, []);

  useEffect(() => {
    if (token) {
      loadAll(filterKategori, filterFavorit);
    }
  }, [token, filterKategori, filterFavorit]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function handleAiDraftReady(result) {
    const { draft, meta } = result;
    setEditingId(null);
    setAiDraftMeta(meta);
    setForm({
      nama: draft.nama ?? '',
      wilayah: draft.wilayah ?? '',
      kategori: draft.kategori ?? 'Pegunungan',
      latitude: draft.latitude ?? '',
      longitude: draft.longitude ?? '',
      deskripsi: draft.deskripsi ?? '',
      isFavorit: Boolean(draft.isFavorit),
    });
    setError('');
    setNotice(
      'Draf AI berhasil dimuat ke form. Data belum disimpan ke database sebelum Anda mengonfirmasi.',
    );

    const formSection = document.getElementById('form-lokasi-title');
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function startEdit(item) {
    setAiDraftMeta(null);
    setEditingId(item.id);
    setForm({
      nama: item.nama ?? '',
      wilayah: item.wilayah ?? '',
      kategori: item.kategori ?? 'Pegunungan',
      latitude: item.latitude ?? '',
      longitude: item.longitude ?? '',
      deskripsi: item.deskripsi ?? '',
      isFavorit: Boolean(item.isFavorit),
    });
    setNotice('');
    setError('');

    const formSection = document.getElementById('form-lokasi-title');
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function cancelFormMode() {
    setEditingId(null);
    setAiDraftMeta(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    const payload = {
      nama: form.nama.trim(),
      wilayah: form.wilayah.trim(),
      kategori: form.kategori.trim(),
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      deskripsi: form.deskripsi.trim(),
      isFavorit: Boolean(form.isFavorit),
    };

    const isEdit = editingId !== null;
    const wasAiDraft = Boolean(aiDraftMeta) && !isEdit;
    const url = isEdit ? `/lokasi/${editingId}` : '/lokasi';
    const method = isEdit ? 'PATCH' : 'POST';

    try {
      const res = await apiFetch(url, {
        method,
        body: JSON.stringify(payload),
      });
      if (res.status === 401) return;

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(extractErrorMessage(data, 'Gagal menyimpan lokasi.'));
        return;
      }

      setNotice(
        isEdit
          ? 'Lokasi berhasil diperbarui.'
          : wasAiDraft
            ? 'Draf AI telah dikonfirmasi dan berhasil disimpan ke database.'
            : 'Lokasi berhasil ditambahkan ke database.',
      );
      cancelFormMode();
      await loadAll();
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleFavorit(item) {
    setError('');
    try {
      const res = await apiFetch(`/lokasi/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isFavorit: !item.isFavorit }),
      });
      if (res.status === 401) return;
      if (res.ok) {
        await loadAll();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(extractErrorMessage(data, 'Gagal mengubah status favorit.'));
      }
    } catch {
      setError('Gagal mengubah status favorit.');
    }
  }

  async function handleDelete(id) {
    setError('');
    setNotice('');
    try {
      const res = await apiFetch(`/lokasi/${id}`, { method: 'DELETE' });
      if (res.status === 401) return;
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(extractErrorMessage(data, 'Gagal menghapus lokasi.'));
        return;
      }
      if (editingId === id) cancelFormMode();
      setNotice('Lokasi berhasil dihapus.');
      await loadAll();
    } catch {
      setError('Tidak dapat terhubung ke server.');
    }
  }

  function handleLogout() {
    clearToken();
    setTokenState(null);
    setUser(null);
    setLokasiList([]);
    setSelectedId(null);
    cancelFormMode();
  }

  if (!token) {
    return (
      <LoginForm
        onLoginSuccess={(newToken, userData) => {
          setToken(newToken);
          setTokenState(newToken);
          setUser(userData ?? null);
        }}
      />
    );
  }

  const lokasiTerpilih =
    lokasiList.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="app-shell">
      <Header
        judul="Atlas Bumi"
        tagline="Katalog lokasi geografis fullstack dengan asisten draf AI berbasis API (Pekan 13)"
        user={user}
        onLogout={handleLogout}
      />

      <main className="container">
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="alert alert-success" role="status">
            {notice}
          </div>
        )}

        <Ringkasan stats={stats} />

        <AiDraftAssistant onDraftReady={handleAiDraftReady} />

        <FormTambahLokasi
          form={form}
          editingId={editingId}
          aiDraftMeta={aiDraftMeta}
          submitting={submitting}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onCancel={cancelFormMode}
        />

        <section className="panel" aria-labelledby="detail-aktif-title">
          <h2 id="detail-aktif-title">Detail Lokasi Terpilih</h2>
          {lokasiTerpilih ? (
            <article className="detail-box">
              <div className="detail-head">
                <h3>{lokasiTerpilih.nama}</h3>
                {lokasiTerpilih.isFavorit && (
                  <span className="badge">★ Favorit</span>
                )}
              </div>
              <p>
                <strong>Wilayah:</strong> {lokasiTerpilih.wilayah} |{' '}
                <strong>Kategori:</strong> {lokasiTerpilih.kategori}
              </p>
              <p>
                <strong>Koordinat:</strong> {lokasiTerpilih.latitude},{' '}
                {lokasiTerpilih.longitude}
              </p>
              <p>{lokasiTerpilih.deskripsi}</p>
            </article>
          ) : (
            <p className="empty-state">
              Pilih salah satu kartu lokasi untuk melihat detail lengkap.
            </p>
          )}
        </section>

        <DaftarLokasi
          items={lokasiList}
          selectedId={selectedId}
          loading={loading}
          filterKategori={filterKategori}
          filterFavorit={filterFavorit}
          onFilterKategori={setFilterKategori}
          onFilterFavorit={setFilterFavorit}
          onPilih={setSelectedId}
          onEdit={startEdit}
          onToggleFavorit={handleToggleFavorit}
          onHapus={handleDelete}
        />
      </main>

      <Footer teks="© 2026 Atlas Bumi — Proyek Fullstack Pemrograman Web (Pekan 2–13)" />
    </div>
  );
}
