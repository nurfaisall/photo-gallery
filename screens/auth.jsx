// Login + Register

const AuthArt = () => (
  <div className="auth-art" style={{ '--c1': '#C4502E', '--c2': '#2A2520' }}>
    <div className="grain" style={{ position:'absolute', inset:0, opacity:0.15, mixBlendMode:'overlay', backgroundImage:"url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.6'/></svg>\")" }} />
    <div style={{ position: 'absolute', top: 40, left: 40, color: 'rgba(255,255,255,0.9)', fontFamily: 'Instrument Serif, serif', fontSize: 28, letterSpacing: '-0.01em' }}>
      Galeri<span style={{ fontStyle: 'italic' }}>.</span>
    </div>
    <div className="quote">
      <span style={{ fontStyle: 'normal', opacity: 0.6 }}>“</span>
      Foto adalah cara meminjam waktu dari yang sudah berlalu.
      <span style={{ fontStyle: 'normal', opacity: 0.6 }}>”</span>
      <div className="quote-by">— catatan studio, 2026</div>
    </div>
    {/* abstract overlapping circles */}
    <svg
      viewBox="0 0 400 400"
      style={{ position: 'absolute', top: -80, right: -120, width: 480, height: 480, opacity: 0.3 }}
      aria-hidden
    >
      <defs>
        <radialGradient id="g1" cx="0.3" cy="0.3">
          <stop offset="0" stopColor="#F4E3D7" stopOpacity="0.8" />
          <stop offset="1" stopColor="#F4E3D7" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="180" fill="url(#g1)" />
      <circle cx="280" cy="120" r="80" fill="#F4E3D7" opacity="0.2" />
    </svg>
  </div>
);

const LoginScreen = ({ onNavigate, onLogin, onToast }) => {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [err, setErr] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const submit = (e) => {
    e.preventDefault();
    setErr('');
    if (!email.includes('@')) { setErr('Format email tidak valid.'); return; }
    if (password.length < 8) { setErr('Password minimal 8 karakter.'); return; }
    setLoading(true);
    setTimeout(() => {
      // demo: any login works; show error if email is "wrong@..."
      if (email.startsWith('wrong')) {
        setLoading(false);
        setErr('Email atau password salah.');
        return;
      }
      onLogin();
      onToast('Selamat datang kembali');
      onNavigate('/dashboard');
    }, 600);
  };

  return (
    <div className="auth-page">
      <AuthArt />
      <div style={{ overflowY: 'auto' }}>
        <div className="auth-form-side">
          <h1 className="auth-title">Selamat datang kembali.</h1>
          <p className="auth-sub">Masuk untuk mengunggah dan mengelola galerimu.</p>

          <button className="oauth-btn" onClick={() => { onLogin(); onToast('Selamat datang kembali'); onNavigate('/dashboard'); }}>
            <Icon name="google" size={18} /> Lanjutkan dengan Google
          </button>

          <div className="divider">atau dengan email</div>

          <form onSubmit={submit}>
            <div className="field">
              <label>Email</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="kamu@email.com" autoFocus />
            </div>
            <div className="field">
              <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Password</span>
                <a href="#" style={{ fontSize: 12, color: 'var(--ink-soft)' }} onClick={(e) => e.preventDefault()}>Lupa password?</a>
              </label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 8 karakter" />
            </div>
            {err && <div style={{ padding: '10px 14px', background: 'var(--accent-soft)', color: 'var(--accent)', borderRadius: 6, fontSize: 13, marginBottom: 16 }}>{err}</div>}
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? <><span className="spinner" /> Masuk…</> : <>Masuk <Icon name="arrow" size={14} /></>}
            </button>
          </form>

          <p style={{ marginTop: 32, fontSize: 14, color: 'var(--ink-soft)', textAlign: 'center' }}>
            Belum punya akun?{' '}
            <a href="#/register" onClick={(e) => { e.preventDefault(); onNavigate('/register'); }} style={{ color: 'var(--ink)', fontWeight: 500 }}>
              Daftar gratis
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

const RegisterScreen = ({ onNavigate, onLogin, onToast }) => {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [errs, setErrs] = React.useState({});
  const [loading, setLoading] = React.useState(false);

  const submit = (e) => {
    e.preventDefault();
    const newErrs = {};
    if (!name.trim()) newErrs.name = 'Nama wajib diisi.';
    if (!email.includes('@')) newErrs.email = 'Format email tidak valid.';
    if (password.length < 8) newErrs.password = 'Password minimal 8 karakter.';
    if (email === 'taken@example.com') newErrs.email = 'Email sudah terdaftar.';
    setErrs(newErrs);
    if (Object.keys(newErrs).length > 0) return;
    setLoading(true);
    setTimeout(() => {
      onLogin();
      onToast('Akun berhasil dibuat');
      onNavigate('/dashboard');
    }, 800);
  };

  return (
    <div className="auth-page">
      <AuthArt />
      <div style={{ overflowY: 'auto' }}>
        <div className="auth-form-side">
          <h1 className="auth-title">Bikin galeri baru.</h1>
          <p className="auth-sub">Tiga puluh detik. Tanpa kartu kredit. Tanpa drama.</p>

          <button className="oauth-btn" onClick={() => { onLogin(); onToast('Akun berhasil dibuat'); onNavigate('/dashboard'); }}>
            <Icon name="google" size={18} /> Daftar dengan Google
          </button>

          <div className="divider">atau dengan email</div>

          <form onSubmit={submit}>
            <div className="field">
              <label>Nama lengkap</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama yang akan tampil di profil" />
              {errs.name && <span className="err">{errs.name}</span>}
            </div>
            <div className="field">
              <label>Email</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="kamu@email.com" />
              {errs.email && <span className="err">{errs.email}</span>}
              {!errs.email && email === '' && <span className="hint">Coba ketik <code>taken@example.com</code> untuk lihat error duplikat.</span>}
            </div>
            <div className="field">
              <label>Password</label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 8 karakter" />
              {errs.password && <span className="err">{errs.password}</span>}
            </div>
            <p style={{ fontSize: 12, color: 'var(--ink-soft)', margin: '0 0 16px' }}>
              Dengan mendaftar, kamu setuju dengan <a href="#" style={{ color: 'var(--ink)' }} onClick={(e) => e.preventDefault()}>Syarat Layanan</a> dan <a href="#" style={{ color: 'var(--ink)' }} onClick={(e) => e.preventDefault()}>Kebijakan Privasi</a> kami.
            </p>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? <><span className="spinner" /> Membuat akun…</> : <>Buat akun <Icon name="arrow" size={14} /></>}
            </button>
          </form>

          <p style={{ marginTop: 32, fontSize: 14, color: 'var(--ink-soft)', textAlign: 'center' }}>
            Sudah punya akun?{' '}
            <a href="#/login" onClick={(e) => { e.preventDefault(); onNavigate('/login'); }} style={{ color: 'var(--ink)', fontWeight: 500 }}>
              Masuk
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { LoginScreen, RegisterScreen });
