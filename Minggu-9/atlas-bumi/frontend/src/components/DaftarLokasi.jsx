import KartuLokasi from "./KartuLokasi";

export default function DaftarLokasi({
  items,
  selectedId,
  onPilih,
  onHapus,
}) {
  return (
    <section
      id="daftar-lokasi-title"
      className="panel"
      aria-labelledby="heading-daftar-lokasi"
    >
      <h2 id="heading-daftar-lokasi">Daftar Lokasi</h2>

      {items.length === 0 ? (
        <p className="empty-state">Belum ada data Lokasi</p>
      ) : (
        <div className="card-grid">
          {items.map((lokasi) => (
            <KartuLokasi
              key={lokasi.id}
              lokasi={lokasi}
              isSelected={lokasi.id === selectedId}
              onPilih={onPilih}
              onHapus={onHapus}
            />
          ))}
        </div>
      )}
    </section>
  );
}
