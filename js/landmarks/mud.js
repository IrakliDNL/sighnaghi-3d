// Kilakupra mud volcanoes in the Kajiri valley: a mud pool that never stands still, cones, small vents, wet mud running down the hill, streaks of oil, a bare field.
import { noise3, fbm } from './kit.js';
import { ll, ss, rnd, clamp } from '../geo.js';
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i+2), 16)), lerp = (a, b, t) => a.map((e, i) => e+(b[i]-e)*t);
// x, z (metres east and south of the main crater), height, crater radius, foot radius, overflow direction in degrees (0 = east, 90 = south)
const CONES = [[0, 0, 2.35, 2.3, 13, 115], [-10, -13.5, 3.1, .85, 9.6, 205], [12.5, -9.5, 2.3, .6, 7.4, 60], [-14, 7, 1.6, .5, 5.6, 150], [8.5, 12.5, 1.35, .45, 5, 80], [3, -23.5, 1, 1.1, 5, -60], [-21.5, -4, .7, .3, 3.2, 180], [18.5, 5, .8, .3, 3.6, 40], [-5, 21.5, .75, .7, 3.8, 110], [23, -18, .6, .25, 2.8, 0], [-20, -21, .6, .6, 3.2, 230]];
const R = 32, turn = (a, b) => { let d = a-b; while (d > Math.PI) d -= 2*Math.PI; while (d < -Math.PI) d += 2*Math.PI; return d; };
function cone([cx, cz, h, rc, rf, dir], x, z) {
  const dx = x-cx, dz = z-cz, r0 = Math.hypot(dx, dz); if (r0 > rf*1.15) return 0; const a = Math.atan2(dz, dx), r = r0*(1+.13*noise3(Math.cos(a)*1.4+cx, Math.sin(a)*1.4+cz, h)), t = clamp((r-rc)/(rf-rc), 0, 1), gap = Math.exp(-((turn(a, dir*Math.PI/180)/.42)**2));
  const slope = h*Math.pow(1-t, 2.45)*(1-.10*gap*(1-t)), pit = r < rc ? Math.min(.55, h*.45)*ss(rc, rc*.66, r) : 0, lip = -.30*Math.min(h, 1.4)*gap*Math.exp(-(((r-rc)/(rc*.55))**2)); return Math.max(slope-pit+lip, 0);
}
const crust = (x, z) => .055*noise3(x*1.45, z*1.45, 3.1)+.10*noise3(x*.42, z*.42, 7.7);
const raise = (x, z) => { let h = 0; for (const c of CONES) h = Math.max(h, cone(c, x, z)); const w = ss(R, R-7, Math.hypot(x, z)); return (h+(crust(x, z)+.05)*(.35+.65*ss(0, .5, h)))*w; };
const field = Array.from({ length: 22 }, (_, i) => { const a = i/22*2*Math.PI, q = 1+.17*(rnd(i, 3)-.5)*2; return [Math.cos(a)*47*q, -10+Math.sin(a)*70*q]; });
const skin = (k, V, N, C, I) => { const g = k.g, o = g.n; V.forEach((v, i) => { const p = k.p(v), n = k.d(N[i]), t = k.uv([p], [0, 1, 0])[0], c = C[i]; g.P.push(...p); g.N.push(n[0]*127, n[1]*127, n[2]*127, 0); g.U.push(t[0], t[1]); g.C.push(c[0], c[1], c[2], 255); g.L.push(k.k); }); for (const e of I) g.I.push(o+e); g.n += V.length; };
const DRY = hex('#b0a793'), WETC = hex('#77736b');
// where the mud is wet: craters, their collars and the streams that run down the steepest way
let FLOW = null;
function flows(W) {
  const [X, Z] = ll(meta.lon, meta.lat), g = (x, z) => W.ground(X+x, Z+z); FLOW = []; CONES.forEach(([cx, cz, h, rc, rf, dir], q) => {
    if (h < .6) return; const L = q ? 12+h*7 : 46, t0 = dir*Math.PI/180; let dx = Math.cos(t0), dz = Math.sin(t0), x = cx+dx*rc*.6, z = cz+dz*rc*.6; const big = q ? .30+.34*h : 1.35;
    for (let s = 0; s < L; s += .8) { const e = 1.6, gx = g(x-e, z)-g(x+e, z), gz = g(x, z-e)-g(x, z+e), l = Math.hypot(gx, gz) || 1; dx = dx*.70+gx/l*.30+.13*noise3(s*.2, q*3.3, 1); dz = dz*.70+gz/l*.30+.13*noise3(s*.2, q*3.3, 9); const m = Math.hypot(dx, dz); dx /= m; dz /= m; const a = x+dx*.8, b = z+dz*.8; FLOW.push([x, z, a-x, b-z, big*(.55+1.75*ss(2.5, 12, s)+.8*noise3(s*.17, q, 2.2)*ss(2, 8, s)), ss(L, L*.6, s)]); x = a; z = b; }
  });
}
function wetness(x, z, W) {
  if (!FLOW) flows(W); let w = 0; for (const [cx, cz, h, rc, rf] of CONES) { const r = Math.hypot(x-cx, z-cz); if (r < rf) w = Math.max(w, ss(rc*2.1, rc*1.05, r), .40*ss(rf*.95, rc*1.3, r)); }
  for (const [a, b, dx, dz, r, f] of FLOW) { const px = x-a, pz = z-b; if (px*px+pz*pz > 36) continue; const t = clamp((px*dx+pz*dz)/(dx*dx+dz*dz), 0, 1), d = Math.hypot(px-dx*t, pz-dz*t); w = Math.max(w, f*ss(r*1.45, r*.55, d)); }
  return w*ss(R-1, R-7, Math.max(Math.abs(x), Math.abs(z)));
}
export const meta = { ka: 'ქილაკუპრას ტალახის ვულკანები', lon: 45.76999, lat: 41.33398, r: 110, near: 300, far: 3000, clear: [field], land: [[field, 4]],
  note: 'Real: place, height above the sea, size and shape of the bare mud field on the hilltop (map, height model, satellite); that mud, gas and a little oil come out all the time and run down the slope. Estimated: height of the cones. Invented: the positions of the single cones and vents.' };
export const mounds = [{ x: 0, z: R, a: 180, w: R, d: 2*R, fine: .5, wet: (u, v, W) => wetness(u, R-v, W), f: (u, v, step) => { const x = u, z = R-v, h = raise(x, z); return step > 0 ? h-.45*ss(R-1, R-5, Math.max(Math.abs(x), Math.abs(z))) : h; } }];
export function build(k) {
  const far = k.lod, at = (x, z, up = 0) => [x, k.ground(x, z)+up, z], nrm = (x, z) => { const e = .3, a = k.ground(x-e, z)-k.ground(x+e, z), b = k.ground(x, z-e)-k.ground(x, z+e), l = Math.hypot(a, 2*e, b); return [a/l, 2*e/l, b/l]; };
  if (far) { const V = [], N = [], C = [], I = [], n = 20; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i/n*2-1)*16, z = (j/n*2-1)*16; V.push([x, k.ground(x, z)-.25, z]); N.push(nrm(x, z)); C.push(lerp(DRY, WETC, ss(5, 2, Math.hypot(x, z)))); if (i && j) { const a = j*(n+1)+i, c = a-n-1; I.push(c-1, a-1, c, c, a-1, a); } } k.use('plaster', '#ffffff', { dirt: false }); skin(k, V, N, C, I); return; }
  // bubbles and films of oil on the pools
  k.use('plaster', '#5d5951', { dirt: false, scale: .5 }); for (const [x, z, r] of [[.5, -.3, .30], [-.9, .55, .19], [.1, 1.1, .13], [1.3, .7, .22], [-.5, -1.2, .16], [3.1, -23.4, .18], [-9.5, -13.4, .15], [-5.4, 20.1, .13]]) k.push().move(x, k.ground(x, z)-.02, z).dome(r, 0, r*.75, 10, 4).pop();
  k.use('plaster', '#2b2521', { dirt: false, scale: .5 }); for (const [x, z, a, b, t] of [[-1.1, -.5, .62, .28, 30], [1.0, 1.5, .5, .2, 80], [3.4, -23.8, .34, .2, 10]]) k.push().move(x, k.ground(x, z)+.015, z).turn(t).size(a, .03, b).dome(1, 0, 1, 14, 2).pop();
  // clods of dried mud
  for (let i = 0; i < 210; i++) { const a = rnd(i, 1)*2*Math.PI, r = 2.4+Math.pow(rnd(i, 2), .7)*25, x = Math.cos(a)*r, z = Math.sin(a)*r, s = .05+.16*rnd(i, 3)**2+(i < 14 ? .12 : 0), c = lerp(hex('#b3ab9a'), hex('#8a8376'), rnd(i, 4)); k.use('plaster', c.concat(255), { dirt: false }); k.push().move(x, k.ground(x, z)+s*.15, z).turn(rnd(i, 5)*360).size(1, .62, .8); k.ball(0, 0, 0, s, s, s, 6); k.pop(); }
}
