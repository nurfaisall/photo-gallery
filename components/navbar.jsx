// Navbar component

const Navbar = ({ route, onNavigate, theme, onToggleTheme, currentUser, query, onQueryChange }) => {
  const [searchOpen, setSearchOpen] = React.useState(false);
  const isActive = (r) => route.path === r || route.path.startsWith(r + '/');
  return (
    <nav className="nav">
      <div className="nav-inner">
        <a href="#/" className="nav-brand" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>
          <span>Galeri</span><span className="dot italic serif">.</span>
        </a>

        <form
          className="nav-search"
          onSubmit={(e) => { e.preventDefault(); if (query) onNavigate('/search?q=' + encodeURIComponent(query)); }}
        >
          <Icon name="search" size={15} />
          <input
            placeholder="Cari foto, tag, atau pengguna…"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />
          <span className="kbd">⌘K</span>
        </form>

        <div className="nav-links" style={{ marginLeft: 'auto' }}>
          <a href="#/" className={`nav-link ${route.path === '/' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>Jelajah</a>
          <a href="#/albums" className={`nav-link ${isActive('/albums') ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); onNavigate('/albums'); }}>Album</a>

          <button className="nav-icon-btn" onClick={onToggleTheme} title={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
          </button>

          {currentUser ? (
            <>
              <a href="#/upload" className="btn btn-primary btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/upload'); }}>
                <Icon name="upload" size={14} /> Upload
              </a>
              <a href="#/dashboard" className="nav-avatar" onClick={(e) => { e.preventDefault(); onNavigate('/dashboard'); }} title="Dashboard">
                <Avatar name={currentUser.name} seed={currentUser.avatarSeed} size={36} />
              </a>
            </>
          ) : (
            <>
              <a href="#/login" className="nav-link" onClick={(e) => { e.preventDefault(); onNavigate('/login'); }}>Masuk</a>
              <a href="#/register" className="btn btn-primary btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/register'); }}>Daftar</a>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

window.Navbar = Navbar;
