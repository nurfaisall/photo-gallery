// Upload screen

const UploadScreen = ({ onNavigate, onToast }) => {
  const [files, setFiles] = React.useState([]); // {id, name, size, c1, c2, progress, status}
  const [dragging, setDragging] = React.useState(false);
  const fileInput = React.useRef();

  const pickRandomGradient = () => {
    const g = [
      ['#E8C5A8', '#A66B4B'], ['#D4DCE3', '#5A7A8E'], ['#F0E4CF', '#C09B6E'],
      ['#1F2A36', '#3B5468'], ['#C9D6CB', '#5A7560'], ['#F4E3D7', '#D08770'],
      ['#E2D4C0', '#8C7355'], ['#B8C5D6', '#4A6480'],
    ];
    return g[Math.floor(Math.random() * g.length)];
  };

  const addFiles = (newFiles) => {
    const items = newFiles.slice(0, 10).map((f, i) => {
      const [c1, c2] = pickRandomGradient();
      return {
        id: 'u' + Date.now() + '-' + i,
        name: f.name || `IMG_${1000 + Math.floor(Math.random() * 9000)}.jpg`,
        size: f.size || (1.2 + Math.random() * 6) * 1024 * 1024,
        c1, c2,
        progress: 0,
        status: 'compressing',
      };
    });
    setFiles(prev => [...prev, ...items]);

    // simulate upload per item
    items.forEach((item, i) => {
      setTimeout(() => simulateUpload(item.id), 200 + i * 250);
    });
  };

  const simulateUpload = (id) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, status: 'uploading' } : f));
    const iv = setInterval(() => {
      setFiles(prev => prev.map(f => {
        if (f.id !== id) return f;
        const next = f.progress + 8 + Math.random() * 14;
        if (next >= 100) {
          clearInterval(iv);
          return { ...f, progress: 100, status: 'done' };
        }
        return { ...f, progress: next };
      }));
    }, 180);
  };

  // mock drop handlers
  const handleFakePick = () => {
    const fake = Array.from({ length: 3 }, (_, i) => ({ name: `IMG_${1200 + i}.jpg`, size: (1.5 + Math.random() * 5) * 1024 * 1024 }));
    addFiles(fake);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files || []);
    if (dropped.length === 0) {
      handleFakePick();
    } else {
      addFiles(dropped);
    }
  };

  const allDone = files.length > 0 && files.every(f => f.status === 'done');

  const formatSize = (b) => b > 1024 * 1024 ? (b / 1024 / 1024).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB';

  return (
    <main className="page page-narrow" style={{ paddingTop: 56 }}>
      <div style={{ marginBottom: 32 }}>
        <div className="mono" style={{ color: 'var(--ink-soft)', marginBottom: 8 }}>STEP 1 DARI 2 · UNGGAH</div>
        <h1 className="serif" style={{ fontSize: 44, lineHeight: 1, margin: 0, letterSpacing: '-0.02em' }}>
          Unggah foto baru.
        </h1>
        <p style={{ color: 'var(--ink-soft)', marginTop: 12 }}>
          Pilih hingga 10 foto sekaligus. Kami akan kompres otomatis untuk hasil terbaik di web.
          Maksimum 10 MB per file. Format yang didukung: JPG, PNG, WebP.
        </p>
      </div>

      <div
        className={`dropzone ${dragging ? 'dragging' : ''}`}
        onClick={() => handleFakePick()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <div className="dropzone-icon"><Icon name="upload" size={28} /></div>
        <h3>Tarik foto ke sini</h3>
        <p>atau klik untuk memilih dari komputer · max 10 file</p>
      </div>

      {files.length > 0 && (
        <div className="upload-queue">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
            <div style={{ fontWeight: 500, fontSize: 14 }}>Antrian — {files.length} file</div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
              {files.filter(f => f.status === 'done').length} dari {files.length} selesai
            </div>
          </div>
          {files.map(f => (
            <div key={f.id} className="upload-item">
              <div className="upload-thumb" style={{ '--c1': f.c1, '--c2': f.c2 }} />
              <div className="upload-meta">
                <div className="upload-name">{f.name}</div>
                <div className="upload-sub">{formatSize(f.size)}</div>
                <div className={`upload-bar ${f.status}`}>
                  <div style={{ width: f.progress + '%' }} />
                </div>
              </div>
              <div className={`upload-status ${f.status}`}>
                {f.status === 'compressing' && <><span className="spinner" /> Kompres…</>}
                {f.status === 'uploading' && <>{Math.round(f.progress)}%</>}
                {f.status === 'done' && <><Icon name="check" size={14} /> Selesai</>}
                {f.status === 'err' && <><Icon name="x" size={14} /> Gagal</>}
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32, gap: 12 }}>
        <button className="btn btn-ghost" onClick={() => onNavigate('/dashboard')}>Batal</button>
        <div style={{ display: 'flex', gap: 8 }}>
          {allDone && files.length === 1 && (
            <button className="btn btn-primary" onClick={() => { onNavigate('/dashboard/edit/' + files[0].id); }}>
              Lengkapi metadata <Icon name="arrow" size={14} />
            </button>
          )}
          {allDone && files.length > 1 && (
            <button className="btn btn-primary" onClick={() => { onToast(`${files.length} foto berhasil diunggah`); onNavigate('/dashboard'); }}>
              Selesai <Icon name="check" size={14} />
            </button>
          )}
          {!allDone && files.length > 0 && (
            <button className="btn btn-primary" disabled><span className="spinner" /> Mengunggah…</button>
          )}
        </div>
      </div>
    </main>
  );
};

window.UploadScreen = UploadScreen;
