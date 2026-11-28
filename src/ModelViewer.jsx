import React, { useEffect, useState } from 'react';

// Data saver: a click shows only a still picture. The 3D player and its files
// download only after the learner taps the 3D button.
const infoCache = new Map();

function loadInfo(id) {
  if (!infoCache.has(id)) {
    infoCache.set(id, fetch(`https://api.sketchfab.com/v3/models/${id}`)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(data => {
        const images = [...(data.thumbnails?.images || [])].sort((a, b) => a.width - b.width);
        // Smallest picture that still looks sharp enough on a phone.
        return { picture: (images.find(i => i.width >= 600) || images.at(-1))?.url, faces: data.faceCount };
      })
      .catch(() => { infoCache.delete(id); return {}; }));
  }
  return infoCache.get(id);
}

const weight = faces => !faces ? '' : faces < 60000 ? 'Light model' : faces < 250000 ? 'Medium model, uses more data' : 'Heavy model, uses a lot of data';

function Stage({ model }) {
  const [info, setInfo] = useState({});
  const [show3d, setShow3d] = useState(false);
  useEffect(() => {
    let live = true;
    loadInfo(model.id).then(i => { if (live) setInfo(i); });
    return () => { live = false; };
  }, [model.id]);

  return (
    <div className="viewer-stage">
      {show3d ? (
        <iframe
          title={model.title}
          src={`https://sketchfab.com/models/${model.id}/embed?autostart=1&ui_theme=dark`}
          allow="autoplay; fullscreen; xr-spatial-tracking"
          allowFullScreen
        />
      ) : (
        <button className="viewer-poster" style={info.picture ? { backgroundImage: `url(${info.picture})` } : undefined} onClick={() => setShow3d(true)}>
          <b>▶ Rotate in 3D</b>
          <span>{weight(info.faces) || '3D uses mobile data'}</span>
        </button>
      )}
    </div>
  );
}

export default function ModelViewer({ model }) {
  if (!model) return <div className="viewer"><div className="viewer-empty">No 3D model for this part yet.</div></div>;
  return (
    <div className="viewer">
      <div className="model-heading">
        <b>{model.title}</b>
        <a href={`https://sketchfab.com/3d-models/${model.id}`} target="_blank" rel="noreferrer">by {model.author} · Sketchfab ↗</a>
      </div>
      <Stage key={model.id} model={model}/>
      <p className="viewer-note">Picture first to save data. In 3D, drag to rotate and pinch to zoom. {model.note}</p>
    </div>
  );
}
