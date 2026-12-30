import { useState } from "react";

const EMPTY_FORM = {
  nama: "",
  wilayah: "",
  kategori: "Pegunungan",
  latitude: "",
  longitude: "",
  gambar: "https://via.placeholder.com/400x240?text=Lokasi+Baru",
  deskripsi: "",
};

export default function FormTambahLokasi({ onTambah }) {
  const [form, setForm] = useState(EMPTY_FORM);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.nama.trim() || !form.wilayah.trim()) return;

    onTambah({
      nama: form.nama.trim(),
      wilayah: form.wilayah.trim(),
      kategori: form.kategori,
      latitude: Number(form.latitude) || 0,
      longitude: Number(form.longitude) || 0,
      gambar: form.gambar.trim() || EMPTY_FORM.gambar,
      deskripsi:
        form.deskripsi.trim() || "Deskripsi lokasi belum ditambahkan.",
    });

    setForm(EMPTY_FORM);
  }

  return (
    <section
      id="form-lokasi-title"
      className="panel"
      aria-labelledby="heading-form-lokasi"
    >
      <h2 id="heading-form-lokasi">Tambah Lokasi Baru</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="nama">Nama Lokasi</label>
          <input
            id="nama"
            name="nama"
            type="text"
            value={form.nama}
            onChange={handleChange}
            placeholder="Contoh: Kawah Ijen"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="wilayah">Negara / Provinsi</label>
          <input
            id="wilayah"
            name="wilayah"
            type="text"
            value={form.wilayah}
            onChange={handleChange}
            placeholder="Contoh: Indonesia, Jawa Timur"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="kategori">Kategori</label>
          <select
            id="kategori"
            name="kategori"
            value={form.kategori}
            onChange={handleChange}
          >
            <option value="Pegunungan">Pegunungan</option>
            <option value="Bahari">Bahari</option>
            <option value="Sejarah">Sejarah &amp; Budaya</option>
            <option value="Hutan">Hutan &amp; Taman Nasional</option>
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="latitude">Latitude</label>
            <input
              id="latitude"
              name="latitude"
              type="number"
              step="any"
              value={form.latitude}
              onChange={handleChange}
              placeholder="-8.058"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="longitude">Longitude</label>
            <input
              id="longitude"
              name="longitude"
              type="number"
              step="any"
              value={form.longitude}
              onChange={handleChange}
              placeholder="114.242"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="gambar">URL Gambar</label>
          <input
            id="gambar"
            name="gambar"
            type="url"
            value={form.gambar}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="deskripsi">Deskripsi</label>
          <textarea
            id="deskripsi"
            name="deskripsi"
            rows="3"
            value={form.deskripsi}
            onChange={handleChange}
            placeholder="Ringkasan kondisi geografis atau daya tarik lokasi"
          />
        </div>

        <button type="submit" className="btn-primary">
          Tambah
        </button>
      </form>
    </section>
  );
}
