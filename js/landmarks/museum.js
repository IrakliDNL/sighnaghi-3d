// Sighnaghi Museum on the terrace above the memorial wall. x runs along the building (north-west to south-east), z towards the park.
// Real: outline and direction (map); white walls, stepped red-brown hip roofs, low annex at the north end (drone photos 146, 147), smooth joints,
// slab plinth and barred windows (314), arched windows above the memorial wall (306), text of the name plate (235, 236).
// Estimated: all heights, number and places of the windows, the door. The wall and the terrace themselves are in square.js.
const X0 = 18.4, Z0 = -95, G0 = 768.09, ll = (x, z) => ({ lon: 45.92277+x/83343.4, lat: 41.61884-z/111066 });
const WH = ['conc', '#e3dfd6'], ROOF = ['mtile', '#93604f', { dirt: false }], TRIM = ['conc', '#efece4', { dirt: false }], PL = ['granite', '#a9a7a1'];
export const meta = {
  ka: 'სიღნაღის მუზეუმი', ...ll(X0, Z0), turn: -52.1, r: 40, near: 60, far: 4000, gone: [[[-23, 8], [-9.4, 8], [-9.4, 12.2], [4, 12.2], [4, 8], [21.2, 8], [21.2, -9.2], [8.2, -9.2], [8.2, -11.2], [-10.5, -11.2], [-10.5, -9.2], [-23, -9.2]]],
  clear: [[[-25, 12], [-12, 26], [14, 22], [22, 9], [22, -11], [8, -12.5], [-11, -12.5], [-24, -10.5]]], note: 'Museum. Real: outline (map), white walls, stepped red-brown roofs (drone photos), name plate. Estimated: heights, windows, door.'
};
export function build(k) {
  const lod = k.lod, T = G0+8.33-k.y0, low = Math.min(k.low(-22, 20, -11, 11), T)-1;
  // one part of the building: x0..x1, z0..z1, eaves e above the terrace, roof rise; sides that stand free: s, n, e, w
  const part = (x0, x1, z0, z1, e, rise, sides, o = {}) => {
    const P = { s: [[x1, z1], [x0, z1]], n: [[x0, z0], [x1, z0]], e: [[x1, z0], [x1, z1]], w: [[x0, z1], [x0, z0]] };
    for (const c of sides) { const [a, b] = P[c], L = Math.hypot(b[0]-a[0], b[1]-a[1]), n = Math.max(1, Math.round(L/(o.step || 3.4))), H = [], tr = ['conc', '#efece4', .14, .05];
      for (let i = 0; i < n; i++) { const u = L*(i+.5)/n; if (o.door === c && Math.abs(u-L/2) < 1.7) continue; if (e > 5.4) H.push({ u, w: 1.15, y: T+4.7, h: 1.9, arch: 1, fill: 'glass', deep: lod ? 0 : .26, sill: true, trim: tr }); H.push({ u, w: 1.0, y: T+1.45, h: 1.7, fill: 'glass', deep: lod ? 0 : .24, sill: true }); }
      if (o.door === c) H.push({ u: L/2, w: 1.9, y: T+.05, h: 2.6, fill: 'dWood', tint: '#6b4632', deep: lod ? 0 : .35, trim: tr }); if (o.plain?.includes(c)) H.length = 0;
      k.use(...WH).wall(a, b, low, T+e, { t: .4, holes: H }); if (lod) continue;
      const seg = (y, y2, out, tx) => { k.use(...tx); let u0 = -out; if (o.door === c && y < T+2.7) { k.slab(a, b, u0, L/2-1.1, y, y2, out); u0 = L/2+1.1; } k.slab(a, b, u0, L+out, y, y2, out); };
      seg(low, T+.95, .07, PL); seg(T+3.75, T+3.95, .1, TRIM); seg(T+e-.45, T+e-.2, .1, TRIM); seg(T+e-.2, T+e, .24, TRIM);
      // joints of the lower storey and iron bars before its windows
      k.use('conc', '#a9a49a', { dirt: false }); for (let y = T+1.3; y < T+3.7; y += .47) { let u0 = 0; for (const h of [...H.filter(h => h.y < y && h.y+h.h > y).sort((p, q) => p.u-q.u), null]) { const u1 = h ? h.u-h.w/2 : L; if (u1 > u0+.1) k.slab(a, b, u0, u1, y, y+.03, .008); if (h) u0 = h.u+h.w/2; } }
      const nx = (b[1]-a[1])/L, nz = -(b[0]-a[0])/L; for (const h of H) if (h.y < T+2 && h.fill === 'glass') { const f = u => [a[0]+(b[0]-a[0])*u/L+nx*.04, a[1]+(b[1]-a[1])*u/L+nz*.04]; k.lacePanel(f(h.u-.5), f(h.u+.5), h.y, h.y+h.h, 'bars', '#2c2d2e', .8); }
    }
    k.use(...ROOF).hip(x0, x1, z0, z1, T+e, rise, { over: .5, under: TRIM }); return part;
  };
  part(-22.4, -17.6, -6.2, 4.6, 4.6, 1.5, 'snw', { step: 3.2 });      // low annex at the north end
  part(-17.6, -8.7, -8.6, 7.2, 7.6, 2.3, 'snwe'); part(-8.7, 3.2, -10.5, 11.45, 8.6, 2.8, 'snwe', { door: 's' }); part(3.2, 12, -8.6, 7.2, 8.0, 2.4, 'sne'); part(12, 20.6, -8.6, 7.3, 6.9, 2.2, 'sne', { step: 3 });
  // steps and small porch at the door, name plate
  k.use(...PL); for (let i = 0; i < 2; i++) k.box(-4.5-.3*i, -1+.3*i, T-.4, T+.3-.15*i, 11.4, 12.4+.3*i, 'b'); if (lod) return; k.use('iron', '#3a3a3a', { dirt: false }); for (const x of [-4.6, -.9]) k.beam([x, T+3.0, 11.45], [x, T+3.35, 12.7], .05); k.use('tin', '#6b4038', { dirt: false }).lean(-4.9, -.6, 11.5, 12.8, T+3.45, T+3.05, { over: .05 });
  k.sign('საქართველოს ეროვნული მუზეუმი\nსიღნაღის მუზეუმი\nSIGNAGI MUSEUM\nGEORGIAN NATIONAL MUSEUM', -.35, T+1.75, 11.53, 1.0, .72, { bg: '#a9b0ae', fg: '#23282a', bold: false }); k.lamp(-2.75, T+3.0, 12.3, .8);
}
