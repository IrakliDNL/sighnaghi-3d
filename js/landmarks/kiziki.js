// The Kiziqi Gate over the road on the ridge. Local x runs along the gate (east +), z along the road (south +).
// Real (map): the line of the gate from the round tower to the roofed corner, the tower (5.9 m across), the footprint of the block at the road, the roof, the statue's place, the flagpole with the national flag.
// Estimated: every height, the arch and the masonry. There is no photo of this gate: it is built like the walls of Sighnaghi (river stones, brick courses, round merlons).
export const flat = (tint, tex = 'conc') => [tex, tint, { scale: .002, dirt: false }];                 // even paint, no pattern
export const clean = (tex, tint, scale = 1) => [tex, tint, { scale, dirt: false }];                    // pattern, but no rain marks
export const rnd = (a, b = 0) => Math.abs(Math.sin(a*12.9898+b*78.233)*43758.5453) % 1;
// upright plate: a convex outline [[x, y], ...] (counter-clockwise) between z0 and z1
export const plate = (k, P, z0, z1, back = true) => { k.poly(P.map(([x, y]) => [x, y, z1]), [0, 0, 1]); if (back) k.poly(P.map(([x, y]) => [x, y, z0]), [0, 0, -1]); P.forEach((a, i) => { const b = P[(i+1) % P.length]; k.poly([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], [b[1]-a[1], a[0]-b[0], 0]); }); return k; };
const round = (w, y0, y1, n) => { const r = w/2, P = [[-r, y0], [r, y0]]; for (let i = 0; i <= n; i++) { const a = i/n*Math.PI; P.push([Math.cos(a)*r, y1-r+Math.sin(a)*r]); } return P; };   // merlon with a round head
const stone = ['rubble', '#b3a48c', { scale: .85 }], band = ['band', '#c3b49c'], brick = ['thin', '#b5816a'], cope = ['conc', '#a79c8b'], tile = ['clay', '#b98a72'], beam = ['wood', '#6b5440'];
const merlons = (k, x0, x1, z, t, y, h = .85) => { const n = Math.max(1, Math.round((x1-x0)/1.28)), s = (x1-x0)/n; for (let i = 0; i < n; i++) k.at(x0+s*(i+.5), 0, z, 0, () => plate(k, round(s*.68, y, y+h, k.lod ? 2 : 6), -t/2, t/2)); };
function flag(k, x, z, h) {                      // the national flag on its pole: white, red cross of St George, four small crosses
  const g = k.ground(x, z); k.at(x, g, z, 0, () => {
    k.use(...cope).box(-.7, .7, -.4, .22, -.7, .7, 'b'); k.solid(-.7, .7, -.7, .7); k.use(...flat('#c9ccce', 'tin')).cyl(.07, .035, .2, h, 10); k.ball(0, h+.05, 0, .07);
    const W = 2.7, H = 1.8, n = k.lod ? 4 : 18, P = (u, v, d) => [.05+W*u, h-.12-H*v-.16*u*u, Math.sin(u*7.5)*.17*u+d], bar = (u0, u1, v0, v1, tint, d) => { k.use(...flat(tint, 'tin')); const m = Math.max(1, Math.round(n*(u1-u0))); for (let i = 0; i < m; i++) { const a = u0+(u1-u0)*i/m, b = u0+(u1-u0)*(i+1)/m; for (const s of [1, -1]) k.poly([P(a, v1, d*s), P(b, v1, d*s), P(b, v0, d*s), P(a, v0, d*s)], [0, 0, s]); } };
    bar(0, 1, 0, 1, '#f1efe9', .004); bar(0, 1, .4, .6, '#c8202b', .012); bar(.433, .567, 0, .4, '#c8202b', .012); bar(.433, .567, .6, 1, '#c8202b', .012);
    if (!k.lod) for (const u of [.216, .784]) for (const v of [.2, .8]) { bar(u-.075, u+.075, v-.03, v+.03, '#c8202b', .012); bar(u-.02, u+.02, v-.113, v+.113, '#c8202b', .012); }
  });
}
function gate(k) {
  const g = k.low(-13, 20, -5, 3), G = k.ground(1.6, -.3), H = G+7.7, T = 1.3, zc = -.3, z0 = zc-T/2, z1 = zc+T/2, xw = -2.5, xe = 6.2, xm = (xw+xe)/2, sp = xe-xw;      // H = top of the wall over the road; xw..xe = opening
  k.base(G);
  // the wall with the arch over the road, one face to each side, and its low continuation to the tower
  const hole = [{ u: 0, w: sp, y: g-.6, h: G+6.35-g+.6, arch: 1.06, fill: 'open' }], ring = (a, b, u) => k.wall(a, b, 0, 0, { solid: false, arcs: 18, holes: [{ u, w: sp, y: g-.2, h: G+6.35-g+.2, arch: 1.06, only: true, trim: [...brick.slice(0, 2), .58, .07] }] });
  k.use(...band); const A = xw-.1, B = 8.6; k.wall([A, z0], [B, z0], g-.6, H, { solid: false, t: T/2, arcs: 18, holes: hole.map(h => ({ ...h, u: xm-A, reveal: brick })) }); k.wall([B, z1], [A, z1], g-.6, H, { solid: false, t: T/2, arcs: 18, holes: hole.map(h => ({ ...h, u: B-xm, reveal: brick })) }); k.wall([B, z0], [B, z1], G+3.4, H, { solid: false }); k.wall([A, z1], [A, z0], G+4, H, { solid: false });
  ring([A, z0], [B, z0], xm-A); ring([B, z1], [A, z1], B-xm); k.solid(xe, B, z0, z1);
  k.use(...brick).box(A-.05, B+.08, H, H+.34, z0-.09, z1+.09); k.use(...cope).box(A-.02, B+.05, H+.34, H+.42, z0-.05, z1+.05, 'b'); k.use(...stone); merlons(k, A+.05, B-.05, zc, .5, H+.42, .9);
  k.use(...stone); k.wall([B, z0+.12], [14.2, z0+.12], g-.6, G+4.5, { solid: false }); k.wall([14.2, z1-.12], [B, z1-.12], g-.6, G+4.5, { solid: false }); k.solid(B, 14.2, z0, z1); k.use(...brick).box(B, 14.1, G+4.5, G+4.78, z0+.04, z1-.04, 'bew'); k.use(...stone); merlons(k, B+.15, 13.7, zc, .5, G+4.78, .8);
  // the round tower
  k.at(16.4, 0, -.9, 0, () => {
    const y0 = k.low(-3, 3, -3, 3)-.6, h = 9.3+G, n = 26, r = y => 2.95-.36*(y-G)/9.3; k.use(...stone).lathe([[r(y0), y0], [r(G+6.1), G+6.1]], n); k.use(...brick).lathe([[r(G+6.1), G+6.1], [r(G+6.1)+.07, G+6.14], [r(G+6.4)+.07, G+6.4], [r(G+6.44), G+6.44]], n); k.use('rubble', '#bbab8f', { scale: .85 }).lathe([[r(G+6.44), G+6.44], [r(h), h]], n); k.use(...cope).lathe([[r(h), h], [r(h)-.5, h], [r(h)-.5, h-1]], n, { flat: false }).lathe([[r(h)-.5, h-1], [0, h-1]], n);
    k.use(...stone); const m = 13; for (let i = 0; i < m; i++) k.push().turn(i*360/m).move(0, 0, r(h)-.25), plate(k, round(.86, h-.02, h+.92, k.lod ? 2 : 6), -.25, .25), k.pop();
    // door towards the road's south side, loopholes
    const slit = (a, y, w, hh, d = .5) => { k.push().turn(a).move(0, 0, r(y+hh/2)); k.use(...brick); plate(k, round(w+.3, y-.12, y+hh+.17, k.lod ? 3 : 8), -.3, .045, false); k.use(...flat('#15130f')); plate(k, round(w, y, y+hh, k.lod ? 3 : 8), -.3, .055, false); k.pop(); };
    slit(-32, G+2.7, .5, 1.25); slit(205, G+2.7, .5, 1.25); slit(20, G+4.7, .26, .8); slit(150, G+4.7, .26, .8); slit(82, G+4.2, .26, .8);
    k.push().turn(-4).move(0, 0, r(G+1)); k.use(...brick); plate(k, round(1.42, y0, G+2.5, k.lod ? 3 : 10), -.3, .06, false); k.use('dWood', '#7c5f49'); k.poly([[-.5, G+.05, .07], [.5, G+.05, .07], [.5, G+1.85, .07], [-.5, G+1.85, .07]], [0, 0, 1], [[0, 1], [1, 1], [1, 0], [0, 0]], true); k.use(...flat('#2a211a')); plate(k, round(1, G+1.35, G+2.32, k.lod ? 3 : 10), -.3, .066, false); k.pop();
    k.solid(-2.6, 2.6, -2.6, 2.6);
  });
  // the square block at the west side of the road (the map's footprint, its road side set back 1.5 m so that it does not stand on the carriageway)
  const X0 = -6.1, X1 = xw, Z0 = -4.6, Z1 = 1.25, Q = G+5.6, W = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]]; k.use(...band); k.loop(W, k.low(X0, X1, Z0, Z1)-.6, Q, { solid: false, sides: [{ holes: [{ u: 1.8, w: .3, y: G+3, h: 1, arch: 1, fill: 'glass', deep: .35 }] }, { holes: [] }, { holes: [{ u: 1.8, w: .95, y: G+.02, h: 2.15, arch: 1, fill: 'dWood', tint: '#7c5f49', deep: .3, trim: [...brick.slice(0, 2), .2, .05] }, { u: 1.8, w: .3, y: G+3.4, h: .9, arch: 1, fill: 'glass', deep: .35 }] }, { holes: [{ u: 2.9, w: .3, y: G+3, h: 1, arch: 1, fill: 'glass', deep: .35 }] }] }); k.solid(X0, X1, Z0, Z1);
  k.use(...brick).box(X0-.08, X1+.08, Q, Q+.3, Z0-.08, Z1+.08); k.use(...stone); merlons(k, X0, X1, Z0+.2, .42, Q+.3, .85); merlons(k, X0, X1, Z1-.2, .42, Q+.3, .85); for (const x of [X0+.2, X1-.2]) k.at(x, 0, (Z0+Z1)/2, 90, () => merlons(k, -(Z1-Z0)/2+.5, (Z1-Z0)/2-.5, 0, .42, Q+.3, .85));
  // low wall to the roofed corner, then an open shelter under a tiled roof (the map has only its roof)
  const wl = k.low(-12.5, X0, -.6, .4)-.5; k.use(...stone).wall([-12.4, -.55], [X0, -.55], wl, G+1.9, { solid: false }); k.wall([X0, .15], [-12.4, .15], wl, G+1.9, { solid: false }); k.wall([-12.4, .15], [-12.4, -.55], wl, G+1.9, { solid: false }); k.solid(-12.4, X0, -.55, .15); k.use(...cope).box(-12.46, X0, G+1.9, G+2.02, -.63, .23, 'e');
  const rx0 = -18.1, rx1 = -12.9, rz0 = -5.3, rz1 = -.5, fl = Math.max(k.high(rx0, rx1, rz0, rz1)+.08, G-1.2), lo = k.low(rx0, rx1, rz0, rz1)-.4; k.use(...stone).box(rx0-.15, rx1+.15, lo, fl, rz0-.15, rz1+.15, 'tb'); k.use('pave', '#aaa192').box(rx0-.15, rx1+.15, fl-.02, fl, rz0-.15, rz1+.15, 'bnsew'); k.floor(rx0-.15, rx1+.15, rz0-.15, rz1+.15, fl);
  const E = fl+2.7; for (const x of [rx0+.1, rx1-.1]) for (const z of [rz0+.1, rz1-.1]) { k.use(...stone).box(x-.24, x+.24, fl, fl+.7, z-.24, z+.24, 'b'); k.use(...beam).box(x-.1, x+.1, fl+.7, E, z-.1, z+.1, 'b'); k.solid(x-.24, x+.24, z-.24, z+.24); if (!k.lod) for (const [a, b] of [[Math.sign(rx0+rx1-2*x)*.6, 0], [0, Math.sign(rz0+rz1-2*z)*.6]]) k.beam([x, E-.65, z], [x+a, E-.05, z+b], .08); }
  k.use(...beam); for (const z of [rz0+.1, rz1-.1]) k.box(rx0-.1, rx1+.1, E, E+.18, z-.09, z+.09); for (const x of [rx0+.1, rx1-.1]) k.box(x-.09, x+.09, E, E+.18, rz0, rz1); k.use(...tile).hip(rx0, rx1, rz0, rz1, E+.18, 1.35, { over: .42, thick: .1, under: beam });
  if (!k.lod) { k.use(...beam).box(rx0+.5, rx1-.5, fl+.68, fl+.74, (rz0+rz1)/2-.4, (rz0+rz1)/2+.4); for (const x of [rx0+.9, rx1-.9]) k.box(x-.06, x+.06, fl, fl+.68, (rz0+rz1)/2-.3, (rz0+rz1)/2+.3, 'tb'); for (const s of [-1, 1]) { const z = (rz0+rz1)/2+s*.85; k.box(rx0+.5, rx1-.5, fl+.42, fl+.47, z-.16, z+.16); for (const x of [rx0+.9, rx1-.9]) k.box(x-.05, x+.05, fl, fl+.42, z-.12, z+.12, 'tb'); } }
}
// what stands at the statue's place is not known: a plinth with a plain standing figure in a long coat, as an honest stand-in
function statue(k) {
  k.at(14.6, k.ground(14.6, -14.8), -14.8, -65, () => { k.use(...cope).box(-1.15, 1.15, -.5, .2, -1.15, 1.15, 'b'); k.use('granite', '#8f8a82').box(-.62, .62, .2, 1.55, -.62, .62, 'b'); k.solid(-1.15, 1.15, -1.15, 1.15); k.use(...flat('#7b7568'));
    k.push().move(0, 1.55, 0).size(1.3); k.box(-.3, .3, 0, .06, -.25, .25, 'b').move(0, .05, 0); const two = f => [-1, 1].map(f);
    k.sculpt([...two(s => ({ a: [s*.1, .05, -.03], b: [s*.115, .055, .13], ra: .06, rb: .052 })), ...two(s => ({ a: [s*.1, .07, 0], b: [s*.095, .55, 0], ra: .066, rb: .08 }))], { blend: .015, cell: k.lod ? .05 : .032 });
    k.sculpt([...two(s => ({ a: [s*.12, .24, .01], b: [s*.055, 1.0, 0], ra: .165, rb: .125 })), { a: [0, .24, .02], b: [0, 1, .01], ra: .185, rb: .13 }, { c: [0, .05, 0], r: [1.4, .3, 1.4], cut: true }, { c: [0, 1.045, 0], r: [.212, .03, .162] }, ...two(s => ({ a: [s*.1, 1.36, -.08], b: [s*.14, .3, -.16], ra: .1, rb: .12 })),
      { c: [0, 1.25, .01], r: [.215, .25, .15] }, { a: [-.165, 1.415, 0], b: [.165, 1.415, 0], ra: .088, rb: .088 }, { a: [0, 1.44, 0], b: [0, 1.57, .012], ra: .066, rb: .056 }, { c: [0, 1.665, .022], r: [.076, .11, .09] }, { c: [0, 1.71, -.012], r: [.09, .09, .1] }, { a: [0, 1.668, .1], b: [0, 1.638, .122], ra: .01, rb: .016 }, { c: [0, 1.58, .07], r: [.046, .05, .04] },
      { a: [.225, 1.4, 0], b: [.275, 1.12, -.015], ra: .072, rb: .062 }, { a: [.275, 1.12, -.015], b: [.27, .87, .055], ra: .06, rb: .046 }, { c: [.268, .8, .065], r: [.034, .062, .044] }, { a: [-.225, 1.4, 0], b: [-.285, 1.14, -.01], ra: .072, rb: .062 }, { a: [-.285, 1.14, -.01], b: [-.1, 1.13, .19], ra: .06, rb: .044 }, { c: [-.05, 1.14, .205], r: [.06, .045, .04] }], { blend: .022, cell: k.lod ? .05 : .034 }); k.pop(); });
}
function build(k) {
  gate(k); statue(k); flag(k, -22.5, -33.4, 11); if (k.lod) return;
  k.use('cobble', '#a59c8c', { scale: .7 }); k.drape(6.4, 13.4, -4.2, 3.6, .035, 3); k.drape(-6.2, -2.4, 1.5, 4.6, .035, 3);      // trodden stone apron at the foot of the gate
  k.tree(27, -20, 0, 7); k.tree(31, 9, 0, 6); k.tree(-26, 10, 0, 6.5); k.tree(-30, -14, 0, 7.5); k.tree(24, 22, 4, 2); k.tree(-14, 9, 4, 1.8); k.tree(21.5, 4.5, 4, 1.6); k.tree(-21.5, -8, 4, 1.7);
}
const lot = [[2.6, -62], [70, -62], [70, 62], [2.6, 62]], west = [[-1.6, -45], [-1.6, 45], [-36, 45], [-36, -45]];
export const places = [{ meta: { ka: 'ქიზიყის კარიბჭე', lon: 45.82947, lat: 41.61609, turn: 21, r: 95, near: 420, far: 5000, gone: [[16.4, -.9, 7], [-3.5, -1.6, 7], [-15.5, -2.9, 7]], clear: [lot, west], lawn: [[[8, -62], [70, -62], [70, -5], [20, -5], [8, -5]], [[8, 4.5], [70, 4.5], [70, 62], [8, 62]], [[20, -5], [70, -5], [70, 4.5], [20, 4.5]], [[-4, 5], [-4, 45], [-36, 45], [-36, 5]], [[-4, -45], [-4, -7], [-36, -7], [-36, -45]]], note: 'Real: place, line of the gate, round tower 5.9 m wide, block at the road, roofed corner, statue place, flagpole (map). Estimated: heights, arch, masonry, statue figure; no photo of this gate exists in the collection.' }, build }];
