export default function Header({ judul, tagline, user, onLogout }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div>
          <h1>{judul}</h1>
          <p className="site-tagline">{tagline}</p>
        </div>

        <div className="header-user">
          <span className="user-pill">
            {user?.nama || user?.email || 'User Terautentikasi'}
          </span>
          <button type="button" className="btn-header-logout" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>

      <nav className="main-nav" aria-label="Navigasi Utama">
        <ul>
          <li>
            <a href="#ringkasan-title">Ringkasan</a>
          </li>
          <li>
            <a href="#ai-draft-title">Asisten AI</a>
          </li>
          <li>
            <a href="#form-lokasi-title">Form Lokasi</a>
          </li>
          <li>
            <a href="#daftar-lokasi-title">Daftar Lokasi</a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
