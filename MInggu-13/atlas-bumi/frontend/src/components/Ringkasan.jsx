export default function Ringkasan({ stats }) {
  return (
    <section
      id="ringkasan-title"
      className="panel"
      aria-label="Ringkasan Data"
    >
      <h2>Ringkasan Data</h2>
      <div className="summary-grid">
        <article className="summary-card">
          <h3>Total Lokasi</h3>
          <p>
            <span className="summary-value">{stats.total ?? 0}</span> entitas
            lokasi tersimpan
          </p>
        </article>
        <article className="summary-card summary-card-accent">
          <h3>Lokasi Favorit</h3>
          <p>
            <span className="summary-value">{stats.favorit ?? 0}</span> lokasi
            ditandai favorit
          </p>
        </article>
        <article className="summary-card">
          <h3>Kategori Pegunungan</h3>
          <p>
            <span className="summary-value">{stats.pegunungan ?? 0}</span>{' '}
            lokasi pegunungan
          </p>
        </article>
      </div>
    </section>
  );
}
