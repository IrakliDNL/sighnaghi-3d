// The iron road bridge on the Iori: two steel girders, a deck of ribbed plates, light railings with diagonals.
import { rnd } from '../geo.js';
const L = 9.6, RUST = '#7d6552', PAINT = '#6f7a73';
export const meta = { ka: 'რკინის ხიდი იორზე', lon: 45.786561, lat: 41.357593, turn: 17.6, r: 26, near: 420, far: 3500, clear: [[[-L-1, -4], [L+1, -4], [L+1, 4], [-L-1, 4]]],
  note: 'Real: place, length, width and direction of the bridge and that it is of iron (map). Estimated: height above the water. Invented: girders, plates and railing (typical; no free photo was found).' };
export function build(k) {
  k.W.ground(k.ox, k.oz); const hw = k.W.rr?.hw || 1.75, e = hw+.5, Y = x => { const q = k.p([x, 0, 0]); return (k.W.deck(q[0]+k.ox, q[2]+k.oz) ?? k.W.ground(q[0]+k.ox, q[2]+k.oz))-k.y0; }, a = Y(-L+.3), b = Y(L-.3), y = x => a+(b-a)*(x+L)/(2*L), bar = (p, q, w, h) => k.beam([p[0], y(p[0])+p[1], p[2]], [q[0], y(q[0])+q[1], q[2]], w, h);
  for (const s of [1, -1]) { const z = s*(e-.02);
    k.use('tin', RUST, { dirt: false }); bar([-L, -.28, z], [L, -.28, z], .36, 1.30); k.use('tin', '#5f4e41', { dirt: false }); for (const h of [-.93, .37]) bar([-L, h, z], [L, h, z], .50, .06);      // girder with its two flanges
    if (k.lod) { k.use('tin', PAINT, { dirt: false }); bar([-L, 1.18, z], [L, 1.18, z], .1, .1); continue; }
    k.use('tin', '#6d5848', { dirt: false }); for (let i = 0; i <= 12; i++) { const x = -L+.1+i*(2*L-.2)/12; k.box(x-.03, x+.03, y(x)-.92, y(x)+.36, z-.25, z+.25, 'tb'); }                    // stiffeners
    k.use('tin', PAINT, { dirt: false }); const n = 10, X = i => -L+.15+i*(2*L-.3)/n; for (let i = 0; i <= n; i++) bar([X(i), .35, z], [X(i)+.001, 1.2, z], .07, .07); for (const h of [.78, 1.2]) bar([-L, h, z], [L, h, z], .06, .07); for (let i = 0; i < n; i++) bar([X(i), i%2 ? 1.18 : .42, z], [X(i+1), i%2 ? .42 : 1.18, z], .035, .035);
    k.solid(-L, L, z-.2, z+.2); }
  if (k.lod) return;
  for (let i = 0; i < 13; i++) { const w = 2*L/13, x0 = -L+i*w, x1 = x0+w-.03, c = 88+34*rnd(i, 3, 7)|0; k.use('tin', [c+20, c+8, c-4, 255], { dirt: false }); k.quad([x0, y(x0)+.035, hw+.18], [x1, y(x1)+.035, hw+.18], [x1, y(x1)+.035, -hw-.18], [x0, y(x0)+.035, -hw-.18], [0, 1, 0]); }     // plates
  k.use('tin', '#584a3f', { dirt: false }); for (const z of [-1, 1]) for (let i = 0; i < 38; i++) { const x = -L+.25+i*(2*L-.5)/37; k.box(x-.02, x+.02, y(x)+.035, y(x)+.055, z*.85-.42, z*.85+.42, 'b'); }          // ribs in the two wheel tracks
  k.use('conc', '#b9b1a1'); for (const s of [-1, 1]) { const x = s*(L+.25), g = Math.min(k.ground(x, 0), k.ground(x-s*2, 2), k.ground(x-s*2, -2))-2.5; k.box(x-.55, x+.55, g, y(s*L)-.30, -e-.5, e+.5); for (const z of [-1, 1]) k.box(x-.35, x+.35, y(s*L)-.4, y(s*L)+1.05, z*(e+.42)-.22, z*(e+.42)+.22); }      // abutments with short posts
}
