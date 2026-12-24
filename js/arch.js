// Buildings. Outline and place come from the map; walls, windows and roofs are generated in the local manner.
import { rnd } from './geo.js';
import { LAY, SU, SV, hx, pick, W1, GR, LM, DK, frame, len, at, nor, wall, open, box, sbox, roof, row } from './shape.js';
import { oldStyle, oldBuilding } from './oldtown.js';
export * from './shape.js';
const K = LAY;
const PL = ['#eadfc6', '#eeebe3', '#e5d5a6', '#dcbfae', '#c9d0b8', '#c0cdd2', '#d3b07c', '#dad5c9', '#e7cda9'].map(hx), TIN = ['#b2b6b4', '#9a9f9d', '#a59a91', '#bcbfbd'].map(hx), MT = ['#8a3a32', '#96463a', '#6b4638', '#3c6a54', '#42657f'].map(hx), SL = ['#b3b4ac', '#a4a59e', '#bdbbb1'].map(hx), WD = hx('#a58d74'), BR = hx('#b8714f'), BRK = ['#b8714f', '#a8604a', '#c48a66', '#cdb891'].map(hx);
const dim = c => [c[0]*.68, c[1]*.68, c[2]*.68, c[3]], DOORC = ['#7f9a8c', '#6f8ba0', '#8d6f58', '#9aa0a2', '#7a5146'].map(hx);
export function style(b) {
  const r = i => rnd(b.seed, i, 77), s = { r }; if (b.old) return oldStyle(b, s); let q = r(1), wl, wc;
  if (b.t === 1) { wl = q < .34 ? K.cinder : q < .56 ? K.wood : q < .80 ? K.lime : K.iron; wc = wl === K.wood ? WD : wl === K.iron ? pick(TIN, r(2)) : wl === K.lime ? LM : GR; }
  else if (b.t === 4) { wl = q < .55 ? K.lime : q < .85 ? K.cinder : K.plaster; wc = wl === K.plaster ? PL[1] : wl === K.lime ? LM : GR; }
  else if (b.t === 5) { wl = q < .4 ? K.cinder : q < .75 ? K.iron : K.brick; wc = wl === K.iron ? pick([...MT, ...TIN], r(2)) : wl === K.brick ? pick(BRK, r(7)) : GR; }
  else if (b.t === 6) { wl = K.lime; wc = LM; }
  else { const lim = b.town ? .42 : .27, pl = lim + (b.town ? .36 : .40), br = pl + .10; wl = q < lim ? K.lime : q < pl ? K.plaster : q < br ? K.brick : K.cinder; if (b.t === 2 && wl === K.cinder) wl = K.lime; if (b.t === 3 && wl === K.cinder) wl = K.plaster; wc = wl === K.plaster ? pick(PL, r(2)) : wl === K.brick ? pick(BRK, r(7)) : wl === K.lime ? LM : GR; }
  q = r(3); let rl, rc; const old = b.t === 1 ? .55 : b.t === 4 ? .1 : .38;
  if (b.t === 4) { rl = q < .7 ? K.slate : K.iron; rc = rl === K.slate ? pick(SL, r(4)) : pick(TIN, r(4)); }
  else if (b.t === 5) { rl = K.iron; rc = pick(TIN, r(4)); }
  else if (b.t === 6) { rl = K.tin; rc = hx('#8fa29a'); }
  else if (q < old) { rl = r(5) < .5 ? K.tin : K.iron; rc = pick(TIN, r(4)); } else if (q < old + .28) { rl = K.slate; rc = pick(SL, r(4)); } else if (q < .95) { rl = K.mtile; rc = pick(MT, r(4)); } else { rl = K.clay; rc = hx('#d8a58c'); }
  const P = b.P && b.P[0], arc = b.t === 0 && P && b.F < 3 && (b.front < 2 ? P.hb : P.hl) > 4.1 && (b.front < 2 ? P.hl : P.hb) > 3.1 && r(61) < .27; let pc = W1; if (arc) { pc = pick(CRM, r(63)); if (r(64) < .72 || wl === K.cinder) { wl = K.plaster; wc = pc; } }
  return Object.assign(s, { wl, wc, rl, rc, arc, pc, win: pick([K.wWood, K.wWhite, K.wWhite, K.wOld], r(6)) });
}
const CRM = ['#ead9b2', '#e6d0a0', '#e9dfcb', '#dcc08e', '#e3d2b8', '#e8c9ae'].map(hx), mul = (c, k) => [c[0]*k, c[1]*k, c[2]*k, c[3]], UP = 1.0;     // UP: how much higher a one-storey house with a loggia stands
export const RISE = [.62, .52, .22, 0];
export function dims(b, r) { const F = b.F, t = b.t; return t === 0 ? { fh: F > 1 ? 2.85 : 3.05, H: F*(F > 1 ? 2.85 : 3.05) } : t === 1 ? { fh: 2.3+r(20)*.5, H: 2.3+r(20)*.5 } : t === 2 ? { fh: 2.85, H: F*2.85+.3 } : t === 3 ? { fh: 3.6, H: F*3.6+.2 } : t === 4 ? { fh: 3.5, H: 3.3+r(20) } : t === 5 ? { fh: 5.2, H: 4.8+r(20)*2 } : t === 6 ? { fh: 5, H: 5.5 } : { fh: 3.7, H: 3.8 }; }
export function addBuilding(g, b, W, ox, oz, lod, L, lamps) {
  if (b.old && b.t !== 6) return oldBuilding(g, b, W, ox, oz, lod, L, lamps);
  const S = style(b), r = S.r, D = dims(b, r); let lo = 1e9, hi = -1e9;
  for (const p of b.P) for (const [a, c] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 0]]) { const y = W.ground(p.x + a*p.hl*p.ux - c*p.hb*p.uz, p.z + a*p.hl*p.uz + c*p.hb*p.ux); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const y0 = Math.max(lo + (hi-lo)*.6 + (b.t === 0 ? .3+r(7)*.4 : b.t === 1 || b.t > 3 ? .08 : .45), hi-.25)+(S.arc && b.F === 1 ? UP : 0), base = lo-.6;
  b.P.forEach((p, i) => {
    const f = frame(p, ox, oz); f.gy = lo+(hi-lo)*.5; const F = i && b.t === 0 && p.hl*p.hb < b.P[0].hl*b.P[0].hb*.5 ? 1 : b.F, H = i && F < b.F ? D.fh : D.H, y1 = y0+H, kind = b.t === 6 ? 0 : b.roof;
    for (let s = 0; s < 4; s++) { const h = len(f, s)/2, ar = S.arc && !i && s === b.front; if (!ar) wall(g, f, s, -h, h, y0, y1, 0, S.wl, S.wc); else if (F > 1) wall(g, f, s, -h, h, y0, y0+D.fh, 0, S.wl, S.wc); if (b.t === 1 || lod) wall(g, f, s, -h, h, base, y0, 0, b.t === 1 ? S.wl : K.conc, b.t === 1 ? S.wc : GR); else { wall(g, f, s, -h-.05, h+.05, base, y0, .05, r(8) < .5 ? K.stone : K.conc, r(8) < .5 ? LM : GR); g.face([at(f, s, -h-.05, y0, .05), at(f, s, h+.05, y0, .05), at(f, s, h, y0, 0), at(f, s, -h, y0, 0)], [0, 1, 0], [[0, 0], [h, 0], [h, .03], [0, .03]], K.conc, GR); } }
    const tall = p.hb > 7 ? .7 : 1; let top = roof(g, f, kind, y1, b.t === 1 ? .22 : b.t === 2 ? .35 : .5, RISE[kind]*tall, S.rl, S.rc, S.wl, S.wc, lod);
    ({ 0: house, 1: shed, 2: flats, 3: publik, 4: farm, 5: hall, 6: church, 7: shop })[b.t](g, f, b, S, F, D.fh, y0, y1, i, lod, W, top); if (S.arc && !i) arcade(g, L, f, b, S, F, D.fh, y0, y1, lod, W, ox, oz);
    if (!lod && b.t !== 1 && b.t < 4) bits(g, f, b, S, F, D.fh, y0, y1, i, kind);
  });
}
// the small things that make a wall look lived in: gutters, drainpipes, dishes, air conditioners, gas pipe, outside stairs, washing
const DISH = [-.10, .67, .735], YEL = hx('#d6ab3c'), CLOTH = ['#e8e4da', '#b34a44', '#3f5f8c', '#d8c06a', '#6f8f6a', '#efece6', '#7a5470', '#c97f4e'].map(hx);
const ac = (g, f, s, t, y) => { sbox(g, f, s, t-.40, t+.40, y, y+.55, .06, .34, K.plaster, W1, ''); open(g, f, s, t-.08, y+.05, .46, .45, K.vent, [120, 120, 120, 255], .35); };
function bits(g, f, b, S, F, fh, y0, y1, part, kind) {
  const r = S.r, pc = pick([W1, hx('#8d9496'), hx('#a8583f'), hx('#c9ccca')], r(400)), sides = kind === 3 ? [] : kind === 1 ? [0, 1, 2, 3] : [2, 3], ov = b.t === 2 ? .35 : .5, fr = b.front, L = len(f, fr);
  if (r(401) < .72 && b.t !== 3) for (const s of sides) { const h = len(f, s)/2; sbox(g, f, s, -h-ov, h+ov, y1-.30, y1-.20, ov-.04, ov+.08, K.tin, pc, ''); if (s > 1 && r(402+s) < .8) { const e = r(404+s) < .5 ? 1 : -1, t = e*(h-.12); sbox(g, f, s, t-.045, t+.045, y0-.35, y1-.62, .03, .12, K.tin, pc, 'td'); g.face([at(f, s, t-.045, y1-.62, .12), at(f, s, t+.045, y1-.62, .12), at(f, s, t+.045, y1-.28, ov), at(f, s, t-.045, y1-.28, ov)], nor(f, s), [[0, 0], [.1, 0], [.1, .3], [0, .3]], K.tin, pc); } }
  if (part) return;
  for (let s = 0; s < 4; s++) { const n = nor(f, s); if (n[2] < .25 || r(410+s) > (b.t === 0 ? .34 : .8)) continue; const m = b.t === 2 ? 1+(r(411)*4|0) : 1; for (let q = 0; q < m; q++) { const h = len(f, s)/2, t = (r(412+q)-.5)*1.5*h, y = y1-(b.t === 2 ? .3+((r(420+q)*F)|0)*fh : .55), c = at(f, s, t, y, .42), u = [1, 0, .136], v = [-.0998, -.742, .663], R = .40; const P = [], U = []; for (let i = 0; i < 9; i++) { const a = i/9*6.28318, x = Math.cos(a)*R, z = Math.sin(a)*R; P.push([c[0]+u[0]*x+v[0]*z, c[1]+u[1]*x-v[1]*z, c[2]+u[2]*x-v[2]*z]); U.push([x*.4, z*.4]); } g.face(P, DISH, U, K.plaster, hx('#d9dad6')); g.face(P, DISH.map(e => -e), U, K.plaster, hx('#a7a9a6')); sbox(g, f, s, t-.02, t+.02, y-.05, y, 0, .4, K.tin, GR, ''); } }
  if (b.t === 0 && r(430) < .2) ac(g, f, fr ^ 1, (r(431)-.5)*L*.6, y0+(F-1)*fh+1.9);
  if (b.t === 0 && b.F < 3 && !S.arc && r(432) < .42) { const y = y0+2.52, t0 = -L/2+.1, t1 = L/2-.1; sbox(g, f, fr, t0, t1, y, y+.045, .02, .065, K.plaster, YEL, ''); sbox(g, f, fr, t0, t0+.045, y0-.4, y, .02, .065, K.plaster, YEL, 'td'); sbox(g, f, fr, t0+.15, t0+.55, y0+1.2, y0+1.65, .02, .2, K.plaster, hx('#c9c6bb'), ''); }
  if (b.t === 0 && F === 2 && L > 6 && (S.mode ?? 1) >= .62 && r(440) < .4) {    // stairs outside to the upper floor
    const s = (fr & 2) ^ 2 | (r(441) < .5 ? 0 : 1), l = len(f, s), n = 14; if (l > 6.2) { const e = r(442) < .5 ? 1 : -1, tt = e*(l/2-1.0), y2 = y0+fh, rs = y2-(y0-.35), run = Math.min(l-2.4, 4.4), w = 1.15; sbox(g, f, s, tt-.8, tt+.8, y2-.14, y2, 0, w, K.conc, GR, ''); open(g, f, s, tt, y2, .95, 2.05, K.dWood, W1, .035); for (let i = 0; i < n; i++) { const a = tt-e*(.8+run*i/n), c = tt-e*(.8+run*(i+1)/n), y = y2-rs*(i+1)/n; sbox(g, f, s, Math.min(a, c), Math.max(a, c), y-.34, y, 0, w, K.conc, GR, 'd'); }
      for (let i = 0; i <= 5; i++) { const t = tt-e*(.8+run*i/5), y = y2-rs*i/5; sbox(g, f, s, t-.02, t+.02, y, y+.92, w-.06, w-.02, K.tin, pc, 'td'); } const q0 = tt-e*.8, q1 = tt-e*(.8+run); for (const o of [w-.02, w-.06]) g.face([at(f, s, q0, y2+.88, o), at(f, s, q1, y2-rs+.88, o), at(f, s, q1, y2-rs+.94, o), at(f, s, q0, y2+.94, o)], nor(f, s).map(k => o < w-.03 ? -k : k), [[0, 0], [1, 0], [1, .1], [0, .1]], K.tin, pc); sbox(g, f, s, tt-.8, tt+.8, y2+.88, y2+.94, w-.06, w-.02, K.tin, pc, ''); }
  }
  if (b.t === 2) for (const s of [2, 3]) { const l = len(f, s), n = Math.max(Math.floor(l/3.05), 1), st = l/n; for (let q = 1; q < F; q++) for (let i = 0; i < n; i++) { const t = -l/2+st*(i+.5), y = y0+q*fh, bal = i % 4 === (s === fr ? 1 : 2), k = 500+q*37+i*11+s*5; if (!bal) { if (r(k) < .13) ac(g, f, s, t+st*.42, y+.35); continue; } if (r(85+i*3+q) < .45 || r(k) > .5) continue; let u = t-1.3; for (let c = 0; c < 6 && u < t+1.1; c++) { const w = .28+r(k+c+1)*.5; wall(g, f, s, u, u+w, y+1.05-.35-r(k+c+9)*.6, y+1.32, 1.24, K.plaster, pick(CLOTH, r(k+c+17))); u += w+.05; } } }
  if (b.t === 3) for (const s of [0, 1, 2, 3]) if (r(450+s) < .5) ac(g, f, s, (r(455+s)-.5)*len(f, s)*.7, y0+(F-1)*fh+.25);
}
function house(g, f, b, S, F, fh, y0, y1, part, lod) {
  const r = S.r, o = { r, k: part*40, lod }; const fr = b.front, arc = S.arc && !part, mode = part ? 1 : arc ? 0 : F > 1 && len(f, fr) > 6 ? r(30) : 1; if (!part) S.mode = mode;
  for (let s = 0; s < 4; s++) {
    const L = len(f, s), n = Math.floor((L-.7)/2.6); if (n < 1) continue;
    for (let q = 0; q < F; q++) {
      const y = y0+q*fh; if (s === fr && (q === 1 || arc && F === 1) && mode < .62) continue;
      const door = s === fr && q === 0 && !part ? (r(31)*n|0) : -1; row(g, f, s, n, L, y+.92, 1.12, 1.42, S.win, Object.assign(o, { skip: i => i === door || (s !== fr && r(200+s*20+q*9+i) < .34) || (q === 0 && F > 1 && r(300+s*20+i) < .25) }));
      if (door >= 0) { const t = -L/2 + L/n*(door+.5); open(g, f, s, t, y, 1.05, 2.12, r(32) < .5 ? K.dWood : K.dMetal, r(32) < .5 ? W1 : pick(DOORC, r(33)), .035); if (!lod) for (let e = 0; e < 3; e++) sbox(g, f, s, t-.85, t+.85, y0-.18*(e+1)-(e === 2 ? .5 : 0), y0-.18*e-.02, 0, .32*(e+1), K.conc, GR, 'd'); }
    }
  }
  if (mode < .62 && !arc) {
    const L = len(f, fr), y = y0+fh, w = L*.96;
    if (mode < .34) { open(g, f, fr, 0, y+.85, w, 1.65, K.veranda, W1, .06, Math.max(Math.round(w/3.4), 1)); wall(g, f, fr, -w/2, w/2, y, y+.85, .06, K.wood, pick([WD, W1, hx('#9db3a8'), hx('#b7a58a')], r(35))); if (!lod) sbox(g, f, fr, -w/2, w/2, y+.82, y+.9, 0, .12, K.wood, W1, ''); }
    else {
      const d = 1.45, wc = pick([W1, WD, hx('#a9bcc4')], r(36)); row(g, f, fr, Math.max(Math.floor((L-.7)/2.6), 1), L, y+.5, 1.1, 1.75, S.win, Object.assign(o, { skip: null })); sbox(g, f, fr, -w/2, w/2, y-.16, y, 0, d, K.conc, GR, ''); const n = Math.max(Math.round(w/2.7), 2);
      sbox(g, f, fr, -w/2, w/2, y1-.12, y1+.06, .3, d+.12, K.wood, wc, ''); for (let i = 0; i <= n; i++) { const t = -w/2+.08+(w-.16)*i/n; sbox(g, f, fr, t-.07, t+.07, y, y1-.1, d-.16, d-.02, K.wood, wc, 'td'); sbox(g, f, fr, t-.09, t+.09, y0-1.6, y-.16, d-.2, d, K.conc, GR, 'td'); }
      for (const h of lod ? [.5, .95] : [.12, .95]) sbox(g, f, fr, -w/2, w/2, y+h-.04, y+h+.03, d-.12, d-.05, K.wood, wc, ''); if (!lod) { const m = Math.round(w/.16); for (let i = 1; i < m; i++) { const t = -w/2 + w*i/m; wall(g, f, fr, t-.025, t+.025, y+.14, y+.93, d-.07, K.wood, wc); } }
    }
  }
  if (!lod && !part && r(40) < .55) { const a = (r(41)-.5)*f.hl, q = .24; box(g, f, a-q, a+q, y1, y1+f.hb*.5+1.1, f.hb*.3-q, f.hb*.3+q, K.brick, BR, 'd'); }
}
// the big village houses of Kiziqi: a loggia with round arches on columns and a pierced parapet along the street, on a high base or on the upper floor (photos 344, 402)
function arcade(g, G, f, b, S, F, fh, y0, y1, lod, W, ox, oz) {
  const r = S.r, s = b.front, N = nor(f, s), l = len(f, s), h = l/2, ya = F > 1 ? y0+fh : y0, D = Math.min(1.9, (s < 2 ? f.hl : f.hb)*.5), n = Math.max(Math.round(l/(2.15+r(62)*.55)), 3), st = l/n, cw = .36, R = (st-cw)/2, top = y1-.24, ky = Math.min(1, (top-ya-1.6)/R), ys = top-R*ky, k = lod ? 4 : 9, pc = S.pc, dk = mul(S.wc, .82), al = s < 2 ? f.d(0, 0, 1) : f.d(1, 0, 0), T = i => -h+st*(i+.5), P = K.plaster, u = SU[P], pierced = r(65) < .7, round = r(66) < .6;
  const q = (v, nn, c, la = P) => g.face(v.map(e => at(f, s, ...e)), nn, v.map(e => [e[0]*SU[la], -e[1]*SV[la]]), la, c), door = r(31)*n|0;
  wall(g, f, s, -h, h, ya, y1, -D, S.wl, dk); for (const [y, m, c] of [[ya, 1, mul(GR, .9)], [y1-.03, -1, mul(W1, .66)]]) g.face([at(f, s, -h, y, -D), at(f, s, h, y, -D), at(f, s, h, y, 0), at(f, s, -h, y, 0)], [0, m, 0], [[-h*.33, 0], [h*.33, 0], [h*.33, D*.33], [-h*.33, D*.33]], m > 0 ? K.conc : P, c);
  for (const e of [-1, 1]) g.face([at(f, s, e*h, ya, -D), at(f, s, e*h, ya, 0), at(f, s, e*h, y1, 0), at(f, s, e*h, y1, -D)], al.map(v => -e*v), [[0, -ya*SV[S.wl]], [D*SU[S.wl], -ya*SV[S.wl]], [D*SU[S.wl], -y1*SV[S.wl]], [0, -y1*SV[S.wl]]], S.wl, dk);
  for (let i = 0; i < n; i++) {
    const c = T(i), p = Array.from({ length: k+1 }, (_, j) => { const a = Math.PI*(1-j/k); return [c+Math.cos(a)*R, ys+Math.sin(a)*R*ky, a]; }); for (let j = 0; j < k; j++) { const [x, y] = p[j], [x2, y2] = p[j+1], a = (p[j][2]+p[j+1][2])/2; q([[x, y, 0], [x2, y2, 0], [x2, y1, 0], [x, y1, 0]], N, pc); if (!lod) q([[x, y, 0], [x2, y2, 0], [x2, y2, -.3], [x, y, -.3]], [-al[0]*Math.cos(a), -Math.sin(a), -al[2]*Math.cos(a)], mul(pc, .9)); }
    if (i === door) open(g, f, s, c, ya, 1.05, 2.15, r(32) < .6 ? K.dWood : K.dMetal, W1, -D+.03); else if (r(67+i) < .82) open(g, f, s, c, ya+.85, 1.15, 1.45, S.win, [255, 255, 255, 1+(r(80+i)*254|0)], -D+.03);
    if (F > 1 || i !== door) { const a = c-R-.02, e = c+R+.02; if (pierced) G.face([at(f, s, a, ya+.06, -.14), at(f, s, e, ya+.06, -.14), at(f, s, e, ya+.82, -.14), at(f, s, a, ya+.82, -.14)], N, [[0, 1], [Math.round((e-a)/.72), 1], [Math.round((e-a)/.72), 0], [0, 0]], 9, pc); else wall(g, f, s, a, e, ya, ya+.82, -.08, P, pc); if (!lod) sbox(g, f, s, a, e, ya+.80, ya+.90, -.24, 0, P, pc, 'lr'); }
    if (F === 1 && i !== door && i % 2 === (door+1) % 2) open(g, f, s, c, y0-.82, .75, .5, K.vent, [150, 150, 150, 255], .08);
  }
  for (let i = 0; i <= n; i++) {
    const t = -h+st*i, a = Math.max(-h, t-cw/2), e = Math.min(h, t+cw/2); q([[a, ys, 0], [e, ys, 0], [e, y1, 0], [a, y1, 0]], N, pc); if (lod || !round || i === 0 || i === n) sbox(g, f, s, a, e, ya, ys, -.32, 0, P, pc, 'td');
    else { sbox(g, f, s, a, e, ya, ya+.92, -.32, 0, P, pc, 'd'); for (let j = 0; j < 8; j++) { const A = j*Math.PI/4, B = A+Math.PI/4, m = A+Math.PI/8, w = .135; q([[t+Math.cos(A)*w, ya+.92, -.16+Math.sin(A)*w], [t+Math.cos(B)*w, ya+.92, -.16+Math.sin(B)*w], [t+Math.cos(B)*w*.9, ys-.12, -.16+Math.sin(B)*w*.9], [t+Math.cos(A)*w*.9, ys-.12, -.16+Math.sin(A)*w*.9]], [al[0]*Math.cos(m)+N[0]*Math.sin(m), 0, al[2]*Math.cos(m)+N[2]*Math.sin(m)], pc); } }
    if (!lod) sbox(g, f, s, a-.04, e+.04, ys-.13, ys+.03, -.35, .045, P, pc);
  }
  sbox(g, f, s, -h-.03, h+.03, ya-.16, ya+.02, 0, .07, K.conc, W1, 'b'); if (!lod) sbox(g, f, s, -h-.04, h+.04, y1-.13, y1, 0, .10, P, pc, 'b');
  if (F === 1) {                                 // steps along the wall up to the open bay
    const t = T(door), c = at(f, s, t, 0, 1), gl = Math.min(W.ground(c[0]+ox, c[2]+oz), ya-.3), m = Math.min(Math.max(Math.ceil((ya-gl)/.17), 2), 14), e = door < n/2 ? 1 : -1, w = 1.12; sbox(g, f, s, t-.62, t+.62, gl-.5, ya+.01, .07, w, K.conc, GR, 'd');
    for (let i = 0; i+1 < m; i++) { const A = t+e*(.62+.28*i), B = A+e*.28; sbox(g, f, s, Math.min(A, B), Math.max(A, B), gl-.5, ya-(ya-gl)*(i+1)/m, .07, w, K.conc, GR, 'd'); }
  }
}
function shed(g, f, b, S, F, fh, y0, y1, part, lod) { if (part) return; const s = b.front, L = len(f, s), r = S.r, w = Math.min(L*.6, r(30) < .35 ? 2.4 : 1.0); open(g, f, s, (r(31)-.5)*(L-w)*.8, y0-.05, w, Math.min(2.05, y1-y0-.15), w > 1.5 ? K.barn : r(32) < .5 ? K.dMetal : K.dWood, w > 1.5 ? dim(pick(DOORC, r(33))) : pick(DOORC, r(33))); if (L > 4.5 && r(34) < .5) open(g, f, s ^ 1, 0, y0+1.1, .8, .7, K.vent, W1); }
function flats(g, f, b, S, F, fh, y0, y1, part, lod) {
  const r = S.r, o = { r, k: 0, lod };
  for (let s = 0; s < 4; s++) { const L = len(f, s), n = Math.max(Math.floor(L/3.05), 1), st = L/n; if (s < 2 && r(50+s) < .5) continue;
    for (let q = 0; q < F; q++) for (let i = 0; i < n; i++) { const t = -L/2+st*(i+.5), y = y0+q*fh, bal = s > 1 && i % 4 === (s === b.front ? 1 : 2) && q > 0, ent = s === b.front && q === 0 && i % 6 === 2;
      if (ent) { open(g, f, s, t, y-.3, 1.5, 2.35, K.dMetal, pick(DOORC, r(60+i))); if (!lod) sbox(g, f, s, t-1.2, t+1.2, y+2.25, y+2.4, 0, 1.2, K.conc, GR, ''); continue; }
      open(g, f, s, t, y+.85, bal ? 2.0 : 1.45, 1.5, pick([K.wWood, K.wWhite, K.wWhite], r(70+q*31+i*7+s)), [255, 255, 255, 1+(r(90+q*17+i*5+s*3)*254|0)]);
      if (bal) { const c = pick(PL, r(80+i+q*5)), gl = r(85+i*3+q) < .45; sbox(g, f, s, t-1.45, t+1.45, y-.14, y, 0, 1.15, K.conc, GR, ''); sbox(g, f, s, t-1.45, t+1.45, y, y+1.0, 1.05, 1.15, K.plaster, c, 'd'); if (gl) { open(g, f, s, t, y+1.0, 2.9, 1.5, K.veranda, W1, 1.12); sbox(g, f, s, t-1.45, t-1.38, y, y+2.5, 0, 1.12, K.plaster, c, 'td'); sbox(g, f, s, t+1.38, t+1.45, y, y+2.5, 0, 1.12, K.plaster, c, 'td'); } } } }
}
function publik(g, f, b, S, F, fh, y0, y1, part, lod) { const r = S.r, o = { r, k: 0, lod }; for (let s = 0; s < 4; s++) { const L = len(f, s), n = Math.floor((L-1)/3.1); if (n < 1) continue; const m = s === b.front && !part ? n>>1 : -1; for (let q = 0; q < F; q++) row(g, f, s, n, L, y0+q*fh+.95, 1.65, 1.95, S.win === K.wOld ? K.wWood : S.win, Object.assign(o, { skip: i => q === 0 && i === m })); if (m >= 0) { const t = -L/2+L/n*(m+.5); open(g, f, s, t, y0, 1.9, 2.75, K.dWood, W1); if (!lod) { sbox(g, f, s, t-1.9, t+1.9, y0+2.95, y0+3.15, 0, 1.7, K.conc, GR, ''); for (let e = 0; e < 3; e++) sbox(g, f, s, t-1.9, t+1.9, y0-.16*(e+1)-(e === 2 ? .7 : 0), y0-.16*e-.01, 0, 1.2+.32*e, K.conc, GR, 'd'); } } } }
function farm(g, f, b, S, F, fh, y0, y1, part, lod) { const r = S.r, o = { r, k: 0, lod: 1 }; for (const s of [2, 3]) { const L = len(f, s), n = Math.max(Math.floor(L/4.2), 1); row(g, f, s, n, L, y1-1.35, 1.0, .75, K.vent, Object.assign(o, { skip: i => r(100+i+s*30) < .15 })); } for (const s of [0, 1]) if (len(f, s) > 4.5) open(g, f, s, 0, y0-.1, 2.9, 2.7, K.barn, dim(pick([W1, WD, GR], r(33)))); }
function hall(g, f, b, S, F, fh, y0, y1, part, lod) { const r = S.r, o = { r, k: 0, lod: 1 }; for (let s = 0; s < 4; s++) { const L = len(f, s); if (s === b.front && L > 5) open(g, f, s, 0, y0-.1, 3.8, Math.min(3.8, y1-y0-.6), K.barn, dim(pick(DOORC, r(33)))); else if (L > 6) row(g, f, s, Math.floor(L/4.5), L, y1-1.7, 1.9, 1.0, K.vent, Object.assign(o, { skip: null })); } }
function shop(g, f, b, S, F, fh, y0, y1, part, lod) { const s = b.front, L = len(f, s), n = Math.max(Math.floor(L/3.4), 1), d = n>>1; for (let i = 0; i < n; i++) { const t = -L/2+L/n*(i+.5); i === d ? open(g, f, s, t, y0, 1.6, 2.4, K.dMetal, DOORC[3]) : open(g, f, s, t, y0+.5, 2.7, 2.0, K.shop, W1); } sbox(g, f, s, -L/2, L/2, y0+2.75, y0+2.9, 0, 1.0, K.tin, pick(MT, S.r(5)), ''); }
function church(g, f, b, S, F, fh, y0, y1, part, lod, W, top) {
  if (part) return; const hb = Math.min(f.hb, f.hl), R = Math.max(hb*.52, 1.3), h = hb*1.25+1.2, n = 12, yb = y1, c = f.w(0, 0, 0), l = K.lime, ring = (r0, y, i) => [c[0]+Math.cos(i/n*2*Math.PI)*r0, y, c[2]+Math.sin(i/n*2*Math.PI)*r0];
  for (let i = 0; i < n; i++) { const a = (i+.5)/n*2*Math.PI, m = [Math.cos(a), 0, Math.sin(a)], w = 2*R*Math.sin(Math.PI/n); g.face([ring(R, yb, i), ring(R, yb, i+1), ring(R, yb+h, i+1), ring(R, yb+h, i)], m, [[i*w*.6, -yb*.6], [(i+1)*w*.6, -yb*.6], [(i+1)*w*.6, -(yb+h)*.6], [i*w*.6, -(yb+h)*.6]], l, S.wc); if (i % 3 === 0) { const q = (e, y, o) => [c[0]+m[0]*(R*Math.cos(Math.PI/n)+o)-m[2]*e, y, c[2]+m[2]*(R*Math.cos(Math.PI/n)+o)+m[0]*e]; g.face([q(-.16, yb+h*.4, .03), q(.16, yb+h*.4, .03), q(.16, yb+h*.85, .03), q(-.16, yb+h*.85, .03)], m, [[.3, .6], [.35, .6], [.35, .3], [.3, .3]], K.shop, W1); }
    const RR = R*1.16, hc = R*1.75, k = 1/Math.hypot(hc, RR); g.face([ring(R*.96, yb+h, i), ring(R*.96, yb+h, i+1), ring(RR, yb+h, i+1), ring(RR, yb+h, i)], [0, -1, 0], [[i*.3, 0], [i*.3+.3, 0], [i*.3+.3, .2], [i*.3, .2]], K.conc, LM); g.face([ring(RR, yb+h-.02, i), ring(RR, yb+h-.02, i+1), ring(RR, yb+h+.10, i+1), ring(RR, yb+h+.10, i)], m, [[i*.3, 0], [i*.3+.3, 0], [i*.3+.3, .05], [i*.3, .05]], S.rl, S.rc); g.face([ring(RR, yb+h+.10, i), ring(RR, yb+h+.10, i+1), [c[0], yb+h+hc, c[2]]], [m[0]*hc*k, RR*k, m[2]*hc*k], [[i*.3, 0], [i*.3+.3, 0], [i*.3+.15, -hc*.25]], S.rl, S.rc); }
  const t = yb+h+R*1.75; box(g, f, -.04, .04, t-.1, t+1.1, -.04, .04, K.tin, hx('#e8d28a'), 'd'); box(g, f, -.04, .04, t+.62, t+.70, -.28, .28, K.tin, hx('#e8d28a'), '');
  for (const s of [2, 3]) for (const q of [-.55, .55]) open(g, f, s, q*f.hl, y0+1.7, .42, 1.7, K.shop, W1); const s = f.hl >= f.hb ? 1 : 3; open(g, f, s, 0, y0-.05, 1.3, 2.3, K.dWood, W1);
}
// Same building seen from far away: a plain block with the right roof and colours.
const AV = [[1, .98, .94], [.98, .62, .50], [1.02, .92, .72], [.62, .62, .60], [.8, .8, .8], [1, .8, .7], [.62, .63, .60], [.55, .55, .54], [.55, .48, .40], [.7, .68, .62], [.75, .75, .75], [.72, .71, .69], [.70, .69, .66], [.80, .74, .66], [.7, .7, .7], [.7, .7, .7], [.80, .76, .72], [.7, .7, .7], [.7, .7, .7]];
export function farBuilding(o, b, W, ox, oz, ti) {
  const S = style(b), D = dims(b, S.r), wc = AV[S.wl].map((k, i) => Math.min(S.wc[i]*k, 255)), rc = AV[S.rl].map((k, i) => Math.min(S.rc[i]*k, 255));
  const put = (v, n, c) => { const k = o.P.length/3; for (const e of v) { o.P.push(...e); o.N.push(n[0]*127, n[1]*127, n[2]*127, 0); o.C.push(c[0], c[1], c[2], 255); o.T.push(...ti); } const [a, q, d] = v, e = [q[0]-a[0], q[1]-a[1], q[2]-a[2]], f = [d[0]-a[0], d[1]-a[1], d[2]-a[2]], w = (e[1]*f[2]-e[2]*f[1])*n[0] + (e[2]*f[0]-e[0]*f[2])*n[1] + (e[0]*f[1]-e[1]*f[0])*n[2]; for (let i = 2; i < v.length; i++) w > 0 ? o.I.push(k, k+i-1, k+i) : o.I.push(k, k+i, k+i-1); };
  b.P.forEach((p, i) => {
    if (i > 2) return; const f = frame(p, ox, oz), g = W.ground(p.x, p.z), y1 = g+.3+(S.arc && b.F === 1 ? UP : 0)+(b.old && b.t !== 1 ? (i ? Math.max(b.F-1, 1) : b.F)*2.95+.4 : i && b.t === 0 ? D.fh : D.H), y0 = g-2.5, h = p.hl, d = p.hb, kind = b.roof === 3 && b.t !== 6 && !b.old ? 3 : b.t === 6 ? 0 : b.old && b.roof === 3 ? 1 : b.roof, q = RISE[kind]*(d > 7 ? .7 : 1)*(b.old ? .8 : 1), yr = y1+d*q, k = 1/Math.hypot(1, q), r = kind === 1 ? Math.max(h-d, 0) : h;
    for (let s = 0; s < 4; s++) { const l = len(f, s)/2; put([at(f, s, -l, y0, 0), at(f, s, l, y0, 0), at(f, s, l, y1, 0), at(f, s, -l, y1, 0)], nor(f, s), wc); }
    if (kind === 3 || kind === 2) put([f.w(-h, y1, -d), f.w(h, y1, -d), f.w(h, y1, d), f.w(-h, y1, d)], [0, 1, 0], kind === 3 ? [120, 119, 115] : rc);
    else for (const s of [1, -1]) { put([f.w(-h-.3, y1, s*(d+.3)), f.w(h+.3, y1, s*(d+.3)), f.w(r, yr, 0), f.w(-r, yr, 0)], f.d(0, k, s*q*k), rc); put([f.w(s*h, y1, -d), f.w(s*h, y1, d), f.w(s*r, yr, 0)], kind === 1 ? f.d(s*q*k, k, 0) : f.d(s, 0, 0), kind === 1 ? rc : wc); }
    if (b.t === 6 && !i) { const R = d*.52, hh = d*1.25+1.2; for (let s = 0; s < 6; s++) { const a = s/6*2*Math.PI, e = (s+1)/6*2*Math.PI, m = (a+e)/2, c = f.w(0, 0, 0), z = (t, y) => [c[0]+Math.cos(t)*R, y, c[2]+Math.sin(t)*R]; put([z(a, y1), z(e, y1), z(e, y1+hh), z(a, y1+hh)], [Math.cos(m), 0, Math.sin(m)], wc); put([z(a, y1+hh), z(e, y1+hh), [c[0], y1+hh+R*1.75, c[2]]], [Math.cos(m)*.86, .5, Math.sin(m)*.86], rc); } }
  });
}
