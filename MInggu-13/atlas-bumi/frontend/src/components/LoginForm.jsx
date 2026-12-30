import { useState } from 'react';
import { apiFetch, extractErrorMessage, setToken } from '../services/api';

export default function LoginForm({ onLoginSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { nama: nama.trim(), email: email.trim(), password };

      const res = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(extractErrorMessage(data, 'Autentikasi gagal. Coba lagi.'));
        return;
      }

      if (mode === 'login' && data.accessToken) {
        setToken(data.accessToken);
        setPassword('');
        onLoginSuccess(data.accessToken, data.user);
      } else {
        setMode('login');
        setPassword('');
        setNotice('Registrasi berhasil! Silakan masuk dengan akun Anda.');
      }
    } catch {
      setError('Tidak dapat terhubung ke server backend (http://localhost:3000).');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card panel">
        <div className="auth-brand">
          <h1>Atlas Bumi</h1>
          <p>Katalog Lokasi Geografis &amp; Asisten Draf AI (Pekan 13)</p>
        </div>

        <h2>{mode === 'login' ? 'Masuk ke Akun' : 'Registrasi Akun Baru'}</h2>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-nama">Nama Lengkap</label>
              <input
                id="auth-nama"
                type="text"
                placeholder="Nama lengkap Anda"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                minLength={2}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              placeholder={
                mode === 'register' ? 'Minimal 8 karakter' : 'Masukkan password'
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={mode === 'register' ? 8 : undefined}
              required
            />
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}
          {notice && (
            <div className="alert alert-success" role="status">
              {notice}
            </div>
          )}

          <button
            type="submit"
            className="btn-primary btn-full"
            disabled={loading}
          >
            {loading ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar'}
          </button>
        </form>

        <button
          type="button"
          className="btn-link"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError('');
            setNotice('');
          }}
        >
          {mode === 'login'
            ? 'Belum punya akun? Register sekarang'
            : 'Sudah punya akun? Kembali ke Login'}
        </button>
      </div>
    </div>
  );
}
