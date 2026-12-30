export default function Header({ judul, tagline }) {
    return (
      <header className="site-header">
        <h1>{judul}</h1>
        <p className="site-tagline">{tagline}</p>
        <nav className="main-nav" aria-label="Navigasi Utama">
          <ul>
            <li><a href="#ringkasan-title">Ringkasan</a></li>
            <li><a href="#form-lokasi-title">Tambah Lokasi</a></li>
            <li><a href="#daftar-lokasi-title">Daftar Lokasi</a></li>
          </ul>
        </nav>
      </header>
    );
  }
  