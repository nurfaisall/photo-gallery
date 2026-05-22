// Album page /albums/[id]  AND /albums index

const AlbumIndexScreen = ({ onNavigate }) => {
  const albums = window.MOCK.ALBUMS;
  const photos = window.MOCK.PHOTOS;
  return (
    <main className="page">
      <div style={{ marginBottom: 40 }}>
        <div className="mono" style={{ color: 'var(--ink-soft)', marginBottom: 8 }}>KOLEKSI</div>
        <h1 className="serif" style={{ fontSize: 56, lineHeight: 1, margin: 0, letterSpacing: '-0.02em', maxWidth: '20ch' }}>
          Album yang sedang <em>diceritakan</em>.
        </h1>
        <p style={{ color: 'var(--ink-soft)', marginTop: 12, maxWidth: '52ch' }}>
          Foto-foto yang berasal dari satu perjalanan, satu hari, atau satu obsesi.
        </p>
      </div>
      <div className="card-list">
        {albums.map(album => {
          const albumPhotos = photos.filter(p => p.albumId === album.id);
          const cover = albumPhotos[0] || photos[album.coverIdx % photos.length];
          const user = window.MOCK.USERS.find(u => u.username === album.username);
          return (
            <a
              key={album.id}
              className="album-card"
              href={`#/albums/${album.id}`}
              onClick={(e) => { e.preventDefault(); onNavigate(`/albums/${album.id}`); }}
            >
              <div className="album-cover" style={{ '--c1': cover.color1, '--c2': cover.color2 }} />
              <div className="album-meta">
                <div className="album-title serif">{album.title}</div>
                <div className="album-sub">{album.count} foto · oleh {user?.name}</div>
              </div>
            </a>
          );
        })}
      </div>
    </main>
  );
};

const AlbumDetailScreen = ({ albumId, photos, cols, cardStyle, onPhotoClick, onNavigate }) => {
  const album = window.MOCK.ALBUMS.find(a => a.id === albumId);
  if (!album) {
    return (
      <main className="page">
        <div className="empty">
          <h3 className="serif">Album tidak ditemukan</h3>
          <button className="btn btn-ghost" onClick={() => onNavigate('/albums')}>Lihat semua album</button>
        </div>
      </main>
    );
  }
  // For demo, show photos with this albumId OR sample first N
  let albumPhotos = photos.filter(p => p.albumId === albumId);
  if (albumPhotos.length === 0) albumPhotos = photos.slice(0, album.count);
  const user = window.MOCK.USERS.find(u => u.username === album.username);

  return (
    <>
      <header className="hero" style={{ paddingBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ink-soft)', fontSize: 13, marginBottom: 12 }}>
          <a href="#/albums" onClick={(e) => { e.preventDefault(); onNavigate('/albums'); }} style={{ color: 'inherit' }}>Album</a>
          <Icon name="right" size={12} />
          <span>{album.title}</span>
        </div>
        <h1 className="hero-title" style={{ marginBottom: 16 }}>{album.title}</h1>
        <p className="hero-sub" style={{ marginBottom: 16 }}>{album.description}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'var(--ink-soft)' }}>
          <Avatar name={user?.name} seed={user?.avatarSeed} size={24} />
          <a href={`#/u/${user?.username}`} onClick={(e) => { e.preventDefault(); onNavigate(`/u/${user?.username}`); }}>
            {user?.name}
          </a>
          <span>·</span>
          <span>{albumPhotos.length} foto</span>
        </div>
      </header>
      <main className="page" style={{ paddingTop: 0 }}>
        <Masonry photos={albumPhotos} cols={cols} cardStyle={cardStyle} onPhotoClick={onPhotoClick} />
      </main>
    </>
  );
};

Object.assign(window, { AlbumIndexScreen, AlbumDetailScreen });
