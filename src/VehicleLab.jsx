import React, { useState } from 'react';
import ModelViewer from './ModelViewer.jsx';
import EngineCard from './EngineCard.jsx';
import { enginePartMeshes } from './engineParts.js';
import { parts, categories } from './data.js';
import { vehicleViews, partModels } from './models.js';

const views = [['exterior','Whole car'],['engine','Engine'],['gearbox','Gearbox'],['suspension','Suspension'],['parts','All parts']];
const infoTabs = [
  ['What it does', [['FUNCTION','function'],['WHERE IT IS','location']]],
  ['Faults', [['HOW IT GETS DAMAGED','damage'],['SYMPTOMS','symptoms']]],
  ['Workshop check', [['WHAT TO DO','check']]]
];
// Parts shown beside each assembly view.
const related = {
  engine: ['sparkplug','ignitioncoil','oilcap','oilfilter','sump','enginemount','airfilter','alternator','starter','waterpump'],
  gearbox: ['gearbox','clutch','driveshaft','enginemount'],
  suspension: ['shock','controlarm','brakecaliper','driveshaft']
};
const byId = id => parts.find(p => p.id === id);

export default function VehicleLab({ onExplore, onStudied, studied }) {
  const [view, setView] = useState('exterior');
  const [variant, setVariant] = useState(0);
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const ids = q ? parts.map(p => p.id)
    : related[view] || (category === 'all' ? categories.flatMap(c => c.ids) : categories.find(c => c.id === category).ids);
  const list = ids.map(byId).filter(p => p && (p.name + ' ' + p.local).toLowerCase().includes(q));
  const part = selected && byId(selected);
  const model = part ? partModels[part.id] : vehicleViews[view]?.[variant] ?? null;
  // The engine view and the parts it contains share one saved file.
  const onEngine = part ? Boolean(enginePartMeshes[part.id]) : view === 'engine';
  const toTop = () => document.getElementById('viewer-top')?.scrollIntoView({ behavior: 'smooth' });

  const choose = id => { setSelected(id); setTab(0); onExplore(id); };
  const open = id => { choose(id); toTop(); };
  const openView = v => { setView(v); setVariant(0); setSelected(null); setQuery(''); };
  const step = n => {
    const i = list.findIndex(p => p.id === selected);
    open(list[(i + n + list.length) % list.length].id);
  };

  return <>
    <div className="page-heading"><div><span className="eyebrow">VEHICLE LABORATORY</span><h1>Explore the car</h1><p>Pick a system, then tap a part to see it in 3D.</p></div><span className="version-tag">Sportage QL · 2016–2021</span></div>
    <div className="notice">Only the whole-car model is a Sportage. Other models are training examples, not verified Kia parts. Confirm fitment by VIN and part number.</div>
    <div className="zone-tabs" id="viewer-top">{views.map(([id,t]) => <button key={id} className={view === id ? 'selected' : ''} onClick={() => openView(id)}>{t}</button>)}</div>

    {(view !== 'parts' || part) && <div className="vehicle-grid">
      <div>
        {!onEngine && !part && vehicleViews[view]?.length > 1 && <div className="chips">{vehicleViews[view].map((v,i) => <button key={v.id} className={variant === i ? 'selected' : ''} onClick={() => setVariant(i)}>{v.title}</button>)}</div>}
        {onEngine ? <EngineCard selected={part?.id} onPick={choose}/> : <ModelViewer model={model}/>}
        {part && <div className="stepper">
          <button onClick={() => step(-1)}>← Previous</button>
          {view !== 'parts' && <button onClick={() => setSelected(null)}>Back to {view === 'exterior' ? 'car' : view}</button>}
          <button onClick={() => step(1)}>Next →</button>
        </div>}
      </div>
      <article className="panel part-profile">
        {part ? <>
          <span className="eyebrow">COMPONENT PROFILE</span><h2>{part.name}</h2><span className="local-tag">{part.local}</span>
          <div className="chips info-tabs">{infoTabs.map(([t],i) => <button key={t} className={tab === i ? 'selected' : ''} onClick={() => setTab(i)}>{t}</button>)}</div>
          <div className="profile-fields">{infoTabs[tab][1].map(([label,key]) => <div key={key}><b>{label}</b><p>{part[key]}</p></div>)}</div>
          <button className="primary" onClick={() => onStudied(part.id)}>{studied.includes('part-' + part.id) ? '✓ Studied' : 'Mark as studied'}</button>
        </> : <><h2>Choose a part</h2><p>Rotate the model, then tap a part in the list below to study it.</p></>}
      </article>
    </div>}

    <div className="section-title"><div><h2>Parts</h2><p>{list.length} shown</p></div><input className="search-input" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search all parts…"/></div>
    {view === 'parts' && !q && <div className="chips">{[{id:'all',name:'All'}, ...categories].map(c => <button key={c.id} className={category === c.id ? 'selected' : ''} onClick={() => { setCategory(c.id); setSelected(null); }}>{c.name}</button>)}</div>}
    <div className="parts-grid">{list.map(p => <button key={p.id} onClick={() => open(p.id)} className={'part-row ' + (p.id === selected ? 'chosen' : '')}><span><b>{p.name}</b><small>{p.local}</small></span><span>{studied.includes('part-' + p.id) ? '✓' : enginePartMeshes[p.id] ? 'Saved 3D →' : '3D →'}</span></button>)}</div>
  </>;
}
