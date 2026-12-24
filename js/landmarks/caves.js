// The cave monasteries of the eastern Gareji hills: Sabereebi, Didi Kvabebi, Kolagiri, Pirukughmari.
// No free photo of these cliffs was found, so the rock and the caves are typical for Gareji, set at the mapped points into the real slope.
import { noise3, fbm } from './kit.js';
import { ss, rnd } from '../geo.js';
// foot and direction of each cliff: heights above the sea along the cliff every 10 m from -80 to 80 (height model), local +z points downhill
const CREAM = [230, 215, 186], PINK = [226, 202, 177], GREY = [218, 208, 188], OCHRE = [226, 205, 168], DUST = [206, 190, 156];           // the beds of the Gareji rock
const NOTE = 'Real: place, direction and height of the slope (map, height model). Estimated: the shape of the rock face. Invented: number, order and size of the caves (typical for Gareji; no free photo was found).';
const SITES = [
  { ka: 'საბერეების გამოქვაბულები', lon: 45.602864, lat: 41.461469, turn: 19, hl: 62, seed: 3, kind: 'church', T: [516.2, 518.8, 520.9, 522.4, 523.4, 524.2, 525, 525.9, 526.6, 526.7, 526.2, 524.8, 523.9, 523.6, 523.3, 522.7, 521.9] },
  { ka: 'საბერეები', lon: 45.59252, lat: 41.46267, turn: -8, hl: 50, seed: 11, kind: 'church', T: [539.7, 539.1, 538.8, 539.6, 541.7, 543.9, 545.4, 545.8, 545.4, 544.6, 543.3, 542.4, 542.1, 542.4, 543.1, 543.9, 543.1] },
  { ka: 'საბერეები', lon: 45.589321, lat: 41.463935, turn: -11, hl: 50, seed: 19, kind: 'cells', T: [561.5, 561.4, 560.9, 560.2, 559.4, 558.9, 558.7, 558.7, 559.1, 560.1, 560.7, 561.1, 560.9, 559.8, 557.7, 556.7, 556.9] },
  { ka: 'დიდი ქვაბები', lon: 45.713238, lat: 41.456357, turn: 59, hl: 56, seed: 27, kind: 'two', T: [503.4, 507.1, 510.1, 512.8, 515.5, 518.2, 521, 523, 523.6, 522.8, 520.9, 518.8, 517, 515.6, 515.2, 516.5, 520.4] },
  { ka: 'ქოლაგირი', lon: 45.660145, lat: 41.445823, turn: 84, hl: 40, seed: 35, kind: 'cells', T: [383.7, 385, 386.3, 387.3, 387.6, 387.6, 387.4, 387.2, 387.1, 387.1, 387.2, 387.1, 387, 386.3, 384.7, 382.6, 381.5] },
  { ka: 'პირუკუღმარი', lon: 45.651714, lat: 41.407632, turn: -31, hl: 34, seed: 43, kind: 'few', T: [484.3, 482.4, 480.8, 479.1, 477.9, 477.3, 477, 477.4, 478.7, 480.1, 481.7, 483.9, 485.5, 485.9, 485.1, 483.8, 481.4] }
];
const lerpT = (T, x) => { const u = Math.min(Math.max((x+80)/10, 0), 15.999), i = u|0, f = u-i; return T[i]+(T[i+1]-T[i])*f; };
function rooms(s) {                              // along the cliff: broken-open halls, cells with a door and a small window, niches
  const R = [], r = (i, k) => rnd(s.seed*97+i, k, 5); let x = -s.hl+10+3*r(0, 1), i = 0; while (x < s.hl-10) { const big = s.kind === 'church' && r(i, 2) < .55, w = big ? 4.2+1.9*r(i, 3) : 2.3+2*r(i, 3), q = r(i, 4), type = q < (big ? .72 : .42) ? 'open' : q < .82 ? 'door' : 'niche'; x += w/2; if (s.kind !== 'few' || r(i, 9) < .62) R.push({ x, w, h: big ? 3.6+1.1*r(i, 5) : 2.15+.7*r(i, 5), d: type === 'niche' ? 1.1 : big ? 5.6+1.6*r(i, 6) : 3.4+2*r(i, 6), up: .12+.8*r(i, 7)**2, type, wx: (r(i, 8) < .5 ? -1 : 1)*w*.30, dx: (r(i, 10)-.5)*w*.3 });
    if (s.kind === 'two' && r(i, 11) < .62) R.push({ x: x+1.5, w: 1.9+1.5*r(i, 12), h: 2.1, d: 3.2, up: 5.3+1.2*r(i, 13), type: r(i, 14) < .6 ? 'open' : 'door', wx: .7, dx: 0 }); x += w/2+1.5+4.5*r(i, 15); i++; }
  return R;
}
const place = s => {
  const { hl, T, seed } = s, R = rooms(s);
  return {
    meta: { ka: s.ka, lon: s.lon, lat: s.lat, turn: s.turn, r: hl+26, near: 520, far: 5500, clear: [[[-hl-4, -14], [hl+4, -14], [hl+4, 9], [-hl-4, 9]]], note: NOTE },
    // the slope is cut back to a terrace, the rock face stands behind it
    terrain(x, z, h) { if (z > 62 || z < -13 || x > hl || x < -hl) return h; const f = lerpT(T, x), e = ss(hl-1, hl-10, Math.abs(x)); h += (f-h)*ss(15, 6, z)*ss(-13, -11, z)*e; return z > 6 ? h+(Math.min(h, f-(z-6)*.16+1.1*noise3(x*.09, z*.09, seed))-h)*e*ss(62, 40, z) : h; },
    build(k) {
      const far = k.lod, foot = x => lerpT(T, x)-k.y0, N = []; for (let i = -40; i <= 40; i++) N.push(k.ground(i*2, -14.2)); const M = N.map((_, i) => { let a = 0, n = 0; for (let j = Math.max(i-3, 0); j <= Math.min(i+3, 80); j++) { a += N[j]; n++; } return a/n; }), top = x => { const u = Math.min(Math.max(x/2+40, 0), 79.99), i = u|0; return M[i]+(M[i+1]-M[i])*(u-i); };
      const zf = (x, y, f, H) => { const e = (y-f)/H; return -14*ss(hl-21, hl+4, Math.abs(x)+4*noise3(y*.21, x > 0 ? 7 : 2, seed))+2.3*fbm(x*.055, y*.085, seed, 3)+.62*noise3(x*.07, y*.80, seed+9)+.9*ss(.55, .95, e)-1.0*ss(1.8, 0, y-f)*(.5+.5*noise3(x*.2, 3, seed)); };
      const cave = (x, y, z, f, F) => { let c = 9; for (const q of R) { const a = x-q.x, w = q.w/2; if (a > w+1.5 || a < -w-1.5) continue; const fl = f+q.up, v = Math.max(1-(a/w)**2, 0), ro = fl+q.h*(.66+.34*Math.sqrt(v)), body = Math.max(Math.abs(a)-w, y-ro, fl-y, -(z+q.d)); let s = q.type === 'open' || q.type === 'niche' ? body : Math.min(Math.max(body, z-F+.95), Math.max(Math.abs(a-q.dx)-.52, y-fl-1.95, fl-y, -(z+q.d*.8)), Math.max(Math.abs(a-q.dx-q.wx)-.34, y-fl-1.95, fl+1.2-y, -(z+q.d*.8))); if (s < c) c = s; } return c; };
      let lo = 1e9, hi = -1e9; for (let x = -hl; x <= hl; x += 4) { lo = Math.min(lo, foot(x)); hi = Math.max(hi, top(x)); }
      const F = (x, y, z) => { const f = foot(x), H = Math.max(top(x)-f, 3), t = zf(x, y, f, H), yt = f+H*(.80+.22*ss(-1, -11, z))+.55*noise3(x*.25, z*.25, seed+3); const r = Math.max(z-t, y-yt); return r > 2.5 ? r : Math.max(r, -cave(x, y, z, f, t)); };
      const n0 = k.g.n; k.use('rock', '#ffffff', { scale: .42, dirt: false }); k.implicit(F, [-hl-6, lo-1.6, -14.4], [hl+6, hi+2, 6], far ? .56 : .43);
      const C = k.g.C, P = k.g.P, m4 = k.M; for (let i = n0; i < k.g.n; i++) { const X = P[i*3], y = P[i*3+1]-k.y0, Z = P[i*3+2], x = m4[0]*X+m4[8]*Z, z = m4[2]*X+m4[10]*Z, f = foot(x), H = Math.max(top(x)-f, 3), dp = zf(x, y, f, H)-z, in_ = y < f+H*.78 ? ss(.5, 4.2, dp) : 0, w = y+.9*noise3(x*.05, z*.05, seed+8), b = noise3(x*.012, w*.62, seed+5), c = noise3(x*.03, w*2.1, seed+6), q = b < -.26 ? PINK : b > .34 ? GREY : c > .36 ? OCHRE : CREAM, up = ss(.45, .85, k.g.N[i*4+1]/127)*(1-in_), m = (.95+.10*c+.10*noise3(x*.35, y*.35, z*.35))*(1-.72*in_); for (let e = 0; e < 3; e++) C[i*4+e] = Math.min((q[e]+(DUST[e]-q[e])*up)*m*(1-.03*e*in_), 255); }
      if (far) return; const blocks = R.filter(q => q.type === 'open' && q.up < 1);
      for (let x = -hl+4; x < hl-4; x += 3) { const q = blocks.find(q => Math.abs(q.x-x) < q.w/2+.2); k.solid(x-1.5, x+1.5, -14, q ? -q.d+.2 : -1.0); }
      for (let i = 0; i < 46; i++) { const x = (rnd(seed, i, 1)*2-1)*(hl-6), z = 1.8+rnd(seed, i, 2)*7, s = .10+.55*rnd(seed, i, 3)**3; k.use('rock', '#f2e2c2', { scale: .9, dirt: false }); k.push().move(x, k.ground(x, z)+s*.06, z).turn(rnd(seed, i, 4)*360).tilt(rnd(seed, i, 5)*30-15); k.ball(0, 0, 0, s*1.15, s*.72, s, 7); k.pop(); }      // fallen stones
      for (let i = 0; i < 16; i++) k.tree((rnd(seed, i, 6)*2-1)*(hl-4), 3.5+rnd(seed, i, 7)*6, rnd(seed, i, 8) < .7 ? 5 : 4, 1+rnd(seed, i, 9)*1.5);
    }
  };
};
export const places = SITES.map(place);
