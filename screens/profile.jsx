// Public profile /u/[username]

const ProfileScreen = ({ username, photos, cols, cardStyle, onPhotoClick, onNavigate }) => {
  const user = window.MOCK.USERS.find(u => u.username === username);
  const [tab, setTab] = React.useState('photos');

  if (!user) {
    return (
      <main className="page">
        <div className="empty">
          <div className="icon"><Icon name="user" size={24} /></div>
          <h3 className="serif">Pengguna tidak ditemukan</h3>
          <p>@{username} belum bergabung di Galeri.</p>
          <button className="btn btn-ghost" onClick={() => onNavigate('/')}>Kembali ke beranda</button>
        </div>
      </main>
    );
  }

  const userPhotos = photos.filter(p => p.username === username);
  const userAlbums = window.MOCK.ALBUMS.filter(a => a.username === username);

  return (
    <>
      <header className="profile-hero">
        <Avatar name={user.name} seed={user.avatarSeed} size={128} className="profile-avatar" />
        <div className="profile-info">
          <h1 className="profile-name">{user.name}</h1>
          <div className="profile-handle">@{user.username}</div>
          <p className="profile-bio">{user.bio}</p>
          <div className="profile-stats">
            <div><b>{userPhotos.length}</b> <span>foto</span></div>
            <div><b>{userAlbums.length}</b> <span>album</span></div>
            <div><b>2.1k</b> <span>dilihat</span></div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost btn-sm"><Icon name="bookmark" size={14} /> Ikuti</button>
          <button className="btn btn-ghost btn-sm"><Icon name="settings" size={14} /></button>
        </div>
      </header>

      <div className="profile-tabs">
        <button className={`profile-tab ${tab === 'photos' ? 'active' : ''}`} onClick={() => setTab('photos')}>
          Foto · {userPhotos.length}
        </button>
        <button className={`profile-tab ${tab === 'albums' ? 'active' : ''}`} onClick={() => setTab('albums')}>
          Album · {userAlbums.length}
        </button>
      </div>

      <main className="page" style={{ paddingTop: 32 }}>
        {tab === 'photos' && (
          userPhotos.length > 0 ? (
            <Masonry photos={userPhotos} cols={cols} cardStyle={cardStyle} onPhotoClick={onPhotoClick} />
          ) : (
            <div className="empty">
              <div className="icon"><Icon name="image" size={24} /></div>
              <h3 className="serif">Belum ada foto</h3>
              <p>{user.name} belum mengunggah foto apapun.</p>
            </div>
          )
        )}
        {tab === 'albums' && (
          userAlbums.length > 0 ? (
            <div className="card-list">
              {userAlbums.map(album => {
                const cover = userPhotos[album.coverIdx % Math.max(1, userPhotos.length)] || userPhotos[0];
                return (
                  <a
                    key={album.id}
                    className="album-card"
                    href={`#/albums/${album.id}`}
                    onClick={(e) => { e.preventDefault(); onNavigate(`/albums/${album.id}`); }}
                  >
                    <div
                      className="album-cover"
                      style={{ '--c1': cover?.color1 || '#888', '--c2': cover?.color2 || '#555' }}
                    />
                    <div className="album-meta">
                      <div className="album-title serif">{album.title}</div>
                      <div className="album-sub">{album.count} foto · {album.description}</div>
                    </div>
                  </a>
                );
              })}
            </div>
          ) : (
            <div className="empty">
              <div className="icon"><Icon name="folder" size={24} /></div>
              <h3 className="serif">Belum ada album</h3>
              <p>{user.name} belum membuat album apapun.</p>
            </div>
          )
        )}
      </main>
    </>
  );
};

window.ProfileScreen = ProfileScreen;
