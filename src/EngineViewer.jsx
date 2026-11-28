import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MODEL_URL, enginePartMeshes } from './engineParts.js';

const paint = (color, metalness, roughness) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
const finishes = () => [
  [/^(belt$|coil)/, paint('#1c1d20', 0, .75)],
  [/^(valve_cover$|intake_manifold)/, paint('#2b2f36', .2, .55)],
  [/^(exhaust_manifold|cat$)/, paint('#8a6a52', .8, .5)],
  [/^oil_filter$/, paint('#1b4f9c', .4, .4)],
  [/^(oil_cap|dipstick_handle)/, paint('#e0a100', .1, .5)],
  [/^(starter|oil_pan|flywheel|crank_pulley|ac_)/, paint('#4a4f57', .8, .45)],
  [/^(block|head$|timing_cover$|alt_|pump_|thermostat|throttle)/, paint('#9aa0a6', .7, .5)],
  [/./, paint('#b8bcc2', .85, .35)]
];
const pretty = name => name.replace(/(_\d+[a-z]?)+$|_[a-z]$/, '').replace(/_/g, ' ');
const partIdFor = name => Object.keys(enginePartMeshes).find(id => enginePartMeshes[id].test(name));

export default function EngineViewer({ selected, onPick }) {
  const host = useRef(null);
  const api = useRef(null);
  const pick = useRef(onPick);
  pick.current = onPick;
  const [status, setStatus] = useState('loading');
  const [label, setLabel] = useState('');
  const [apart, setApart] = useState(0);

  useEffect(() => {
    const el = host.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
    catch { setStatus('This browser cannot show 3D.'); return; }
    let alive = true, frame = 0;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .8;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#17202e');
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment()).texture;
    const camera = new THREE.PerspectiveCamera(32, 1, .01, 100);
    const controls = new OrbitControls(camera, renderer.domElement);
    // Draw only when something changes, to spare the phone battery.
    const draw = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => renderer.render(scene, camera)); };
    controls.addEventListener('change', draw);
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    const meshes = [];
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(MODEL_URL, gltf => {
      if (!alive) return;
      const looks = finishes();
      scene.add(gltf.scene);
      gltf.scene.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(gltf.scene);
      const centre = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3()).length();
      gltf.scene.traverse(mesh => {
        if (!mesh.isMesh) return;
        let node = mesh;
        while (node.parent && node.parent !== gltf.scene && !node.name) node = node.parent;
        const name = node.name;
        mesh.material = looks.find(([re]) => re.test(name))[1];
        const away = new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3()).sub(centre);
        meshes.push({ mesh, name, base: mesh.material, home: mesh.position.clone(), away });
      });
      camera.position.set(1, .6, 1.2).normalize().multiplyScalar(size * (el.clientWidth < el.clientHeight * 1.2 ? 2.1 : 1.7)).add(centre);
      controls.target.copy(centre); controls.update();
      const ghost = new THREE.MeshStandardMaterial({ color: '#8fa3bd', transparent: true, opacity: .08, depthWrite: false });
      const glow = new THREE.MeshStandardMaterial({ color: '#ffb020', metalness: .3, roughness: .4, emissive: '#5a3600' });
      api.current = {
        highlight(id) {
          const re = enginePartMeshes[id];
          meshes.forEach(m => { m.mesh.material = !re ? m.base : re.test(m.name) ? glow : ghost; });
          draw();
        },
        explode(amount) {
          meshes.forEach(m => {
            const world = m.mesh.parent.localToWorld(m.home.clone()).addScaledVector(m.away, amount);
            m.mesh.position.copy(m.mesh.parent.worldToLocal(world));
          });
          draw();
        }
      };
      setStatus('ready'); resize();
    }, undefined, () => { if (alive) setStatus('The engine file did not load. Check your connection and try again.'); });

    // A tap (not a drag) identifies the part under the finger.
    let start = null;
    const down = e => { start = [e.clientX, e.clientY]; };
    const up = e => {
      if (!start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 6) return;
      const r = renderer.domElement.getBoundingClientRect();
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
      const hits = ray.intersectObjects(meshes.map(m => m.mesh), false);
      const hit = hits.find(h => h.object.material.opacity === 1) || hits[0];
      if (!hit) return;
      const { name } = meshes.find(m => m.mesh === hit.object);
      setLabel(pretty(name));
      const id = partIdFor(name);
      if (id) pick.current?.(id);
    };
    renderer.domElement.addEventListener('pointerdown', down);
    renderer.domElement.addEventListener('pointerup', up);

    return () => {
      alive = false; api.current = null;
      cancelAnimationFrame(frame); observer.disconnect(); controls.dispose();
      meshes.forEach(m => { m.mesh.geometry.dispose(); m.base.dispose(); });
      pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, []);

  useEffect(() => { if (status === 'ready') { api.current?.highlight(selected); setLabel(''); } }, [selected, status]);
  useEffect(() => { if (status === 'ready') api.current?.explode(apart); }, [apart, status]);

  return <>
    <div className="viewer-stage">
      <div className="engine-canvas" ref={host}/>
      {status !== 'ready' && <div className="engine-message">{status === 'loading' ? 'Loading engine…' : status}</div>}
      {label && <div className="engine-label">{label}</div>}
    </div>
    <label className="apart">Take apart<input type="range" min="0" max="1.6" step="0.05" value={apart} onChange={e => setApart(Number(e.target.value))}/></label>
  </>;
}
