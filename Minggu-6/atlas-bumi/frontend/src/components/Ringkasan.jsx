export default function Ringkasan({ items }) {
    const total = items.length;
    const jumlahPegunungan = items.filter(
      (item) => item.kategori === "Pegunungan"
    ).length;
  
    return (
      <section id="ringkasan-title" className="panel" aria-label="Ringkasan Data">
        <h2>Ringkasan Data</h2>
        <div className="summary-grid">
          <article className="summary-card">
            <h3>Total Lokasi</h3>
            <p><span className="summary-value">{total}</span> entitas Lokasi</p>
          </article>
          <article className="summary-card">
            <h3>Kategori Pegunungan</h3>
            <p><span className="summary-value">{jumlahPegunungan}</span> lokasi</p>
          </article>
        </div>
      </section>
    );
  }
  