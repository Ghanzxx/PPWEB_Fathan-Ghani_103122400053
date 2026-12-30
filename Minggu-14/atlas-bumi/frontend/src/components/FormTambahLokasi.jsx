const KATEGORI_OPTIONS = [
  { value: 'Pegunungan', label: 'Pegunungan' },
  { value: 'Bahari', label: 'Bahari' },
  { value: 'Sejarah', label: 'Sejarah & Budaya' },
  { value: 'Hutan', label: 'Hutan & Taman Nasional' },
];

export default function FormTambahLokasi({
  form,
  editingId,
  aiDraftMeta,
  submitting,
  onChange,
  onSubmit,
  onCancel,
}) {
  const isEdit = editingId !== null;
  const isAiDraft = Boolean(aiDraftMeta) && !isEdit;

  return (
    <section
      id="form-lokasi-title"
      className="panel"
      aria-labelledby="heading-form-lokasi"
    >
      <div className="section-head">
        <h2 id="heading-form-lokasi">
          {isEdit
            ? 'Edit Data Lokasi'
            : isAiDraft
              ? 'Tinjau Draf Lokasi dari AI'
              : 'Tambah Lokasi Baru'}
        </h2>
        {isAiDraft && (
          <span className="badge badge-draft">Draf AI (Belum Tersimpan)</span>
        )}
      </div>

      {isAiDraft && (
        <div
          className={`draft-banner ${aiDraftMeta.usedFallback ? 'draft-banner-warn' : ''}`}
          role="status"
        >
          <strong>Prinsip Human-in-the-Loop aktif:</strong> Data di bawah ini
          hanyalah <em>draf sementara</em> dari provider{' '}
          <code>{aiDraftMeta.provider}</code> ({aiDraftMeta.model}). Silakan
          tinjau dan ubah jika perlu, lalu tekan{' '}
          <strong>Konfirmasi &amp; Simpan ke Database</strong> untuk menyimpan.
          {Array.isArray(aiDraftMeta.warnings) &&
            aiDraftMeta.warnings.length > 0 && (
              <ul className="draft-warnings">
                {aiDraftMeta.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            )}
        </div>
      )}

      <form onSubmit={onSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="nama">Nama Lokasi</label>
            <input
              id="nama"
              name="nama"
              type="text"
              value={form.nama}
              onChange={onChange}
              placeholder="Contoh: Kawah Ijen"
              minLength={3}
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
              onChange={onChange}
              placeholder="Contoh: Indonesia, Jawa Timur"
              minLength={3}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="kategori">Kategori</label>
            <select
              id="kategori"
              name="kategori"
              value={form.kategori}
              onChange={onChange}
            >
              {KATEGORI_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="latitude">Latitude (-90 s.d. 90)</label>
            <input
              id="latitude"
              name="latitude"
              type="number"
              step="any"
              min="-90"
              max="90"
              value={form.latitude}
              onChange={onChange}
              placeholder="-8.058"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="longitude">Longitude (-180 s.d. 180)</label>
            <input
              id="longitude"
              name="longitude"
              type="number"
              step="any"
              min="-180"
              max="180"
              value={form.longitude}
              onChange={onChange}
              placeholder="114.242"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="deskripsi">Deskripsi</label>
          <textarea
            id="deskripsi"
            name="deskripsi"
            rows="3"
            value={form.deskripsi}
            onChange={onChange}
            placeholder="Ringkasan kondisi geografis atau daya tarik lokasi"
          />
        </div>

        <div className="form-group">
          <label className="checkbox-label" htmlFor="isFavorit">
            <input
              id="isFavorit"
              type="checkbox"
              name="isFavorit"
              checked={Boolean(form.isFavorit)}
              onChange={onChange}
            />
            Tandai sebagai lokasi favorit
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting
              ? 'Menyimpan...'
              : isEdit
                ? 'Simpan Perubahan'
                : isAiDraft
                  ? 'Konfirmasi & Simpan ke Database'
                  : 'Tambah Lokasi'}
          </button>

          {(isEdit || isAiDraft) && (
            <button
              type="button"
              className="btn-secondary"
              disabled={submitting}
              onClick={onCancel}
            >
              {isAiDraft ? 'Batalkan Draf' : 'Batal Edit'}
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
