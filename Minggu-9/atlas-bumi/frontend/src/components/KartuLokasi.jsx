export default function KartuLokasi({ lokasi, isSelected, onPilih, onHapus }) {
    return (
      <article className={`lokasi-card ${isSelected ? "is-selected" : ""}`}>
        <img
          src={lokasi.gambar}
          alt={lokasi.alt}
          className="card-img"
          width="400"
          height="240"
        />
        <div className="card-body">
          <span className="badge">{lokasi.kategori}</span>
          <h3>{lokasi.nama}</h3>
          <p className="card-meta">{lokasi.wilayah}</p>
          <p className="card-coords">
            {lokasi.latitude}, {lokasi.longitude}
          </p>
          <p>{lokasi.deskripsi}</p>
          <div className="card-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onPilih(lokasi.id)}
            >
              Lihat Detail
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => onHapus(lokasi.id)}
            >
              Hapus
            </button>
          </div>
        </div>
      </article>
    );
  }
  