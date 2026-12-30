const KATEGORI_THEME = {
  Pegunungan: { bg: 'linear-gradient(135deg, #1b5e4a, #2f855a)', tag: 'PEGUNUNGAN' },
  Bahari: { bg: 'linear-gradient(135deg, #0f4c81, #0891b2)', tag: 'BAHARI' },
  Sejarah: { bg: 'linear-gradient(135deg, #92400e, #d97706)', tag: 'SEJARAH & BUDAYA' },
  Hutan: { bg: 'linear-gradient(135deg, #14532d, #3f6212)', tag: 'HUTAN & KONSERVASI' },
};

export default function KartuLokasi({
  lokasi,
  isSelected,
  onPilih,
  onEdit,
  onToggleFavorit,
  onHapus,
}) {
  const theme = KATEGORI_THEME[lokasi.kategori] || KATEGORI_THEME.Pegunungan;

  return (
    <article className={`lokasi-card ${isSelected ? 'is-selected' : ''}`}>
      <div className="card-banner" style={{ background: theme.bg }}>
        <span className="card-banner-tag">{theme.tag}</span>
        {lokasi.isFavorit && <span className="card-banner-fav">★ Favorit</span>}
      </div>

      <div className="card-body">
        <span className="badge">{lokasi.kategori}</span>
        <h3>{lokasi.nama}</h3>
        <p className="card-meta">{lokasi.wilayah}</p>
        <p className="card-coords">
          Koordinat: {lokasi.latitude}, {lokasi.longitude}
        </p>
        <p className="card-desc">{lokasi.deskripsi}</p>

        <div className="card-actions">
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => onPilih(lokasi.id)}
          >
            Detail
          </button>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => onToggleFavorit(lokasi)}
          >
            {lokasi.isFavorit ? '★ Favorit' : '☆ Favorit'}
          </button>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => onEdit(lokasi)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn-danger btn-sm"
            onClick={() => onHapus(lokasi.id)}
          >
            Hapus
          </button>
        </div>
      </div>
    </article>
  );
}
