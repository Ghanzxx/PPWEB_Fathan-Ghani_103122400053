import { useEffect, useState } from 'react';
import LoginForm from './components/LoginForm';
import { apiFetch, clearToken, getToken, setToken } from './services/api';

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
  const [stats, setStats] = useState({ total: 0, favorit: 0, pegunungan: 0 });
  const [filterKategori, setFilterKategori] = useState('');
  const [filterFavorit, setFilterFavorit] = useState('');

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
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
        throw new Error(errData.message || 'Gagal memuat data lokasi.');
      }

      const dataList = await resList.json();
      setLokasiList(Array.isArray(dataList) ? dataList : []);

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

  function startEdit(item) {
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
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');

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
        const msg = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message || 'Gagal menyimpan lokasi.';
        setError(msg);
        return;
      }

      setNotice(isEdit ? 'Lokasi berhasil diperbarui.' : 'Lokasi berhasil ditambahkan.');
      cancelEdit();
      await loadAll();
    } catch {
      setError('Tidak dapat terhubung ke server.');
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
      if (res.ok) await loadAll();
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
        setError('Gagal menghapus lokasi.');
        return;
      }
      if (editingId === id) cancelEdit();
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
    cancelEdit();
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

  return (
    <div style={{ maxWidth: 920, margin: '32px auto', padding: 20, fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0 }}>Atlas Bumi</h1>
          <small style={{ color: '#555' }}>
            Login sebagai: {user?.email || 'User terautentikasi'}
          </small>
        </div>
        <button type="button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {/* Statistik */}
      <section style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
        <div>Total: <strong>{stats.total}</strong></div>
        <div>Favorit: <strong>{stats.favorit}</strong></div>
        <div>Pegunungan: <strong>{stats.pegunungan}</strong></div>
      </section>

      {/* Form Create / Edit */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 10,
          padding: 16,
          border: '1px solid #ddd',
          borderRadius: 8,
          marginBottom: 20,
        }}
      >
        <input
          name="nama"
          placeholder="Nama lokasi"
          value={form.nama}
          onChange={handleChange}
          required
        />
        <input
          name="wilayah"
          placeholder="Wilayah"
          value={form.wilayah}
          onChange={handleChange}
          required
        />
        <select name="kategori" value={form.kategori} onChange={handleChange}>
          <option value="Pegunungan">Pegunungan</option>
          <option value="Pantai">Pantai</option>
          <option value="Danau">Danau</option>
          <option value="Hutan">Hutan</option>
          <option value="Lainnya">Lainnya</option>
        </select>
        <input
          name="latitude"
          type="number"
          step="any"
          placeholder="Latitude"
          value={form.latitude}
          onChange={handleChange}
          required
        />
        <input
          name="longitude"
          type="number"
          step="any"
          placeholder="Longitude"
          value={form.longitude}
          onChange={handleChange}
          required
        />
        <input
          name="deskripsi"
          placeholder="Deskripsi (opsional)"
          value={form.deskripsi}
          onChange={handleChange}
        />
        <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <input
            type="checkbox"
            name="isFavorit"
            checked={form.isFavorit}
            onChange={handleChange}
          />
          Favorit
        </label>

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit">
            {editingId !== null ? 'Simpan Perubahan' : 'Tambah Lokasi'}
          </button>
          {editingId !== null && (
            <button type="button" onClick={cancelEdit}>
              Batal
            </button>
          )}
        </div>
      </form>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {notice && <p style={{ color: 'seagreen' }}>{notice}</p>}

      {/* Filter */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        <select value={filterKategori} onChange={(e) => setFilterKategori(e.target.value)}>
          <option value="">Semua Kategori</option>
          <option value="Pegunungan">Pegunungan</option>
          <option value="Pantai">Pantai</option>
          <option value="Danau">Danau</option>
          <option value="Hutan">Hutan</option>
          <option value="Lainnya">Lainnya</option>
        </select>

        <select value={filterFavorit} onChange={(e) => setFilterFavorit(e.target.value)}>
          <option value="">Semua Status</option>
          <option value="true">Favorit saja</option>
          <option value="false">Non-favorit</option>
        </select>
      </div>

      {/* Daftar Lokasi */}
      {loading ? (
        <p>Memuat data...</p>
      ) : lokasiList.length === 0 ? (
        <p>Belum ada data lokasi.</p>
      ) : (
        <table width="100%" cellPadding="8" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #ccc', textAlign: 'left' }}>
              <th>Nama</th>
              <th>Wilayah</th>
              <th>Kategori</th>
              <th>Koordinat</th>
              <th>Favorit</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {lokasiList.map((item) => (
              <tr key={item.id} style={{ borderBottom: '1px solid #eee' }}>
                <td>
                  <strong>{item.nama}</strong>
                  {item.deskripsi && (
                    <div style={{ fontSize: 12, color: '#666' }}>{item.deskripsi}</div>
                  )}
                </td>
                <td>{item.wilayah}</td>
                <td>{item.kategori}</td>
                <td>
                  {item.latitude}, {item.longitude}
                </td>
                <td>
                  <button type="button" onClick={() => handleToggleFavorit(item)}>
                    {item.isFavorit ? '★ Ya' : '☆ Tidak'}
                  </button>
                </td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button type="button" onClick={() => startEdit(item)}>
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(item.id)}>
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
