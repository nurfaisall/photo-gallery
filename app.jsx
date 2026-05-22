// PhotoGallery App — hash-based router

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "cols": 4,
  "cardStyle": "overlay"
}/*EDITMODE-END*/;

const DEFAULT_USER = { ...window.MOCK.USERS[0] }; // aldi

function parseRoute(hash) {
  // hash like "#/path?query"
  const raw = (hash || '').replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const query = {};
  if (queryPart) {
    queryPart.split('&').forEach(kv => {
      const [k, v] = kv.split('=');
      query[decodeURIComponent(k)] = decodeURIComponent(v || '');
    });
  }
  return { path: pathPart, query };
}

const App = () => {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const { theme, cols, cardStyle } = t;

  const [route, setRoute] = React.useState(() => parseRoute(window.location.hash));
  const [activePhoto, setActivePhoto] = React.useState(null);
  const [currentUser, setCurrentUser] = React.useState(DEFAULT_USER);
  const [query, setQuery] = React.useState('');
  const [toast, setToast] = React.useState(null);

  React.useEffect(() => {
    const onHash = () => {
      setRoute(parseRoute(window.location.hash));
      // close lightbox on navigation
      setActivePhoto(null);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  React.useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const navigate = (to) => {
    if (to.startsWith('/')) to = '#' + to;
    window.location.hash = to;
  };

  const openPhoto = (photo) => setActivePhoto(photo);
  const closePhoto = () => setActivePhoto(null);
  const onToast = (msg) => setToast({ message: msg, id: Date.now() });

  const photos = window.MOCK.PHOTOS;

  // route dispatching
  const renderRoute = () => {
    const { path, query: q } = route;

    // auth pages (no navbar)
    if (path === '/login') return <LoginScreen onNavigate={navigate} onLogin={() => setCurrentUser(DEFAULT_USER)} onToast={onToast} />;
    if (path === '/register') return <RegisterScreen onNavigate={navigate} onLogin={() => setCurrentUser(DEFAULT_USER)} onToast={onToast} />;

    // with navbar
    return (
      <>
        <Navbar
          route={route}
          onNavigate={navigate}
          theme={theme}
          onToggleTheme={() => setTweak('theme', theme === 'dark' ? 'light' : 'dark')}
          currentUser={currentUser}
          query={query}
          onQueryChange={setQuery}
        />
        {(() => {
          if (path === '/') {
            return (
              <HomeScreen
                photos={photos}
                cols={cols}
                cardStyle={cardStyle}
                onPhotoClick={openPhoto}
                onNavigate={navigate}
                tagFilter={q.tag}
                onClearTag={() => navigate('/')}
              />
            );
          }
          if (path === '/search') {
            return <SearchScreen photos={photos} query={q.q || query} onPhotoClick={openPhoto} cols={cols} cardStyle={cardStyle} />;
          }
          if (path === '/albums') return <AlbumIndexScreen onNavigate={navigate} />;
          if (path.startsWith('/albums/')) {
            const id = path.split('/')[2];
            return <AlbumDetailScreen albumId={id} photos={photos} cols={cols} cardStyle={cardStyle} onPhotoClick={openPhoto} onNavigate={navigate} />;
          }
          if (path.startsWith('/u/')) {
            const username = path.split('/')[2];
            return <ProfileScreen username={username} photos={photos} cols={cols} cardStyle={cardStyle} onPhotoClick={openPhoto} onNavigate={navigate} />;
          }
          if (path.startsWith('/photos/')) {
            const id = path.split('/')[2];
            const p = photos.find(x => x.id === id);
            if (p && !activePhoto) setTimeout(() => setActivePhoto(p), 0);
            // keep home behind lightbox
            return (
              <HomeScreen photos={photos} cols={cols} cardStyle={cardStyle} onPhotoClick={openPhoto} onNavigate={navigate} />
            );
          }
          if (path === '/upload') return <UploadScreen onNavigate={navigate} onToast={onToast} />;
          if (path === '/dashboard') return <DashboardScreen currentUser={currentUser} photos={photos} onPhotoClick={openPhoto} onNavigate={navigate} onToast={onToast} />;
          if (path.startsWith('/dashboard/edit/')) {
            const id = path.split('/')[3];
            return <EditPhotoScreen photoId={id} currentUser={currentUser} onNavigate={navigate} onToast={onToast} />;
          }
          if (path === '/dashboard/profile') return <ProfileSettingsScreen currentUser={currentUser} onNavigate={navigate} onToast={onToast} />;
          if (path === '/dashboard/albums') {
            // re-use AlbumIndexScreen filtered
            return (
              <div className="dash-grid">
                <DashSidebar active="albums" onNavigate={navigate} currentUser={currentUser} />
                <section>
                  <div className="dash-head">
                    <div>
                      <h1>Album saya</h1>
                      <div className="sub">{window.MOCK.ALBUMS.filter(a => a.username === currentUser.username).length} album</div>
                    </div>
                    <button className="btn btn-primary"><Icon name="plus" size={14} /> Album baru</button>
                  </div>
                  <div className="card-list">
                    {window.MOCK.ALBUMS.filter(a => a.username === currentUser.username).map(album => {
                      const cover = photos.find(p => p.albumId === album.id) || photos[0];
                      return (
                        <a key={album.id} className="album-card" href={`#/albums/${album.id}`} onClick={(e) => { e.preventDefault(); navigate('/albums/' + album.id); }}>
                          <div className="album-cover" style={{ '--c1': cover.color1, '--c2': cover.color2 }} />
                          <div className="album-meta">
                            <div className="album-title serif">{album.title}</div>
                            <div className="album-sub">{album.count} foto</div>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                </section>
              </div>
            );
          }
          return (
            <main className="page">
              <div className="empty">
                <h3 className="serif">Halaman tidak ditemukan</h3>
                <p>URL <code>{path}</code> tidak dikenali.</p>
                <button className="btn btn-primary" onClick={() => navigate('/')}>Kembali ke beranda</button>
              </div>
            </main>
          );
        })()}
      </>
    );
  };

  return (
    <div data-screen-label={`${route.path}`}>
      {renderRoute()}
      {activePhoto && (
        <Lightbox
          photo={activePhoto}
          photos={photos}
          onClose={closePhoto}
          onNavigate={navigate}
        />
      )}
      {toast && (
        <Toast key={toast.id} message={toast.message} onClose={() => setToast(null)} />
      )}

      <TweaksPanel title="Tweaks">
        <TweakSection label="Tema">
          <TweakRadio
            label="Mode"
            value={theme}
            onChange={(v) => setTweak('theme', v)}
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
        </TweakSection>
        <TweakSection label="Layout">
          <TweakRadio
            label="Kolom"
            value={cols}
            onChange={(v) => setTweak('cols', v)}
            options={[
              { value: 2, label: '2' },
              { value: 3, label: '3' },
              { value: 4, label: '4' },
              { value: 5, label: '5' },
            ]}
          />
          <TweakRadio
            label="Kartu"
            value={cardStyle}
            onChange={(v) => setTweak('cardStyle', v)}
            options={[
              { value: 'overlay', label: 'Overlay' },
              { value: 'below', label: 'Below' },
            ]}
          />
        </TweakSection>
        <TweakSection label="Navigasi cepat">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {[
              ['/', 'Home'],
              ['/u/aldi', 'Profil'],
              ['/albums', 'Album'],
              ['/upload', 'Upload'],
              ['/dashboard', 'Dashboard'],
              ['/dashboard/edit/p001', 'Edit foto'],
              ['/dashboard/profile', 'Edit profil'],
              ['/login', 'Login'],
              ['/register', 'Register'],
              ['/search?q=hujan', 'Search'],
            ].map(([p, label]) => (
              <button key={p} className="btn btn-ghost btn-sm" onClick={() => navigate(p)}>{label}</button>
            ))}
          </div>
        </TweakSection>
      </TweaksPanel>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
