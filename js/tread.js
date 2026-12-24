// The paving that hand-built places lay on the ground, as a grid of heights: wheels and feet follow what you see, not the bare ground below it.
import { LAY } from './shape.js';
const C = .5, NO = -32768, ON = new Set(['conc', 'stone', 'cobble', 'granite', 'pave'].map(k => LAY[k])), K = (i, j) => (i+1048576)*2097152+j+1048576;
export function tread(W, p, a) {                 // in the worker: a = the finished near model, points relative to p
  if (!a) return null; const { P, I, L } = a, M = new Map(), H = new Map(), y0 = W.ground(p.x, p.z);
  for (let q = 0; q < I.length; q += 3) {        // every paved triangle that faces up and lies near the ground
    const l = I[q]; if (!ON.has(L[l])) continue; const m = I[q+1]*3, n = I[q+2]*3, o = l*3, ax = P[o]+p.x, ay = P[o+1], az = P[o+2]+p.z, bx = P[m]+p.x, by = P[m+1], bz = P[m+2]+p.z, cx = P[n]+p.x, cy = P[n+1], cz = P[n+2]+p.z;
    const ux = bx-ax, uy = by-ay, uz = bz-az, vx = cx-ax, vy = cy-ay, vz = cz-az, ny = uz*vx-ux*vz; if (!(ny > .93*Math.hypot(uy*vz-uz*vy, ny, ux*vy-uy*vx))) continue; if (Math.abs((ay+by+cy)/3-W.ground((ax+bx+cx)/3, (az+bz+cz)/3)) > 2.5) continue;
    const D = (bz-cz)*(ax-cx)+(cx-bx)*(az-cz), j1 = Math.floor(Math.max(az, bz, cz)/C), i1 = Math.floor(Math.max(ax, bx, cx)/C), i0 = Math.ceil(Math.min(ax, bx, cx)/C); if (Math.abs(D) < 1e-7) continue;
    for (let j = Math.ceil(Math.min(az, bz, cz)/C); j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i*C-cx, z = j*C-cz, u = ((bz-cz)*x+(cx-bx)*z)/D, v = ((cz-az)*x+(ax-cx)*z)/D; if (u < -1e-5 || v < -1e-5 || u+v > 1.00001) continue; const k = K(i, j), e = M.get(k), y = u*ay+v*by+(1-u-v)*cy; if (e) e.y.push(y); else M.set(k, { i, j, y: [y] }); }
  }
  for (const [k, e] of M) { const b = W.walk(e.i*C, e.j*C), Y = e.y.filter(y => y > b-.06).sort((s, t) => s-t); if (!Y.length || Y[0] > b+.5) continue; let y = Y[0]; for (const t of Y) if (t-y < .2) y = t; else break; e.h = y; H.set(k, e); }      // up over layers and steps, but not onto a plinth or a bench
  const S = new Map(); for (const e of H.values()) { let n = 0; for (let g = -1; g < 2; g++) for (let f = -1; f < 2; f++) if (f || g) { const o = H.get(K(e.i+f, e.j+g)); if (o && Math.abs(o.h-e.h) < .2) n++; } if (n < 4) continue; const k = (e.i >> 4)*65536+(e.j >> 4); let s = S.get(k); if (!s) S.set(k, s = { i: e.i >> 4, j: e.j >> 4, d: new Int16Array(256).fill(NO) }); s.d[(e.i & 15)+(e.j & 15)*16] = Math.round((e.h-y0)*100); }      // narrow tops of walls and kerbs are no paving
  if (!S.size) return null; const k = new Int32Array(S.size*2), d = new Int16Array(S.size*256); let n = 0; for (const s of S.values()) { k[n*2] = s.i; k[n*2+1] = s.j; d.set(s.d, n++*256); } return { k, d, y: y0 };
}
export class Tread {
  constructor({ k, d, y }) { this.d = d; this.y = y; this.m = new Map(); this.x0 = this.z0 = 1e9; this.x1 = this.z1 = -1e9; for (let n = 0; n < k.length; n += 2) { const i = k[n], j = k[n+1]; this.m.set(i*65536+j, n*128); this.x0 = Math.min(this.x0, i*8-.5); this.x1 = Math.max(this.x1, i*8+8); this.z0 = Math.min(this.z0, j*8-.5); this.z1 = Math.max(this.z1, j*8+8); } }
  v(i, j) { const o = this.m.get((i >> 4)*65536+(j >> 4)); return o === undefined ? NO : this.d[o+(i & 15)+(j & 15)*16]; }
  at(x, z) {                                     // height of the paving here, or null
    if (x < this.x0 || x > this.x1 || z < this.z0 || z > this.z1) return null; const u = x/C, v = z/C, i = Math.floor(u), j = Math.floor(v), f = u-i, g = v-j; let s = 0, w = 0; for (let q = 0; q < 4; q++) { const a = q & 1, b = q >> 1, h = this.v(i+a, j+b); if (h === NO) continue; const t = (a ? f : 1-f)*(b ? g : 1-g); s += h*t; w += t; } return w < .5 ? null : this.y+s/w/100;
  }
}
// The ground is drawn in triangles of several metres; where one of them rises through the paving, its corners are pressed down until it stays just below (tools/poke.mjs lists the places that need it).
export const PRESS = new Set(['lowersquare:0', 'lowersquare:1', 'lowersquare:4', 'bodbe:1', 'bodbe:3', 'bodbespring', 'tsnori:0', 'villages:4', 'villages:6', 'villages:8', 'churches:0']);
export function press(g, x0, z0, list) {         // in the worker: g = ground of one tile
  const { P, I } = g, D = new Float32Array(P.length/3); let any = false;
  for (const t of list) for (let e = 0; e < I.length; e += 3) {
    const a = I[e], b = I[e+1], c = I[e+2], ax = P[a*3]+x0, az = P[a*3+2]+z0, bx = P[b*3]+x0, bz = P[b*3+2]+z0, cx = P[c*3]+x0, cz = P[c*3+2]+z0, i0 = Math.max(Math.min(ax, bx, cx), t.x0), i1 = Math.min(Math.max(ax, bx, cx), t.x1), j0 = Math.max(Math.min(az, bz, cz), t.z0), j1 = Math.min(Math.max(az, bz, cz), t.z1); if (i0 > i1 || j0 > j1) continue;
    const d = (bz-cz)*(ax-cx)+(cx-bx)*(az-cz); if (Math.abs(d) < 1e-6) continue; const ay = P[a*3+1], by = P[b*3+1], cy = P[c*3+1]; let m = 0;
    for (let j = Math.ceil(j0/C); j <= j1/C; j++) for (let i = Math.ceil(i0/C); i <= i1/C; i++) { const h = t.v(i, j); if (h === NO) continue; const x = i*C-cx, z = j*C-cz, u = ((bz-cz)*x+(cx-bx)*z)/d, v = ((cz-az)*x+(ax-cx)*z)/d; if (u < -1e-5 || v < -1e-5 || u+v > 1.00001) continue; const q = u*ay+v*by+(1-u-v)*cy-t.y-h/100+.025; if (q > m && q < .62) m = q; }
    if (m) { any = true; if (m > D[a]) D[a] = m; if (m > D[b]) D[b] = m; if (m > D[c]) D[c] = m; }
  }
  if (any) for (let k = 0; k < D.length; k++) P[k*3+1] -= D[k];
}
