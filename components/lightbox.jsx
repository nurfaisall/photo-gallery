// Lightbox modal

const Lightbox = ({ photo, photos, onClose, onNavigate }) => {
  const idx = photos.findIndex(p => p.id === photo.id);
  const [current, setCurrent] = React.useState(photo);

  React.useEffect(() => { setCurrent(photo); }, [photo]);

  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [current.id]);

  const prev = () => {
    const i = photos.findIndex(p => p.id === current.id);
    if (i > 0) setCurrent(photos[i - 1]);
  };
  const next = () => {
    const i = photos.findIndex(p => p.id === current.id);
    if (i < photos.length - 1) setCurrent(photos[i + 1]);
  };

  return (
    <div className="lightbox-backdrop" onClick={(e) => { if (e.target.classList.contains('lightbox-backdrop')) onClose(); }}>
      <div className="lightbox-top">
        <div className="crumb">
          Foto <span className="mono" style={{ marginLeft: 6, color: 'var(--ink-soft)' }}>{idx + 1} / {photos.length}</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost btn-sm"><Icon name="download" size={14} /> Unduh</button>
          <button className="btn btn-ghost btn-sm"><Icon name="bookmark" size={14} /> Simpan</button>
          <button className="nav-icon-btn" onClick={onClose} title="Tutup (Esc)"><Icon name="x" size={18} /></button>
        </div>
      </div>
      <div className="lightbox-body" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-stage">
          <button className="lightbox-nav prev" onClick={prev} disabled={idx === 0} title="Sebelumnya (←)"><Icon name="left" size={20} /></button>
          <div
            className="lightbox-image"
            style={{ '--ar': `${current.aspectW} / ${current.aspectH}`, '--c1': current.color1, '--c2': current.color2 }}
            key={current.id}
          >
            <div className="grain" style={{ position:'absolute', inset:0, opacity:0.1, mixBlendMode:'overlay', backgroundImage:"url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.6'/></svg>\")", zIndex: 1 }} />
            <div className="label">"{current.title}"</div>
          </div>
          <button className="lightbox-nav next" onClick={next} disabled={idx === photos.length - 1} title="Berikutnya (→)"><Icon name="right" size={20} /></button>
        </div>

        <aside className="lightbox-info">
          <h1 className="serif">{current.title}</h1>
          <div className="by">
            <Avatar name={current.name} seed={current.avatarSeed} size={32} />
            <div style={{ flex: 1 }}>
              <a
                style={{ fontWeight: 500 }}
                href={`#/u/${current.username}`}
                onClick={(e) => { e.preventDefault(); onClose(); onNavigate(`/u/${current.username}`); }}
              >
                {current.name}
              </a>
              <div style={{ color: 'var(--ink-soft)', fontSize: 12 }}>@{current.username} · {current.createdAt}</div>
            </div>
            <button className="btn btn-ghost btn-sm">Ikuti</button>
          </div>

          {current.description && <p>{current.description}</p>}

          <dl className="meta-row">
            <dt>Kamera</dt><dd>{current.camera}</dd>
            <dt>Aperture</dt><dd>{current.aperture}</dd>
            <dt>ISO</dt><dd>{current.iso}</dd>
            <dt>Ukuran</dt><dd>{current.fileSize}</dd>
            <dt>Resolusi</dt><dd>{current.width * 4} × {current.height * 4}</dd>
          </dl>

          <div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginBottom: 8 }}>Tag</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {current.tags.map(t => (
                <a
                  key={t}
                  href={`#/?tag=${t}`}
                  className="tag-link"
                  onClick={(e) => { e.preventDefault(); onClose(); onNavigate(`/?tag=${t}`); }}
                >#{t}</a>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid var(--line)', fontSize: 12, color: 'var(--ink-soft)' }}>
            <div style={{ display:'flex', gap: 16 }}>
              <span><Icon name="eye" size={12} /> {120 + (idx * 31) % 800} dilihat</span>
              <span style={{ marginLeft: 'auto' }}><span className="kbd">←</span> <span className="kbd">→</span> <span className="kbd">Esc</span></span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

window.Lightbox = Lightbox;
