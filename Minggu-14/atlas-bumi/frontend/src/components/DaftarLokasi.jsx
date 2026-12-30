import KartuLokasi from './KartuLokasi';

export default function DaftarLokasi({
  items,
  selectedId,
  loading,
  filterKategori,
  filterFavorit,
  onFilterKategori,
  onFilterFavorit,
  onPilih,
  onEdit,
  onToggleFavorit,
  onHapus,
}) {
  return (
    <section
      id="daftar-lokasi-title"
      className="panel"
      aria-labelledby="heading-daftar-lokasi"
    >
      <div className="section-head">
        <h2 id="heading-daftar-lokasi">Daftar Lokasi</h2>

        <div className="filter-bar">
          <select
            aria-label="Filter kategori"
            value={filterKategori}
            onChange={(e) => onFilterKategori(e.target.value)}
          >
            <option value="">Semua Kategori</option>
            <option value="Pegunungan">Pegunungan</option>
            <option value="Bahari">Bahari</option>
            <option value="Sejarah">Sejarah &amp; Budaya</option>
            <option value="Hutan">Hutan &amp; Taman Nasional</option>
          </select>

          <select
            aria-label="Filter status favorit"
            value={filterFavorit}
            onChange={(e) => onFilterFavorit(e.target.value)}
          >
            <option value="">Semua Status</option>
            <option value="true">Favorit saja</option>
            <option value="false">Non-favorit</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="empty-state">Memuat data lokasi dari server...</p>
      ) : items.length === 0 ? (
        <p className="empty-state">
          Belum ada data lokasi yang sesuai filter. Gunakan Asisten AI atau form
          di atas untuk menambahkan lokasi.
        </p>
      ) : (
        <div className="card-grid">
          {items.map((lokasi) => (
            <KartuLokasi
              key={lokasi.id}
              lokasi={lokasi}
              isSelected={lokasi.id === selectedId}
              onPilih={onPilih}
              onEdit={onEdit}
              onToggleFavorit={onToggleFavorit}
              onHapus={onHapus}
            />
          ))}
        </div>
      )}
    </section>
  );
}
