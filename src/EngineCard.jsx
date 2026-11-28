import React, { Suspense, useEffect, useState } from 'react';
import { MODEL_URL } from './engineParts.js';

// The 3D code and engine file download only after a tap, or if already saved on the device.
const EngineViewer = React.lazy(() => import('./EngineViewer.jsx'));
let opened = false;

class Guard extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <div className="viewer-empty">The 3D viewer did not load. Check your connection and refresh.</div> : this.props.children;
  }
}

export default function EngineCard({ selected, onPick }) {
  const [show, setShow] = useState(opened);
  useEffect(() => {
    window.caches?.match(MODEL_URL).then(hit => { if (hit) setShow(true); }).catch(() => {});
  }, []);
  useEffect(() => { if (show) opened = true; }, [show]);

  return (
    <div className="viewer">
      <div className="model-heading">
        <b>Four-cylinder engine</b>
        <a href="https://github.com/SampleSize1/Engine-Atlas" target="_blank" rel="noreferrer">by SampleSize_1 · CC BY 4.0, modified ↗</a>
      </div>
      {show ? (
        <Guard><Suspense fallback={<div className="viewer-empty">Loading viewer…</div>}><EngineViewer selected={selected} onPick={onPick}/></Suspense></Guard>
      ) : (
        <div className="viewer-stage">
          <button className="viewer-poster engine-poster" onClick={() => setShow(true)}>
            <b>▶ Load 3D engine</b>
            <span>About 1.5 MB the first time, then saved on your device</span>
          </button>
        </div>
      )}
      <p className="viewer-note">Tap a piece to name it. Drag to rotate, pinch to zoom. Generic 2.0 L training engine, not the Kia G4NA.</p>
    </div>
  );
}
