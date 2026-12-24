// The basic shapes and colours that every generated building is made of.
export const LAY = { plaster: 0, brick: 1, lime: 2, cinder: 3, iron: 4, clay: 5, slate: 6, conc: 7, wood: 8, stone: 9, mtile: 10, tin: 11, rubble: 12, band: 13, rock: 14, cobble: 15, thin: 16, granite: 17, pave: 18, wWood: 19, wWhite: 20, wOld: 21, veranda: 22, shop: 23, vent: 24, dWood: 25, dMetal: 26, gate: 27, barn: 28, glass: 29, river: 30 };
const K = LAY; export const SU = [.45, 1.04, .625, .625, .37, .4, .42, .33, .5, .62, .42, .25, .5, .5, .16, .5, .89, .55, .5], SV = [.45, 1.04, .625, .625, .37, .4, .22, .33, .5, .62, .36, .25, .5, .5, .16, .5, .89, .55, .5];  // pictures per metre: a brick row is 8 cm, a stone row 20 cm
SU[30] = SV[30] = .5;      // river stones of the city wall: the picture covers 2 x 2 m
export const hx = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16), 255];
export const pick = (a, r) => a[Math.min(r*a.length|0, a.length-1)];
export const W1 = hx('#ffffff'), GR = hx('#b9b9b4'), LM = hx('#dcdad4'), DK = hx('#6d5a48');
// windows, sills, gutters, thin trims and crumbs: seen, but too small to throw a shadow worth its price
const small = (v, l) => {
  if (l > 18 && l < 27) return true; let X = 0, Y = 0, Z = 0, m = 0, lo = 1e9, hi = -1e9; for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i+1) % v.length]; X += (a[1]-b[1])*(a[2]+b[2]); Y += (a[2]-b[2])*(a[0]+b[0]); Z += (a[0]-b[0])*(a[1]+b[1]); m = Math.max(m, (a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2); if (a[1] < lo) lo = a[1]; if (a[1] > hi) hi = a[1]; }
  const A = Math.hypot(X, Y, Z)/2; return A < .05 || (A/Math.sqrt(m) < .16 && hi-lo < 1);
};
export class Geo {
  constructor() { this.J = []; this.P = []; this.N = []; this.U = []; this.C = []; this.L = []; this.I = []; this.n = 0; }
  face(v, n, uv, l, c, al) {                     // convex polygon, any winding: turned to face along n; al = own fourth value for every corner
    const [a, b, d] = [v[0], v[1], v[2]], e = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], f = [d[0]-a[0], d[1]-a[1], d[2]-a[2]], k = (e[1]*f[2]-e[2]*f[1])*n[0] + (e[2]*f[0]-e[0]*f[2])*n[1] + (e[0]*f[1]-e[1]*f[0])*n[2], o = this.n;
    for (let i = 0; i < v.length; i++) { this.P.push(v[i][0], v[i][1], v[i][2]); this.N.push(n[0]*127, n[1]*127, n[2]*127, 0); this.U.push(uv[i][0], uv[i][1]); this.C.push(c[0], c[1], c[2], al ? al[i] : c[3]); this.L.push(l); }
    if (small(v, l)) this.J.push(this.I.length, (v.length-2)*3); for (let i = 2; i < v.length; i++) k > 0 ? this.I.push(o, o+i-1, o+i) : this.I.push(o, o+i, o+i-1); this.n += v.length;
  }
  pack() { return { P: new Float32Array(this.P), N: new Int8Array(this.N), U: new Float32Array(this.U), C: new Uint8Array(this.C), L: new Uint8Array(this.L), I: this.n > 65535 ? new Uint32Array(this.order()) : new Uint16Array(this.order()), ns: this.ns }; }
  order() { const a = [], b = [], I = this.I, J = this.J; let p = 0; for (let j = 0; j < J.length; j += 2) { for (; p < J[j]; p++) a.push(I[p]); for (const e = p+J[j+1]; p < e; p++) b.push(I[p]); } for (; p < I.length; p++) a.push(I[p]); this.ns = a.length; for (const v of b) a.push(v); return a; }      // small parts last: the first ns indices are enough for the shadows
}
export const frame = (p, ox, oz) => ({ hl: p.hl, hb: p.hb, w: (a, y, b) => [p.x-ox + a*p.ux - b*p.uz, y, p.z-oz + a*p.uz + b*p.ux], d: (a, y, b) => [a*p.ux - b*p.uz, y, a*p.uz + b*p.ux] });
export const len = (f, s) => s < 2 ? 2*f.hb : 2*f.hl, at = (f, s, t, y, o) => s === 0 ? f.w(f.hl+o, y, t) : s === 1 ? f.w(-f.hl-o, y, t) : s === 2 ? f.w(t, y, f.hb+o) : f.w(t, y, -f.hb-o), nor = (f, s) => s === 0 ? f.d(1, 0, 0) : s === 1 ? f.d(-1, 0, 0) : s === 2 ? f.d(0, 0, 1) : f.d(0, 0, -1);
export const hi8 = h => h < 0 ? 0 : h > 21 ? 252 : h*12|0;   // metres above the ground -> fourth colour value
export const wall = (g, f, s, t0, t1, y0, y1, o, l, c) => { const a = f.gy === undefined ? null : [hi8(y0-f.gy), hi8(y0-f.gy), hi8(y1-f.gy), hi8(y1-f.gy)]; g.face([at(f, s, t0, y0, o), at(f, s, t1, y0, o), at(f, s, t1, y1, o), at(f, s, t0, y1, o)], nor(f, s), [[t0*SU[l], -y0*SV[l]], [t1*SU[l], -y0*SV[l]], [t1*SU[l], -y1*SV[l]], [t0*SU[l], -y1*SV[l]]], l, c, a); };
export const open = (g, f, s, t, y, w, h, l, c, o = .03, rep = 1) => g.face([at(f, s, t-w/2, y, o), at(f, s, t+w/2, y, o), at(f, s, t+w/2, y+h, o), at(f, s, t-w/2, y+h, o)], nor(f, s), [[0, 1], [rep, 1], [rep, 0], [0, 0]], l, c);
export function box(g, f, a0, a1, y0, y1, b0, b1, l, c, skip = '') {
  const u = SU[l], v = SV[l], q = (n, p, k) => { if (!skip.includes(k)) g.face(p.map(e => f.w(...e)), f.d(...n), p.map(e => n[0] ? [e[2]*u, -e[1]*v] : n[1] ? [e[0]*u, e[2]*v] : [e[0]*u, -e[1]*v]), l, c); };
  q([1, 0, 0], [[a1, y0, b0], [a1, y0, b1], [a1, y1, b1], [a1, y1, b0]], 'r'); q([-1, 0, 0], [[a0, y0, b0], [a0, y0, b1], [a0, y1, b1], [a0, y1, b0]], 'l'); q([0, 0, 1], [[a0, y0, b1], [a1, y0, b1], [a1, y1, b1], [a0, y1, b1]], 'f'); q([0, 0, -1], [[a0, y0, b0], [a1, y0, b0], [a1, y1, b0], [a0, y1, b0]], 'b'); q([0, 1, 0], [[a0, y1, b0], [a1, y1, b0], [a1, y1, b1], [a0, y1, b1]], 't'); q([0, -1, 0], [[a0, y0, b0], [a1, y0, b0], [a1, y0, b1], [a0, y0, b1]], 'd');
}
export function sbox(g, f, s, t0, t1, y0, y1, o0, o1, l, c, skip) { s === 0 ? box(g, f, f.hl+o0, f.hl+o1, y0, y1, t0, t1, l, c, skip) : s === 1 ? box(g, f, -f.hl-o1, -f.hl-o0, y0, y1, t0, t1, l, c, skip) : s === 2 ? box(g, f, t0, t1, y0, y1, f.hb+o0, f.hb+o1, l, c, skip) : box(g, f, t0, t1, y0, y1, -f.hb-o1, -f.hb-o0, l, c, skip); }
export function roof(g, f, kind, y, o, p, l, c, wl, wc, lod) {      // y = top of the walls, o = overhang, p = rise per metre
  const L = f.hl+o, B = f.hb+o, k = 1/Math.hypot(1, p), ye = y - o*p + .05, sl = B/k, up = (a, b) => f.d(a*p*k, k, b*p*k), U = SU[l], V = SV[l];
  if (kind === 3) {
    g.face([f.w(-f.hl, y+.06, -f.hb), f.w(f.hl, y+.06, -f.hb), f.w(f.hl, y+.06, f.hb), f.w(-f.hl, y+.06, f.hb)], [0, 1, 0], [[-f.hl*.33, -f.hb*.33], [f.hl*.33, -f.hb*.33], [f.hl*.33, f.hb*.33], [-f.hl*.33, f.hb*.33]], K.conc, hx('#8b8a86'));
    for (let s = 0; s < 4; s++) { const h = len(f, s)/2; wall(g, f, s, -h, h, y, y+.5, .02, wl, wc); g.face([at(f, s, -h, y, -.16), at(f, s, h, y, -.16), at(f, s, h, y+.5, -.16), at(f, s, -h, y+.5, -.16)], nor(f, s).map(e => -e), [[0, 0], [h, 0], [h, .2], [0, .2]], K.conc, GR); g.face([at(f, s, -h, y+.5, .05), at(f, s, h, y+.5, .05), at(f, s, h, y+.5, -.16), at(f, s, -h, y+.5, -.16)], [0, 1, 0], [[0, 0], [h, 0], [h, .1], [0, .1]], K.conc, GR); }
    return y+.5;
  }
  if (kind === 2) {                              // lean-to
    const hi = y + 2*B*p, q = [f.w(-L, ye, B), f.w(L, ye, B), f.w(L, ye+2*B*p, -B), f.w(-L, ye+2*B*p, -B)]; g.face(q, up(0, 1), [[-L*U, 0], [L*U, 0], [L*U, -2*sl*V], [-L*U, -2*sl*V]], l, c); g.face(q.map(v => [v[0], v[1]-.05, v[2]]), up(0, 1).map(e => -e), [[0, 0], [L, 0], [L, B], [0, B]], K.wood, DK);
    for (const s of [1, -1]) g.face([f.w(s*f.hl, y, f.hb), f.w(s*f.hl, y, -f.hb), f.w(s*f.hl, y+2*f.hb*p, -f.hb)], f.d(s, 0, 0), [[f.hb*SU[wl], -y*SV[wl]], [-f.hb*SU[wl], -y*SV[wl]], [-f.hb*SU[wl], -(y+2*f.hb*p)*SV[wl]]], wl, wc); wall(g, f, 3, -f.hl, f.hl, y, y+2*f.hb*p, 0, wl, wc); return hi;
  }
  const yr = ye + B*p;
  if (kind === 1) {
    const r = Math.max(L-B, 0); for (const s of [1, -1]) { g.face([f.w(-L, ye, s*B), f.w(L, ye, s*B), f.w(r, yr, 0), f.w(-r, yr, 0)], up(0, s), [[-L*U, 0], [L*U, 0], [r*U, -sl*V], [-r*U, -sl*V]], l, c); const q = (L-r)*p, kk = 1/Math.hypot(L-r, yr-ye), n = f.d(s*(yr-ye)*kk, (L-r)*kk, 0); g.face([f.w(s*L, ye, -B), f.w(s*L, ye, B), f.w(s*r, yr, 0)], n, [[-B*U, 0], [B*U, 0], [0, -sl*V]], l, c); }
    if (!lod) for (const s of [1, -1]) { g.face([f.w(-L, ye-.15, s*B), f.w(L, ye-.15, s*B), f.w(L, ye, s*B), f.w(-L, ye, s*B)], f.d(0, 0, s), [[0, 0], [L, 0], [L, .1], [0, .1]], K.wood, W1); g.face([f.w(s*L, ye-.15, -B), f.w(s*L, ye-.15, B), f.w(s*L, ye, B), f.w(s*L, ye, -B)], f.d(s, 0, 0), [[0, 0], [B, 0], [B, .1], [0, .1]], K.wood, W1); }
  } else {
    const G = f.hl + Math.min(o, .4); for (const s of [1, -1]) {
      g.face([f.w(-G, ye, s*B), f.w(G, ye, s*B), f.w(G, yr, 0), f.w(-G, yr, 0)], up(0, s), [[-G*U, 0], [G*U, 0], [G*U, -sl*V], [-G*U, -sl*V]], l, c); g.face([f.w(-G, ye-.06, s*B), f.w(G, ye-.06, s*B), f.w(G, yr-.06, 0), f.w(-G, yr-.06, 0)], up(0, s).map(e => -e), [[0, 0], [G, 0], [G, B], [0, B]], K.wood, DK);
      g.face([f.w(s*f.hl, y, -f.hb), f.w(s*f.hl, y, f.hb), f.w(s*f.hl, y+f.hb*p, 0)], f.d(s, 0, 0), [[-f.hb*SU[wl], -y*SV[wl]], [f.hb*SU[wl], -y*SV[wl]], [0, -(y+f.hb*p)*SV[wl]]], wl, wc);
      if (!lod) for (const t of [1, -1]) g.face([f.w(s*G, ye-.16, t*B), f.w(s*G, ye, t*B), f.w(s*G, yr, 0), f.w(s*G, yr-.16, 0)], f.d(s, 0, 0), [[0, 0], [0, .1], [B, .1], [B, 0]], K.wood, W1);
    }
  }
  if (!lod && kind === 1) g.face([f.w(-L, ye-.15, -B), f.w(L, ye-.15, -B), f.w(L, ye-.15, B), f.w(-L, ye-.15, B)], [0, -1, 0], [[-L*.5, -B*.5], [L*.5, -B*.5], [L*.5, B*.5], [-L*.5, B*.5]], K.wood, hx('#c8bba9'));
  return yr;
}
export function row(g, f, s, n, L, y, w, h, l, o) { const st = L/n; for (let i = 0; i < n; i++) if (!o.skip || !o.skip(i)) { const t = -L/2+st*(i+.5); open(g, f, s, t, y, w, h, l, [255, 255, 255, 1+(o.r(100+o.k++)*254|0)]); if (!o.lod) sbox(g, f, s, t-w/2-.08, t+w/2+.08, y-.07, y, 0, .10, K.conc, W1, 'd'); } }
