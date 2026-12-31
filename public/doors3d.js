/* KOVIDH · doors3d.js — real 3D doors and real rooms behind them.
   Real geometry (boards, iron bands, studs, carved medallion, ring handles, stone arch,
   lit interior) with procedurally painted HD textures. No photographic image is used as
   the door. This file only builds meshes; camera rig, motion and timing stay in app.js. */
(function () {
'use strict';
const T = window.THREE;
const DOOR_W = 2.4, DOOR_H = 4.2, DOOR_Y0 = 0.25;   /* doorway size and sill height */
const HALF = DOOR_W / 2;

/* ---------- deterministic noise ---------- */
function rng(seed) {
  let a = seed | 0;
  return function () { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function cvs(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, rx, ry) {
  const t = new T.CanvasTexture(c);
  t.encoding = T.sRGBEncoding;
  t.anisotropy = 8;
  if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry || rx); }
  t.needsUpdate = true;
  return t;
}

/* ---------- HD painted textures ---------- */
function woodCanvas(seed) {
  const W = 1024, H = 1792, c = cvs(W, H), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = '#33200f'; x.fillRect(0, 0, W, H);
  const planks = 4, pw = W / planks;
  for (let p = 0; p < planks; p++) {
    const x0 = p * pw, base = 52 + Math.floor(r() * 26);
    const g = x.createLinearGradient(x0, 0, x0 + pw, 0);
    g.addColorStop(0, 'rgb(' + (base - 12) + ',' + (base * .64 | 0) + ',' + (base * .42 | 0) + ')');
    g.addColorStop(.42, 'rgb(' + (base + 30) + ',' + ((base + 30) * .66 | 0) + ',' + ((base + 30) * .44 | 0) + ')');
    g.addColorStop(.72, 'rgb(' + (base - 4) + ',' + (base * .62 | 0) + ',' + (base * .42 | 0) + ')');
    g.addColorStop(1, 'rgb(' + (base - 16) + ',' + (base * .58 | 0) + ',' + (base * .38 | 0) + ')');
    x.fillStyle = g; x.fillRect(x0, 0, pw, H);
    /* grain: long fibres + fine pores */
    for (let i = 0; i < 520; i++) {
      const gx = x0 + r() * pw, amp = 1.5 + r() * 7, f = .0026 + r() * .009, ph = r() * 6.28;
      x.strokeStyle = 'rgba(' + (r() > .52 ? '26,14,6' : '150,106,64') + ',' + (.05 + r() * .14).toFixed(3) + ')';
      x.lineWidth = r() < .8 ? 1 : 2;
      x.beginPath();
      for (let yy = 0; yy <= H; yy += 14) {
        const xx = gx + Math.sin(yy * f + ph) * amp + Math.sin(yy * f * 3.3 + ph) * amp * .28;
        if (yy === 0) x.moveTo(xx, yy); else x.lineTo(xx, yy);
      }
      x.stroke();
    }
    for (let i = 0; i < 1400; i++) {
      x.fillStyle = 'rgba(18,10,4,' + (.04 + r() * .10).toFixed(3) + ')';
      x.fillRect(x0 + r() * pw, r() * H, 1, 2 + r() * 5);
    }
    /* knots */
    for (let k = 0; k < 2; k++) {
      if (r() < .4) continue;
      const kx = x0 + pw * (.22 + r() * .56), ky = r() * H, kr = 8 + r() * 20;
      const rg = x.createRadialGradient(kx, ky, 0, kx, ky, kr);
      rg.addColorStop(0, 'rgba(14,8,3,.9)'); rg.addColorStop(.55, 'rgba(46,28,14,.42)'); rg.addColorStop(1, 'rgba(46,28,14,0)');
      x.fillStyle = rg; x.beginPath(); x.ellipse(kx, ky, kr * .58, kr * 1.3, 0, 0, 6.283); x.fill();
      x.strokeStyle = 'rgba(18,10,4,.5)'; x.lineWidth = 1.5;
      x.beginPath(); x.ellipse(kx, ky, kr * .58, kr * 1.3, 0, 0, 6.283); x.stroke();
    }
    /* seam between boards, with a lit bevel on one side */
    x.fillStyle = 'rgba(8,5,2,.92)'; x.fillRect(x0, 0, 3, H);
    x.fillStyle = 'rgba(176,134,88,.13)'; x.fillRect(x0 + 3, 0, 2, H);
  }
  /* age: stains, damp, scuffs */
  for (let i = 0; i < 90; i++) {
    const sx = r() * W, sy = r() * H, sr = 24 + r() * 130;
    const rg = x.createRadialGradient(sx, sy, 0, sx, sy, sr);
    rg.addColorStop(0, r() > .3 ? 'rgba(10,6,3,.18)' : 'rgba(196,158,104,.07)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = rg; x.beginPath(); x.arc(sx, sy, sr, 0, 6.283); x.fill();
  }
  for (let i = 0; i < 16; i++) {
    x.strokeStyle = 'rgba(206,184,148,.06)'; x.lineWidth = 1;
    const sx = r() * W, sy = r() * H, L = 24 + r() * 160, an = (r() - .5) * .45;
    x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + Math.cos(an) * L, sy + Math.sin(an) * L); x.stroke();
  }
  /* carved glyphs, faint */
  x.globalAlpha = .08; x.fillStyle = '#e0cfa4'; x.font = '700 36px Georgia, serif'; x.textAlign = 'center';
  const marks = ['△', '▽', '⏃', 'ᚱ', '⋈', '⍙', '⟁', 'ᛉ'];
  for (let i = 0; i < 22; i++) {
    x.save(); x.translate(70 + r() * (W - 140), 70 + r() * (H - 140)); x.rotate((r() - .5) * .5); x.fillText(marks[(r() * marks.length) | 0], 0, 0); x.restore();
  }
  x.globalAlpha = 1;
  return c;
}

function ironCanvas(seed) {
  const S = 256, c = cvs(S, S), x = c.getContext('2d'), r = rng(seed);
  const g = x.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#23272c'); g.addColorStop(.5, '#14181c'); g.addColorStop(1, '#2e3338');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 3200; i++) {
    const px = r() * S, py = r() * S, s = 1 + r() * 3, v = r();
    x.fillStyle = v > .74 ? 'rgba(150,132,110,.20)' : v > .44 ? 'rgba(88,76,62,.16)' : 'rgba(0,0,0,.26)';
    x.beginPath(); x.ellipse(px, py, s, s * (.4 + r()), r() * 3.14, 0, 6.283); x.fill();
  }
  for (let i = 0; i < 16; i++) {
    const sx = r() * S, sy = r() * S, sr = 7 + r() * 30;
    const rg = x.createRadialGradient(sx, sy, 0, sx, sy, sr);
    rg.addColorStop(0, r() > .5 ? 'rgba(122,72,34,.38)' : 'rgba(74,58,38,.3)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = rg; x.beginPath(); x.arc(sx, sy, sr, 0, 6.283); x.fill();
  }
  return c;
}

function stoneCanvas(seed) {
  const W = 1024, H = 1024, c = cvs(W, H), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = '#23282b'; x.fillRect(0, 0, W, H);
  const rows = 8, rh = H / rows;
  for (let ry = 0; ry < rows; ry++) {
    let px = (ry % 2) ? -40 : 14;
    while (px < W) {
      const bw = 78 + r() * 66, v = 52 + r() * 46;
      const g = x.createLinearGradient(px, ry * rh, px + bw, ry * rh + rh);
      g.addColorStop(0, 'rgb(' + (v + 14 | 0) + ',' + ((v + 14) * 1.04 | 0) + ',' + ((v + 14) * 1.03 | 0) + ')');
      g.addColorStop(1, 'rgb(' + (v - 20 | 0) + ',' + ((v - 20) * 1.02 | 0) + ',' + ((v - 20) * 1.04 | 0) + ')');
      x.fillStyle = g; x.fillRect(px + 2.5, ry * rh + 2.5, bw - 5, rh - 5);
      for (let i = 0; i < 130; i++) {
        x.fillStyle = r() > .52 ? 'rgba(0,0,0,.16)' : 'rgba(186,196,190,.07)';
        x.fillRect(px + 2 + r() * bw, ry * rh + 2 + r() * rh, 2 + r() * 6, 2 + r() * 5);
      }
      /* bevel highlight + moss in the joints */
      x.strokeStyle = 'rgba(210,220,214,.10)'; x.lineWidth = 1.4;
      x.beginPath(); x.moveTo(px + 4, ry * rh + 4); x.lineTo(px + bw - 4, ry * rh + 4); x.stroke();
      if (r() > .68) {
        const mg = x.createRadialGradient(px + bw * r(), ry * rh + rh * r(), 0, px + bw * .5, ry * rh + rh * .5, bw * .5);
        mg.addColorStop(0, 'rgba(72,104,52,.26)'); mg.addColorStop(1, 'rgba(72,104,52,0)');
        x.fillStyle = mg; x.fillRect(px + 2, ry * rh + 2, bw - 4, rh - 4);
      }
      px += bw;
    }
    x.fillStyle = 'rgba(6,8,9,.92)'; x.fillRect(0, ry * rh, W, 3.4);
    x.fillStyle = 'rgba(170,182,176,.08)'; x.fillRect(0, ry * rh + 3.4, W, 1.4);
  }
  return c;
}

/* the carved bronze medallion, drawn on a transparent canvas and applied to a real disc mesh */
function medallionCanvas(seed) {
  const S = 768, c = cvs(S, S), x = c.getContext('2d'), r = rng(seed), C = S / 2;
  x.clearRect(0, 0, S, S);
  const base = x.createRadialGradient(C - 50, C - 70, 12, C, C, C * .96);
  base.addColorStop(0, '#9aa1a6'); base.addColorStop(.42, '#4d5459'); base.addColorStop(.72, '#8a6a3c'); base.addColorStop(1, '#2b2620');
  x.fillStyle = base; x.beginPath(); x.arc(C, C, C * .94, 0, 6.283); x.fill();
  /* hammered facets */
  for (let i = 0; i < 460; i++) {
    const a = r() * 6.283, d = r() * C * .9;
    const px = C + Math.cos(a) * d, py = C + Math.sin(a) * d, s = 6 + r() * 22;
    x.fillStyle = r() > .5 ? 'rgba(255,246,220,.055)' : 'rgba(0,0,0,.10)';
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + s, py + s * .4); x.lineTo(px + s * .2, py + s); x.closePath(); x.fill();
  }
  const ring = function (rad, w, col, al) { x.globalAlpha = al; x.beginPath(); x.arc(C, C, rad, 0, 6.283); x.lineWidth = w; x.strokeStyle = col; x.stroke(); x.globalAlpha = 1; };
  ring(C * .93, 14, '#3a3a36', .9); ring(C * .93, 6, '#d9c78f', .55);
  ring(C * .78, 5, '#8f7a55', .95); ring(C * .66, 3, '#5b5044', .9);
  /* rune band between .66 and .78 */
  const runes = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  x.font = '600 42px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const n = 24;
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 - 1.5708;
    x.save(); x.translate(C + Math.cos(a) * C * .72, C + Math.sin(a) * C * .72); x.rotate(a + 1.5708);
    x.fillStyle = 'rgba(232,214,172,.95)'; x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = 9;
    x.fillText(runes[i % runes.length], 0, 0); x.restore();
  }
  /* inner disc with a spiral and a coiled creature */
  const cg = x.createRadialGradient(C - 18, C - 24, 6, C, C, C * .46);
  cg.addColorStop(0, '#a8afb4'); cg.addColorStop(.55, '#5a6167'); cg.addColorStop(1, '#2f3336');
  x.fillStyle = cg; x.beginPath(); x.arc(C, C, C * .60, 0, 6.283); x.fill();
  x.strokeStyle = '#e6d39a'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath();
  for (let t = 0; t < 13.6; t += .04) {
    const rr = C * .04 + t * C * .032;
    const px = C + Math.cos(t) * rr * 1.0, py = C + Math.sin(t) * rr * 1.0;
    if (t === 0) x.moveTo(px, py); else x.lineTo(px, py);
  }
  x.stroke();
  x.strokeStyle = 'rgba(226,196,120,.9)'; x.lineWidth = 5;
  x.beginPath(); x.arc(C, C, C * .66, 1.25, 2.45); x.stroke();
  x.beginPath(); x.arc(C, C, C * .66, 4.4, 5.6); x.stroke();
  /* rivets on the outer band */
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 6.283;
    const px = C + Math.cos(a) * C * .86, py = C + Math.sin(a) * C * .86;
    const rg = x.createRadialGradient(px - 4, py - 5, 1, px, py, 16);
    rg.addColorStop(0, '#efe6cc'); rg.addColorStop(.5, '#9a8f74'); rg.addColorStop(1, '#33302a');
    x.fillStyle = rg; x.beginPath(); x.arc(px, py, 15, 0, 6.283); x.fill();
  }
  return c;
}

function roomCanvas(seed) {
  const W = 512, H = 512, c = cvs(W, H), x = c.getContext('2d'), r = rng(seed);
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a1c10'); g.addColorStop(.42, '#5a3d1e'); g.addColorStop(1, '#170f09');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  /* stone courses */
  for (let ry = 0; ry < 8; ry++) {
    const rh = H / 8; let px = (ry % 2) ? -50 : 0;
    while (px < W) {
      const bw = 90 + r() * 80;
      x.fillStyle = 'rgba(' + (170 + r() * 70 | 0) + ',' + (132 + r() * 60 | 0) + ',' + (84 + r() * 48 | 0) + ',' + (.05 + r() * .07).toFixed(3) + ')';
      x.fillRect(px + 3, ry * rh + 3, bw - 6, rh - 6);
      px += bw;
    }
    x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, ry * rh, W, 3);
  }
  /* warm light pooling from the lamp side */
  const lg = x.createRadialGradient(W * .5, H * .2, 10, W * .5, H * .45, H * .9);
  lg.addColorStop(0, 'rgba(255,206,140,.42)'); lg.addColorStop(.5, 'rgba(255,150,70,.14)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = lg; x.fillRect(0, 0, W, H);
  return c;
}

function haloCanvas() {
  const S = 128, c = cvs(S, S), x = c.getContext('2d');
  const rg = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  rg.addColorStop(0, 'rgba(255,232,180,1)'); rg.addColorStop(.28, 'rgba(255,150,64,.55)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = rg; x.fillRect(0, 0, S, S); return c;
}

/* ---------- geometry baking: merge meshes that share a material ---------- */
function bake(meshes) {
  const groups = new Map();
  meshes.forEach(function (m) {
    const key = m.material.uuid;
    if (!groups.has(key)) groups.set(key, { mat: m.material, pos: [], nrm: [], uv: [] });
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    g.applyMatrix4(m.matrixWorld);
    const G = groups.get(key);
    G.pos.push.apply(G.pos, Array.from(g.attributes.position.array));
    G.nrm.push.apply(G.nrm, Array.from(g.attributes.normal.array));
    if (g.attributes.uv) G.uv.push.apply(G.uv, Array.from(g.attributes.uv.array));
    else for (let i = 0; i < g.attributes.position.count; i++) G.uv.push(0, 0);
    g.dispose();
  });
  const out = [];
  groups.forEach(function (G) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(G.pos, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(G.nrm, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(G.uv, 2));
    geo.computeBoundingSphere();
    out.push(new T.Mesh(geo, G.mat));
  });
  return out;
}

/* ---------- materials (built once, shared by every door) ---------- */
let MATS = null;
function materials() {
  if (MATS) return MATS;
  const ironT = tex(ironCanvas(21), 1, 1);
  MATS = {
    wood: new T.MeshStandardMaterial({ map: tex(woodCanvas(3)), roughness: .74, metalness: .05, color: 0xc9b79e }),
    woodB: new T.MeshStandardMaterial({ map: tex(woodCanvas(9)), roughness: .76, metalness: .05, color: 0xbfae97 }),
    iron: new T.MeshStandardMaterial({ map: ironT, roughness: .48, metalness: .95, color: 0xb9c0c6 }),
    brass: new T.MeshStandardMaterial({ map: ironT, roughness: .34, metalness: 1.0, color: 0xe2c27a }),
    stone: new T.MeshStandardMaterial({ map: tex(stoneCanvas(11), 2.2, 2.2), roughness: .95, metalness: .02, color: 0xc2c9c5 }),
    stone2: new T.MeshStandardMaterial({ map: tex(stoneCanvas(17), 1.2, 1.2), roughness: .97, metalness: .02, color: 0x8e9691 }),
    medallion: new T.MeshStandardMaterial({ map: tex(medallionCanvas(5)), transparent: true, alphaTest: .35, roughness: .42, metalness: .9, color: 0xfff2d8 }),
    room: new T.MeshBasicMaterial({ map: tex(roomCanvas(7)), side: T.DoubleSide, fog: true }),
    floor: new T.MeshBasicMaterial({ map: tex(roomCanvas(13)), side: T.DoubleSide, fog: true })
  };
  return MATS;
}

/* ---------- parts ---------- */
function mkBox(w, h, d, mat, x, y, z) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
  m.position.set(x || 0, y || 0, z || 0);
  m.updateMatrixWorld(true);
  return m;
}

/* a stone arch surround, extruded from a 2D shape so the opening is a real arch */
function archMeshes() {
  const M = materials(), list = [];
  const jamb = .62, depth = .5;
  const shape = new T.Shape();
  shape.moveTo(-(HALF + jamb), DOOR_Y0 - .18);
  shape.lineTo(HALF + jamb, DOOR_Y0 - .18);
  shape.lineTo(HALF + jamb, DOOR_Y0 + DOOR_H - HALF * .92);
  shape.absarc(0, DOOR_Y0 + DOOR_H - HALF * .92, HALF + jamb, 0, Math.PI, false);
  shape.lineTo(-(HALF + jamb), DOOR_Y0 - .18);
  const hole = new T.Path();
  const spring = DOOR_Y0 + DOOR_H - HALF * .92;
  hole.moveTo(-HALF, DOOR_Y0);
  hole.lineTo(-HALF, spring);
  hole.absarc(0, spring, HALF, Math.PI, 0, true);
  hole.lineTo(HALF, DOOR_Y0);
  hole.lineTo(-HALF, DOOR_Y0);
  shape.holes.push(hole);
  const geo = new T.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 2, curveSegments: 26 });
  geo.translate(0, 0, -depth * .5);
  /* planar-ish UVs so the stone texture tiles at a sane scale */
  const uv = geo.attributes.uv, pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) * .38, pos.getY(i) * .38);
  uv.needsUpdate = true;
  const frame = new T.Mesh(geo, M.stone);
  frame.updateMatrixWorld(true);
  list.push(frame);
  /* voussoirs: real wedge stones around the arch head */
  const springY = spring;
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (i / 12);
    const w = .30, h = .34, d = depth * 1.14;
    const m = mkBox(w, h, d, M.stone2, Math.cos(a) * (HALF + jamb * .5), springY + Math.sin(a) * (HALF + jamb * .5), 0);
    m.rotation.z = a - Math.PI / 2;
    m.updateMatrixWorld(true);
    list.push(m);
  }
  /* keystone */
  list.push(mkBox(.34, .46, depth * 1.28, M.brass, 0, springY + HALF + jamb * .5 + .04, 0));
  /* plinth blocks at the sill */
  list.push(mkBox(.9, .34, .9, M.stone2, -(HALF + jamb * .5), DOOR_Y0 - .34, .12));
  list.push(mkBox(.9, .34, .9, M.stone2, (HALF + jamb * .5), DOOR_Y0 - .34, .12));
  /* threshold steps leading in */
  list.push(mkBox(DOOR_W + 1.5, .16, 1.5, M.stone2, 0, DOOR_Y0 - .08, .55));
  list.push(mkBox(DOOR_W + 2.0, .14, .8, M.stone, 0, DOOR_Y0 - .24, 1.15));
  return list;
}

/* one door leaf, hinged at its own origin, extending to +x */
function leafMeshes(seed, medallion) {
  const M = materials(), list = [];
  const W = HALF, H = DOOR_H, top = DOOR_Y0 + H;
  const boards = 2, bw = W / boards;
  for (let i = 0; i < boards; i++) {
    list.push(mkBox(bw - .014, H, .075, i % 2 ? M.woodB : M.wood, bw * (i + .5), DOOR_Y0 + H * .5, 0));
  }
  /* recessed field: a slightly proud panel frame */
  list.push(mkBox(W - .16, H - .34, .03, M.wood, W * .5, DOOR_Y0 + H * .5, .046));
  /* iron bands */
  const bands = [DOOR_Y0 + H * .13, DOOR_Y0 + H * .5, DOOR_Y0 + H * .87];
  bands.forEach(function (y, bi) {
    list.push(mkBox(W - .03, H * .062, .036, M.iron, W * .5, y, .078));
    list.push(mkBox(W - .05, H * .016, .046, M.brass, W * .5, y + H * .031, .084));
    for (let k = 0; k < 5; k++) {
      const rv = new T.Mesh(new T.CylinderGeometry(.019, .019, .03, 6), M.brass);
      rv.rotation.x = Math.PI / 2;
      rv.position.set(W * (.08 + k * .21), y, .096);
      rv.updateMatrixWorld(true);
      list.push(rv);
    }
    /* curled strap ends */
    [-1, 1].forEach(function (s) {
      const curl = new T.Mesh(new T.TorusGeometry(W * .1, .022, 5, 11, Math.PI * 1.55), M.iron);
      curl.position.set(W * .5 + s * W * .38, y + s * H * .022, .082);
      curl.rotation.z = s > 0 ? .35 : Math.PI - .35;
      curl.updateMatrixWorld(true);
      list.push(curl);
    });
  });
  /* vertical spine */
  list.push(mkBox(.07, H * .98, .05, M.iron, W - .035, DOOR_Y0 + H * .5, .084));
  /* studs, deterministic per leaf */
  const r = rng(seed + 41);
  for (let i = 0; i < 16; i++) {
    const st = new T.Mesh(new T.SphereGeometry(.022, 6, 5), M.brass);
    st.position.set(.05 + r() * (W - .1), DOOR_Y0 + .06 + r() * (H - .12), .062);
    st.updateMatrixWorld(true);
    list.push(st);
  }
  /* the carved medallion: one half-disc per leaf, meeting at the seam */
  {
    const disc = new T.Mesh(new T.CircleGeometry(.5, 30, Math.PI * .5, Math.PI), M.medallion);
    disc.position.set(W, DOOR_Y0 + H * .56, .064);
    disc.updateMatrixWorld(true);
    list.push(disc);
  }
  /* ring handle + boss near the seam */
  const boss = new T.Mesh(new T.SphereGeometry(.062, 10, 7), M.brass);
  boss.position.set(W * .88, DOOR_Y0 + H * .5, .1); boss.updateMatrixWorld(true); list.push(boss);
  const ringH = new T.Mesh(new T.TorusGeometry(.085, .022, 6, 14), M.brass);
  ringH.position.set(W * .88, DOOR_Y0 + H * .5 - .06, .12); ringH.updateMatrixWorld(true); list.push(ringH);
  /* hinge straps on the jamb side */
  [.18, .5, .82].forEach(function (f) {
    list.push(mkBox(.16, .1, .06, M.iron, .02, DOOR_Y0 + H * f, .075));
  });
  return list;
}

/* the real room behind the door: walls, floor, ceiling, a lamp and drifting motes */
function roomMeshes(seed) {
  const M = materials(), list = [];
  const D = 5.6, RW = DOOR_W * 1.34, RH = DOOR_H * 1.04, midY = DOOR_Y0 + RH * .5;
  const back = new T.Mesh(new T.PlaneGeometry(RW, RH), M.room);
  back.position.set(0, midY, -D); back.updateMatrixWorld(true); list.push(back);
  const left = new T.Mesh(new T.PlaneGeometry(D, RH), M.room);
  left.position.set(-RW * .5, midY, -D * .5); left.rotation.y = Math.PI / 2; left.updateMatrixWorld(true); list.push(left);
  const right = new T.Mesh(new T.PlaneGeometry(D, RH), M.room);
  right.position.set(RW * .5, midY, -D * .5); right.rotation.y = -Math.PI / 2; right.updateMatrixWorld(true); list.push(right);
  const ceil = new T.Mesh(new T.PlaneGeometry(RW, D), M.room);
  ceil.position.set(0, DOOR_Y0 + RH, -D * .5); ceil.rotation.x = Math.PI / 2; ceil.updateMatrixWorld(true); list.push(ceil);
  const floor = new T.Mesh(new T.PlaneGeometry(RW, D), M.floor);
  floor.position.set(0, DOOR_Y0 + .02, -D * .5); floor.rotation.x = -Math.PI / 2; floor.updateMatrixWorld(true); list.push(floor);
  /* an inner step up into the room */
  list.push(mkBox(RW * .96, .1, .5, M.stone2, 0, DOOR_Y0 + .05, -1.1));
  /* a lantern in the middle of the room */
  const lantern = new T.Mesh(new T.CylinderGeometry(.1, .13, .34, 10), new T.MeshBasicMaterial({ color: 0xffd7a2 }));
  lantern.position.set(0, DOOR_Y0 + RH * .62, -D * .55); lantern.updateMatrixWorld(true); list.push(lantern);
  return list;
}

function torchMeshes() {
  const M = materials();
  const g = new T.Group();
  [-1, 1].forEach(function (s) {
    const px = s * (HALF + .52), py = DOOR_Y0 + DOOR_H * .46;
    const arm = mkBox(.06, .34, .06, M.iron, px, py - .22, .34); g.add(arm.clone());
    const cup = new T.Mesh(new T.CylinderGeometry(.105, .06, .13, 12, 1, true), M.iron);
    cup.position.set(px, py - .06, .34); g.add(cup);
    const core = new T.Mesh(new T.SphereGeometry(.042, 10, 8), new T.MeshBasicMaterial({ color: 0xffe0b0 }));
    core.position.set(px, py, .34); g.add(core);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: tex(haloCanvas()), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: .95 }));
    halo.scale.set(1.9, 1.9, 1); halo.position.set(px, py + .04, .4); g.add(halo);
    const li = new T.PointLight(0xff9a4d, 2.6, 9, 2);
    li.position.set(px, py + .06, .55); g.add(li);
  });
  return g;
}

/* ---------- assemble ---------- */
let SHARED = null;
function shared() {
  if (SHARED) return SHARED;
  const M = materials();
  SHARED = {
    arch: bake(archMeshes()),
    room: bake(roomMeshes(7)),
    leafA: bake(leafMeshes(3, true)),
    leafB: bake(leafMeshes(9, false)),
    torch: torchMeshes()
  };
  /* the inside of the room should read as lit even in shadow, so give the room a glow sprite */
  SHARED.roomGlow = new T.Sprite(new T.SpriteMaterial({ map: tex(haloCanvas()), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55, color: 0xffb070 }));
  SHARED.roomGlow.scale.set(2.2, 2.2, 1); SHARED.roomGlow.position.set(0, DOOR_Y0 + DOOR_H * .6, -2.2);
  return SHARED;
}

/* build one door. returns { root, leaf } where `leaf` is the hinge node the app rotates. */
function build(index) {
  const S = shared();
  const root = new T.Group();
  S.roomGlow.position.set(0, DOOR_Y0 + DOOR_H * .6, -2.2);

  /* static stone arch + room */
  const archG = new T.Group();
  S.arch.forEach(function (m) { archG.add(m.clone()); });
  root.add(archG);
  const roomG = new T.Group();
  S.room.forEach(function (m) { roomG.add(m.clone()); });
  const glow = S.roomGlow.clone();
  roomG.add(glow);
  const roomLamp = new T.PointLight(0xffb066, 0, 16, 2);
  roomLamp.position.set(0, DOOR_Y0 + DOOR_H * .6, -2.3);
  roomG.add(roomLamp);
  root.add(roomG);

  /* left leaf: hinge at x = -HALF */
  const leafL = new T.Group();
  leafL.position.set(-HALF, 0, 0);
  S.leafA.forEach(function (m) { leafL.add(m.clone()); });
  root.add(leafL);

  /* right leaf: mirrored across the door centre so the hinge lands on the right jamb */
  const mirror = new T.Group();
  mirror.scale.x = -1;
  const leafR = new T.Group();
  leafR.position.set(-HALF, 0, 0);
  S.leafB.forEach(function (m) { leafR.add(m.clone()); });
  mirror.add(leafR);
  root.add(mirror);

  /* torches (sprites + emissive cores) */
  root.add(S.torch.clone());

  /* mirror the rotation the app writes on the left leaf onto the right leaf.
     Euler._onChangeCallback fires the instant rotation.y is written, so the two leaves
     stay in sync with the existing animation and no animation code is touched. */
  leafL.rotation._onChangeCallback = function () {
    const a = -leafL.rotation.y;          /* how far the leaf has opened */
    leafR.rotation.y = -a;
    const k = Math.min(1, a / 1.9);
    roomLamp.intensity = k * 2.2;         /* the room lights up as the door opens */
    glow.material.opacity = .18 + k * .62;
  };

  return { root: root, leaf: leafL, roomLamp: roomLamp };
}

window.__KOVIDH_DOORS3D = { build: build, materials: materials, W: DOOR_W, H: DOOR_H, Y0: DOOR_Y0 };
})();
