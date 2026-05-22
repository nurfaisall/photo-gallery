// Dashboard + Edit photo + Profile settings

const DashSidebar = ({ active, onNavigate, currentUser }) => (
  <aside className="dash-side">
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
      <Avatar name={currentUser.name} seed={currentUser.avatarSeed} size={40} />
      <div>
        <div style={{ fontWeight: 500, fontSize: 14 }}>{currentUser.name}</div>
        <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>@{currentUser.username}</div>
      </div>
    </div>
    <div className="dash-side-title">Kelola</div>
    <a href="#/dashboard" className={active === 'photos' ? 'active' : ''} onClick={(e) => { e.preventDefault(); onNavigate('/dashboard'); }}>
      <Icon name="image" size={15} /> Foto saya
    </a>
    <a href="#/dashboard/albums" className={active === 'albums' ? 'active' : ''} onClick={(e) => { e.preventDefault(); onNavigate('/dashboard/albums'); }}>
      <Icon name="folder" size={15} /> Album
    </a>
    <a href="#/upload" onClick={(e) => { e.preventDefault(); onNavigate('/upload'); }}>
      <Icon name="upload" size={15} /> Unggah baru
    </a>
    <div className="dash-side-title">Akun</div>
    <a href="#/dashboard/profile" className={active === 'profile' ? 'active' : ''} onClick={(e) => { e.preventDefault(); onNavigate('/dashboard/profile'); }}>
      <Icon name="user" size={15} /> Profil
    </a>
    <a href="#/u/aldi" onClick={(e) => { e.preventDefault(); onNavigate('/u/' + currentUser.username); }}>
      <Icon name="eye" size={15} /> Lihat profil publik
    </a>
    <a href="#/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }} style={{ marginTop: 24 }}>
      <Icon name="logout" size={15} /> Keluar
    </a>
  </aside>
);

const DashboardScreen = ({ currentUser, photos, onPhotoClick, onNavigate, onToast }) => {
  const [filter, setFilter] = React.useState('all');
  const [confirm, setConfirm] = React.useState(null);
  const myPhotos = photos.filter(p => p.username === currentUser.username);
  const myAlbums = window.MOCK.ALBUMS.filter(a => a.username === currentUser.username);

  const filtered = filter === 'all'
    ? myPhotos
    : filter === 'no-album' ? myPhotos.filter(p => !p.albumId) : myPhotos.filter(p => p.albumId === filter);

  return (
    <div className="dash-grid">
      <DashSidebar active="photos" onNavigate={onNavigate} currentUser={currentUser} />
      <section>
        <div className="dash-head">
          <div>
            <h1>Foto saya</h1>
            <div className="sub">{myPhotos.length} foto · {myAlbums.length} album</div>
          </div>
          <button className="btn btn-primary" onClick={() => onNavigate('/upload')}>
            <Icon name="upload" size={14} /> Unggah foto
          </button>
        </div>

        {myPhotos.length === 0 ? (
          <div className="empty">
            <div className="icon"><Icon name="image" size={24} /></div>
            <h3 className="serif">Belum ada foto</h3>
            <p>Mulai dengan mengunggah foto pertamamu.</p>
            <button className="btn btn-primary" onClick={() => onNavigate('/upload')}>Unggah foto pertama</button>
          </div>
        ) : (
          <>
            <div className="dash-filters">
              <Chip active={filter === 'all'} onClick={() => setFilter('all')}>Semua · {myPhotos.length}</Chip>
              <Chip active={filter === 'no-album'} onClick={() => setFilter('no-album')}>Tanpa album</Chip>
              {myAlbums.map(a => (
                <Chip key={a.id} active={filter === a.id} onClick={() => setFilter(a.id)}>
                  <Icon name="folder" size={12} /> {a.title}
                </Chip>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 18 }}>
              {filtered.map(p => (
                <div key={p.id} className="photo-card" data-style="overlay" style={{ cursor: 'default' }}>
                  <div className="photo-img" style={{ aspectRatio: '4/5', '--c1': p.color1, '--c2': p.color2 }}>
                    <div className="grain" />
                    <div className="label">"{p.title}"</div>
                  </div>
                  <div className="overlay">
                    <div className="overlay-title">{p.title}</div>
                    <div className="overlay-user" style={{ opacity: 0.85 }}>
                      {p.albumId ? <><Icon name="folder" size={11} /> {myAlbums.find(a => a.id === p.albumId)?.title}</> : 'Tanpa album'}
                    </div>
                  </div>
                  <div className="overlay-actions">
                    <button onClick={() => onPhotoClick(p)} title="Lihat"><Icon name="eye" size={14} /></button>
                    <button onClick={() => onNavigate('/dashboard/edit/' + p.id)} title="Edit"><Icon name="edit" size={14} /></button>
                    <button onClick={() => setConfirm(p)} title="Hapus"><Icon name="trash" size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {confirm && (
        <div className="lightbox-backdrop" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={() => setConfirm(null)}>
          <div
            style={{ margin: 'auto', background: 'var(--card)', borderRadius: 12, padding: 32, maxWidth: 440, width: '90%', boxShadow: 'var(--shadow-hover)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="serif" style={{ fontSize: 28, margin: '0 0 8px' }}>Hapus foto ini?</h3>
            <p style={{ color: 'var(--ink-soft)', margin: '0 0 24px' }}>
              "{confirm.title}" akan dihapus permanen dari galeri dan storage. Tindakan ini tidak bisa dibatalkan.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn btn-ghost" onClick={() => setConfirm(null)}>Batal</button>
              <button className="btn btn-accent" onClick={() => { onToast('Foto dihapus'); setConfirm(null); }}>
                <Icon name="trash" size={14} /> Hapus permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const EditPhotoScreen = ({ photoId, currentUser, onNavigate, onToast }) => {
  // try to find real photo or create dummy
  const real = window.MOCK.PHOTOS.find(p => p.id === photoId);
  const initial = real || { title: '', description: '', tags: [], albumId: null, color1: '#E8C5A8', color2: '#A66B4B', aspectW: 3, aspectH: 4 };
  const [title, setTitle] = React.useState(initial.title);
  const [description, setDescription] = React.useState(initial.description || '');
  const [tags, setTags] = React.useState(initial.tags || []);
  const [tagInput, setTagInput] = React.useState('');
  const [albumId, setAlbumId] = React.useState(initial.albumId || '');
  const [titleErr, setTitleErr] = React.useState('');

  const myAlbums = window.MOCK.ALBUMS.filter(a => a.username === currentUser.username);

  const addTag = (t) => {
    const slug = t.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    if (slug && !tags.includes(slug) && tags.length < 10) {
      setTags([...tags, slug]);
    }
    setTagInput('');
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) { setTitleErr('Judul wajib diisi.'); return; }
    onToast('Metadata disimpan');
    onNavigate('/dashboard');
  };

  return (
    <div className="dash-grid">
      <DashSidebar active="photos" onNavigate={onNavigate} currentUser={currentUser} />
      <section>
        <div className="dash-head">
          <div>
            <div className="mono" style={{ color: 'var(--ink-soft)', fontSize: 11, marginBottom: 8 }}>EDIT METADATA</div>
            <h1>Lengkapi info foto.</h1>
            <div className="sub">Judul wajib, sisanya opsional tapi membantu orang menemukan karyamu.</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 32 }}>
          <form onSubmit={onSubmit}>
            <div className="field">
              <label>Judul <span style={{ color: 'var(--accent)' }}>*</span></label>
              <input className="input" value={title} onChange={(e) => { setTitle(e.target.value); setTitleErr(''); }} placeholder="Misal: Senja di Pelabuhan Sunda Kelapa" maxLength={100} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="err">{titleErr}</span>
                <span className="hint">{title.length}/100</span>
              </div>
            </div>

            <div className="field">
              <label>Deskripsi</label>
              <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Cerita di balik foto, lokasi, kondisi cahaya…" maxLength={500} />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <span className="hint">{description.length}/500</span>
              </div>
            </div>

            <div className="field">
              <label>Tag</label>
              <div className="tags-input">
                {tags.map(t => (
                  <span key={t} className="tag-pill">
                    #{t}
                    <button type="button" onClick={() => setTags(tags.filter(x => x !== t))}><Icon name="x" size={11} /></button>
                  </span>
                ))}
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
                      e.preventDefault();
                      addTag(tagInput);
                    } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
                      setTags(tags.slice(0, -1));
                    }
                  }}
                  placeholder={tags.length === 0 ? 'street, hujan, jakarta…' : ''}
                />
              </div>
              <span className="hint">Tekan Enter atau koma untuk tambah. Maks 10 tag.</span>
            </div>

            <div className="field">
              <label>Album</label>
              <select className="select" value={albumId} onChange={(e) => setAlbumId(e.target.value)}>
                <option value="">— Tanpa album —</option>
                {myAlbums.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
              <button type="button" className="btn btn-text" onClick={() => onNavigate('/dashboard')}>Batal</button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-ghost">Simpan draf</button>
                <button type="submit" className="btn btn-primary"><Icon name="check" size={14} /> Simpan & terbitkan</button>
              </div>
            </div>
          </form>

          <aside>
            <div style={{ fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 12 }}>Pratinjau</div>
            <div style={{ borderRadius: 6, overflow: 'hidden', border: '1px solid var(--line)' }}>
              <div className="photo-img" style={{ aspectRatio: `${initial.aspectW}/${initial.aspectH}`, '--c1': initial.color1, '--c2': initial.color2, position: 'relative' }}>
                <div className="grain" />
                <div className="label">"{title || 'Tanpa judul'}"</div>
              </div>
              <div style={{ padding: 12, background: 'var(--card)' }}>
                <div className="serif" style={{ fontSize: 18, lineHeight: 1.2 }}>{title || 'Tanpa judul'}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 4 }}>{description || 'Tanpa deskripsi'}</div>
                {tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                    {tags.map(t => <span key={t} className="tag-link">#{t}</span>)}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};

const ProfileSettingsScreen = ({ currentUser, onNavigate, onToast }) => {
  const [name, setName] = React.useState(currentUser.name);
  const [username, setUsername] = React.useState(currentUser.username);
  const [bio, setBio] = React.useState(currentUser.bio);

  return (
    <div className="dash-grid">
      <DashSidebar active="profile" onNavigate={onNavigate} currentUser={currentUser} />
      <section>
        <div className="dash-head">
          <div>
            <h1>Pengaturan profil</h1>
            <div className="sub">Atur nama tampilan, username, dan bio.</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32, padding: 20, border: '1px solid var(--line)', borderRadius: 8, background: 'var(--card)' }}>
          <Avatar name={name} seed={currentUser.avatarSeed} size={72} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 500 }}>Foto profil</div>
            <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>JPG / PNG, maks 2 MB. Akan diresize ke 256×256.</div>
          </div>
          <button className="btn btn-ghost btn-sm"><Icon name="upload" size={13} /> Ganti</button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onToast('Profil disimpan'); }} style={{ maxWidth: 520 }}>
          <div className="field">
            <label>Nama tampilan</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={50} />
          </div>
          <div className="field">
            <label>Username</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 0, border: '1px solid var(--line)', borderRadius: 6, overflow: 'hidden', background: 'var(--card)' }}>
              <span style={{ padding: '11px 12px', color: 'var(--ink-soft)', borderRight: '1px solid var(--line)', fontSize: 14 }}>galeri.id/u/</span>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                style={{ flex: 1, padding: '11px 12px', border: 0, outline: 0, background: 'transparent', fontSize: 14 }}
                maxLength={20}
              />
            </div>
            <span className="hint">3–20 karakter, huruf kecil, angka, dash, atau underscore.</span>
          </div>
          <div className="field">
            <label>Bio</label>
            <textarea className="textarea" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={200} />
            <span className="hint" style={{ alignSelf: 'flex-end' }}>{bio.length}/200</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
            <button type="button" className="btn btn-ghost" onClick={() => onNavigate('/dashboard')}>Batal</button>
            <button type="submit" className="btn btn-primary">Simpan perubahan</button>
          </div>
        </form>
      </section>
    </div>
  );
};

Object.assign(window, { DashboardScreen, EditPhotoScreen, ProfileSettingsScreen });
