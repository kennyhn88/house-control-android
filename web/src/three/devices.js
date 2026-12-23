// 3D models for the generic appliances: washer, HomePod, router, rice cooker, NAS.
// Each stands on the floor at its plan position, front facing +z at rot 0, with an
// LED (and a spinning drum / pulsing glow) that follows the reported state.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { box, cyl, mat, at, shadows } from './kit.js';
import { DEVICE_TYPES } from '../devices.js';
import { supportHeightAt } from './furniture.js';

// The HomePod and NAS use real models (web/public/models/*.glb, simplified
// from user-supplied GLBs by scripts/compress-homepod.py / compress-nas.py).
// Both are already real size with base at y = 0 — HomePod 9.8 cm across,
// 8.4 cm high; NAS 16.6 cm wide, 16.6 cm high, 22.3 cm deep — so they drop
// onto the support surface unscaled. Loaded once and cloned per unit; the
// procedural models below stay as the fallback.
const MODEL_FILES = { homepod: './models/homepod-mini.glb', nas: './models/nas.glb' };
const modelCache = {};
function loadModelFile(type) {
  modelCache[type] ??= new GLTFLoader().loadAsync(MODEL_FILES[type])
    .then((gltf) => gltf.scene)
    .catch(() => null);
  return modelCache[type];
}

export class DeviceUnit {
  constructor(cfg, furniture = []) {
    this.cfg = cfg;
    this.id = cfg.id;
    this.group = new THREE.Group();
    // Small appliances stand on whatever furniture top is under them (table, counter,
    // sideboard…), the washer on the floor. Models are built from y = 0 at their base.
    const supportY = cfg.type === 'washer' ? 0 : supportHeightAt(furniture, cfg.level, cfg.pos[0], cfg.pos[1]);
    this.group.position.set(cfg.pos[0], supportY, cfg.pos[1]);
    this.group.rotation.y = THREE.MathUtils.degToRad(cfg.rot || 0);
    this.led = new THREE.MeshStandardMaterial({ color: '#20242c', emissive: '#000000', roughness: 0.4 });
    this.drum = null;
    this.glow = null;
    this.spinning = false;
    this.hoverGoal = 0;
    this.hover = 0;

    const body = new THREE.Group();
    this.body = body;
    this.build(body);
    shadows(body);
    this.group.add(body);
    if (MODEL_FILES[cfg.type]) this.loadModel();

    const [w, d] = DEVICE_TYPES[cfg.type].size;
    const h = { washer: 0.9, homepod: 0.12, router: 0.28, ricecooker: 0.26, nas: 0.19 }[cfg.type] || 0.5;
    this.hit = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(w, 0.45), h, Math.max(d, 0.45)),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    this.hit.position.y = h / 2;
    this.hit.userData = { kind: 'device', id: cfg.id };
    this.group.add(this.hit);
    this.anchorY = h + 0.15;
  }

  build(body) {
    const white = mat('#eef0f3', { rough: 0.35 });
    const dark = mat('#23272f', { rough: 0.5 });
    const grey = mat('#9aa1ab', { rough: 0.45, metal: 0.3 });
    const led = (x, y, z, w = 0.05) => at(box(w, 0.014, 0.008, this.led, { r: 0.003 }), x, y, z);

    switch (this.cfg.type) {
      case 'washer': {
        body.add(at(box(0.6, 0.85, 0.58, white, { r: 0.03 }), 0, 0, 0));
        body.add(at(box(0.6, 0.1, 0.02, mat('#dfe3e8', { rough: 0.3 }), { r: 0.01 }), 0, 0.75, 0.29));
        const door = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.035, 12, 40), grey);
        door.position.set(0, 0.42, 0.3);
        const glass = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32),
          new THREE.MeshStandardMaterial({ color: '#141a22', roughness: 0.15, metalness: 0.4 }));
        glass.position.set(0, 0.42, 0.295);
        this.drum = new THREE.Group();
        this.drum.position.set(0, 0.42, 0.29);
        for (let i = 0; i < 3; i++) {
          const vane = at(box(0.05, 0.16, 0.01, mat('#3d4654', { rough: 0.6 }), { r: 0.005 }), 0, 0.1, 0);
          const holder = new THREE.Group();
          holder.rotation.z = (i / 3) * Math.PI * 2;
          holder.add(vane);
          this.drum.add(holder);
        }
        const knob = cyl(0.035, 0.035, 0.03, grey);
        knob.rotation.x = Math.PI / 2;
        knob.position.set(-0.2, 0.8, 0.3);
        body.add(door, glass, this.drum, knob, led(0.16, 0.8, 0.305, 0.12));
        break;
      }
      case 'homepod': {
        // Procedural fallback at real size, shown until (or unless) the GLB loads.
        const fabric = mat('#3a3f47', { rough: 0.95 });
        body.add(at(cyl(0.042, 0.049, 0.072, fabric, 36), 0, 0, 0));
        const top = cyl(0.036, 0.042, 0.012, mat('#15181d', { rough: 0.3 }), 36);
        body.add(at(top, 0, 0.072, 0));
        this.glow = new THREE.Mesh(new THREE.CircleGeometry(0.028, 32), this.led);
        this.glow.rotation.x = -Math.PI / 2;
        this.glow.position.set(0, 0.0855, 0);
        this.glow.userData.keep = true;
        body.add(this.glow);
        break;
      }
      case 'router': {
        body.add(at(box(0.28, 0.04, 0.19, dark, { r: 0.015 }), 0, 0, 0));
        for (const x of [-0.11, -0.04, 0.04, 0.11]) {
          const antenna = cyl(0.006, 0.008, 0.19, dark, 10);
          antenna.position.set(x, 0.04, -0.08);
          antenna.rotation.x = -0.18;
          body.add(antenna);
        }
        for (let i = 0; i < 4; i++) body.add(led(-0.075 + i * 0.05, 0.022, 0.097, 0.026));
        break;
      }
      case 'ricecooker': {
        // Xiaomi-style cooker: squat white rounded body (~26 cm across, ~22 cm tall).
        body.add(at(cyl(0.115, 0.125, 0.15, white, 36), 0, 0, 0));
        const lid = new THREE.Mesh(new THREE.SphereGeometry(0.115, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2),
          mat('#f4f5f7', { rough: 0.3 }));
        lid.scale.y = 0.5;
        lid.position.y = 0.15;
        const display = at(box(0.07, 0.035, 0.012, mat('#1c2027', { rough: 0.25 }), { r: 0.006 }), 0, 0.085, 0.117);
        body.add(lid, display, led(0, 0.098, 0.125, 0.04),
          at(box(0.06, 0.018, 0.03, grey, { r: 0.006 }), 0, 0.205, 0));
        break;
      }
      case 'nas': {
        // Procedural fallback at real size, shown until (or unless) the GLB loads.
        body.add(at(box(0.166, 0.166, 0.223, dark, { r: 0.012 }), 0, 0, 0));
        for (let i = 0; i < 4; i++) {
          body.add(at(box(0.03, 0.125, 0.01, mat('#2e333c', { rough: 0.45 }), { r: 0.004 }),
            -0.055 + i * 0.034, 0.02, 0.112));
        }
        for (let i = 0; i < 4; i++) body.add(led(0.072, 0.115 - i * 0.018, 0.114, 0.01));
        break;
      }
      default:
        body.add(at(box(0.3, 0.3, 0.3, grey, { r: 0.02 }), 0, 0, 0));
    }
  }

  loadModel() {
    loadModelFile(this.cfg.type).then((scene) => {
      if (!scene) return; // keep the procedural fallback
      const model = shadows(scene.clone(true));
      for (const child of [...this.body.children]) {
        if (!child.userData.keep) this.body.remove(child);
      }
      this.body.add(model);
      this.dirty = true; // ask the render loop for one more frame
    });
  }

  apply(state) {
    this.state = state;
    const color = DEVICE_TYPES[this.cfg.type].color;
    const active = state?.online && (state.on || state.playing);
    this.led.emissive.set(active ? color : '#000000');
    this.led.emissiveIntensity = active ? 1.6 : 0;
    this.spinning = Boolean(state?.online && (state.on || state.playing)
      && !['idle', 'standby', 'off', 'finished', 'complete'].includes(String(state.status || state.state || '').toLowerCase()));
  }

  anchor(out) {
    return this.group.localToWorld(out.set(0, this.anchorY, 0));
  }

  update(dt) {
    let active = Boolean(this.dirty);
    this.dirty = false;
    if (this.drum && this.spinning) { this.drum.rotation.z -= dt * 2.4; active = true; }
    if (this.glow && this.state?.playing) {
      this.led.emissiveIntensity = 1.2 + Math.sin(performance.now() / 420) * 0.7;
      active = true;
    }
    if (this.hover !== this.hoverGoal) {
      this.hover += Math.sign(this.hoverGoal - this.hover) * Math.min(Math.abs(this.hoverGoal - this.hover), dt * 6);
      const s = 1 + this.hover * 0.04;
      this.group.scale.set(s, s, s);
      active = true;
    }
    return active;
  }
}
