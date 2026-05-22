// Shared atoms: icons, avatar, photo card, masonry, chip, toast

// ===== ICONS (Lucide-style hand-drawn SVG) =====
const Icon = ({ name, size = 16, stroke = 1.6, ...rest }) => {
  const paths = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-3-3"/></>,
    x: <><path d="M18 6 6 18M6 6l12 12"/></>,
    upload: <><path d="M12 16V4M5 11l7-7 7 7M5 20h14"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    grid: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
    image: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></>,
    folder: <><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></>,
    moon: <><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></>,
    arrow: <><path d="M5 12h14M13 5l7 7-7 7"/></>,
    left: <><path d="m15 18-6-6 6-6"/></>,
    right: <><path d="m9 18 6-6-6-6"/></>,
    download: <><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></>,
    edit: <><path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6"/><path d="m18.5 2.5 3 3L12 15l-4 1 1-4z"/></>,
    trash: <><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></>,
    check: <><path d="M20 6 9 17l-5-5"/></>,
    heart: <><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></>,
    bookmark: <><path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></>,
    eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
    camera: <><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></>,
    sliders: <><path d="M4 21V14M4 10V3M12 21V12M12 8V3M20 21V16M20 12V3M1 14h6M9 8h6M17 16h6"/></>,
    google: 'special',
  };
  const p = paths[name];
  if (!p) return null;
  if (name === 'google') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A10.99 10.99 0 0 0 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.99 10.99 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" {...rest}>
      {p}
    </svg>
  );
};

// ===== AVATAR (gradient placeholder w/ initial) =====
const AVATAR_GRADS = [
  ['#E8C5A8', '#A66B4B'], ['#D4DCE3', '#5A7A8E'], ['#1F2A36', '#3B5468'],
  ['#EFE6DD', '#8B6F47'], ['#C9D6CB', '#5A7560'], ['#F2D7C9', '#A65A4B'],
  ['#3A2D2A', '#8B5E48'], ['#B5C9D4', '#3D5D70'], ['#262528', '#4E4A56'],
  ['#9DB3A8', '#3F5A50'],
];
const Avatar = ({ name, seed = 0, size = 36, className = '' }) => {
  const [c1, c2] = AVATAR_GRADS[seed % AVATAR_GRADS.length];
  const initial = (name || '?').trim()[0]?.toUpperCase() || '?';
  return (
    <span
      className={`avatar ${className}`}
      style={{
        width: size, height: size,
        background: `linear-gradient(135deg, ${c1}, ${c2})`,
        fontSize: size * 0.42,
      }}
    >
      {initial}
    </span>
  );
};

// ===== PHOTO CARD =====
const PhotoCard = ({ photo, onClick, style = 'overlay' }) => {
  const aspectRatio = `${photo.aspectW} / ${photo.aspectH}`;
  const card = (
    <a
      href={`#/photos/${photo.id}`}
      className="photo-card"
      data-style={style}
      onClick={(e) => { e.preventDefault(); onClick && onClick(photo); }}
    >
      <div className="photo-img" style={{ aspectRatio, '--c1': photo.color1, '--c2': photo.color2 }}>
        <div className="grain" />
        <div className="label">"{photo.title}"</div>
      </div>
      {style === 'overlay' && (
        <>
          <div className="overlay">
            <div className="overlay-title">{photo.title}</div>
            <div className="overlay-user">
              <Avatar name={photo.name} seed={photo.avatarSeed} size={20} />
              <span>{photo.name}</span>
            </div>
          </div>
          <div className="overlay-actions">
            <button onClick={(e) => e.stopPropagation()} title="Simpan"><Icon name="bookmark" size={14} /></button>
            <button onClick={(e) => e.stopPropagation()} title="Unduh"><Icon name="download" size={14} /></button>
          </div>
        </>
      )}
    </a>
  );
  if (style === 'below') {
    return (
      <div className="photo-card-wrap" data-style="below">
        {card}
        <div className="photo-meta">
          <Avatar name={photo.name} seed={photo.avatarSeed} size={20} />
          <div className="photo-meta-title">{photo.title}</div>
        </div>
      </div>
    );
  }
  return card;
};

// ===== MASONRY (column-based) =====
const Masonry = ({ photos, cols = 4, onPhotoClick, cardStyle = 'overlay' }) => {
  // distribute into columns
  const columns = React.useMemo(() => {
    const c = Array.from({ length: cols }, () => []);
    photos.forEach((p, i) => c[i % cols].push(p));
    return c;
  }, [photos, cols]);

  return (
    <div className="masonry" style={{ '--cols': cols }}>
      {columns.map((col, ci) => (
        <div key={ci} className="masonry-col">
          {col.map((p) => (
            <PhotoCard key={p.id} photo={p} onClick={onPhotoClick} style={cardStyle} />
          ))}
        </div>
      ))}
    </div>
  );
};

// ===== CHIP =====
const Chip = ({ active, onClick, children, variant }) => (
  <button
    className={`chip ${active ? 'active' : ''} ${variant ? 'chip-' + variant : ''}`}
    onClick={onClick}
    type="button"
  >
    {children}
  </button>
);

// ===== TOAST =====
const Toast = ({ message, onClose }) => {
  React.useEffect(() => {
    const t = setTimeout(() => onClose(), 2400);
    return () => clearTimeout(t);
  }, []);
  return <div className="toast"><span className="dot" /> {message}</div>;
};

Object.assign(window, { Icon, Avatar, PhotoCard, Masonry, Chip, Toast });
