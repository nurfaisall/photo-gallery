// Home (Jelajah) + Search results

const HomeScreen = ({ photos, cols, cardStyle, onPhotoClick, onNavigate, tagFilter, onClearTag }) => {
  const filtered = tagFilter
    ? photos.filter(p => p.tags.includes(tagFilter))
    : photos;

  return (
    <>
      <header className="hero">
        <h1 className="hero-title">
          {tagFilter ? (
            <>Foto bertanda <em>#{tagFilter}</em></>
          ) : (
            <>Galeri foto, <em>tanpa ribut.</em></>
          )}
        </h1>
        <p className="hero-sub">
          {tagFilter
            ? `Menampilkan ${filtered.length} foto dengan tag #${tagFilter}. Hapus filter untuk kembali ke semua foto.`
            : 'Tempat sederhana untuk memajang foto. Tidak ada like, tidak ada follower, tidak ada iklan. Hanya foto, dipajang dengan layak.'}
        </p>
        <div className="hero-tags">
          {tagFilter ? (
            <Chip variant="clear" onClick={onClearTag}>
              <Icon name="x" size={12} /> #{tagFilter}
            </Chip>
          ) : (
            <>
              {['street', 'film', 'hujan', 'minimal', 'travel', 'monokrom', 'pasar', 'sawah'].map(t => (
                <Chip key={t} onClick={() => onNavigate('/?tag=' + t)}>#{t}</Chip>
              ))}
            </>
          )}
        </div>
      </header>

      <main className="page" style={{ paddingTop: 16 }}>
        <div className="section-head">
          <h2 className="serif">{tagFilter ? 'Hasil' : 'Foto terbaru'}</h2>
          <span className="count">{filtered.length} foto</span>
        </div>
        <Masonry photos={filtered} cols={cols} cardStyle={cardStyle} onPhotoClick={onPhotoClick} />
      </main>
    </>
  );
};

const SearchScreen = ({ photos, query, onPhotoClick, cols, cardStyle }) => {
  const q = (query || '').toLowerCase().trim();
  const results = q ? photos.filter(p =>
    p.title.toLowerCase().includes(q) ||
    p.tags.some(t => t.includes(q)) ||
    p.username.toLowerCase().includes(q) ||
    p.name.toLowerCase().includes(q)
  ) : [];

  return (
    <main className="page">
      <div style={{ marginBottom: 32 }}>
        <div className="mono" style={{ color: 'var(--ink-soft)', marginBottom: 8 }}>HASIL CARI</div>
        <h1 className="serif" style={{ fontSize: 56, lineHeight: 1, margin: 0, letterSpacing: '-0.02em' }}>
          "{query}"
        </h1>
        <p style={{ color: 'var(--ink-soft)', marginTop: 12 }}>
          {q
            ? `${results.length} hasil ditemukan untuk pencarian kamu.`
            : 'Ketik di kolom pencarian di atas untuk mulai mencari.'}
        </p>
      </div>
      {q && results.length > 0 && (
        <Masonry photos={results} cols={cols} cardStyle={cardStyle} onPhotoClick={onPhotoClick} />
      )}
      {q && results.length === 0 && (
        <div className="empty">
          <div className="icon"><Icon name="search" size={24} /></div>
          <h3 className="serif">Tidak ada hasil</h3>
          <p>Coba kata kunci lain, atau jelajahi tag populer di beranda.</p>
        </div>
      )}
    </main>
  );
};

Object.assign(window, { HomeScreen, SearchScreen });
