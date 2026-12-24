// The old hill town. Outline and place of every house are real (map). The look is typical, learnt from photos, not surveyed house by house:
// ground floor of brick, banded stone or plaster with arched wooden doors, a wooden balcony with carved rails above the street, red tiles, iron lanterns.
import { rnd } from './geo.js';
import { LAY as K, SU, SV, hx, pick, W1, GR, frame, len, at, nor, wall, open, box, sbox, roof } from './shape.js';
const PL = ['#f1e4c4', '#efe9dd', '#ecd0c0', '#dfe2ea', '#ead7a8', '#f3efe6', '#e6c9a2', '#d9d3cb', '#e9dcc8'].map(hx), BOLD = ['#cb9484', '#dcbb8e', '#bcc8d4', '#d0ab92'].map(hx), BR = ['#cfb497', '#c09a7e', '#b5876d', '#c8aa8c'].map(hx), BAND = hx('#d9d2c4'), BASE = ['#b9b2a6', '#a9a49b', '#c4b9a6', '#8f9aa8'].map(hx);
const ROOF = ['#cf8d79', '#c17d69', '#d29a85', '#b57464', '#c98873'].map(hx), MT = ['#a4604f', '#915244', '#b06c58'].map(hx), OLDTIN = ['#a59a91', '#9a6a58', '#8f9a94'].map(hx), TRIM = ['#f6f3ea', '#f6f3ea', '#f1ead8', '#a9bedb', '#93bbb6', '#9a6a44', '#b4c0ae', '#c3c3d3'].map(hx), DOOR = ['#c98a4c', '#b87a42', '#d39a5c', '#8a5a3a', '#8fa3b8', '#9aa892'].map(hx), IRON = hx('#26282a'), POT = hx('#c4704c'), RISE = [.46, .44, .24, 0];
export function oldStyle(b, s) {
  const r = s.r, q = r(1), e = r(11), brick = pick(BR, r(7)); let wl = K.plaster, wc = pick(PL, r(2)), gl = K.plaster, gc = wc;
  if (b.t === 1) { wl = gl = q < .4 ? K.band : q < .7 ? K.thin : K.plaster; }
  else if (q < .48) gl = e < .50 ? K.plaster : e < .76 ? K.thin : K.band;
  else if (q < .74) { wl = K.thin; gl = e < .6 ? K.thin : K.band; }
  else if (q < .88) wl = gl = K.band;
  else { wc = gc = pick(BOLD, r(2)); gl = e < .5 ? K.plaster : K.thin; }
  const tone = l => l === K.thin ? brick : l === K.band ? BAND : wc; const t = r(3), rl = t < (b.t === 1 ? .55 : .66) ? K.clay : t < .90 ? K.mtile : K.tin;
  return Object.assign(s, { wl, wc: tone(wl), gl, gc: tone(gl), rl, rc: pick(rl === K.clay ? ROOF : rl === K.mtile ? MT : OLDTIN, r(4)), tc: pick(TRIM, r(5)), dc: pick(DOOR, r(6)), win: r(8) < .52 ? K.wWood : r(8) < .9 ? K.wWhite : K.wOld, wt: r(8) < .40 ? [255, 200, 146] : r(8) < .52 ? [226, 232, 196] : [255, 255, 255] });
}
const lit = r => [255, 255, 255, 1+(r*254|0)], LIT = [255, 255, 255, 6];
function arched(g, f, s, t, y, w, h, l, c, o, lod, ring, up = .40, all = true) {     // a door or window with a low round top, and a brick arch around it
  const R = w*up, k = lod ? 3 : up < .3 ? 5 : 8, P = [[-w/2, 0], [w/2, 0]]; for (let i = 0; i <= k; i++) { const a = Math.PI*i/k; P.push([Math.cos(a)*w/2, h-R+Math.sin(a)*R]); }
  g.face(P.map(([x, v]) => at(f, s, t+x, y+v, o)), nor(f, s), P.map(([x, v]) => [l === K.barn ? x/1.15 : x/w+.5, 1-v/h]), l, c); if (lod || !ring) return;
  const q = (x, v, d) => at(f, s, t+x, y+v, d), n = nor(f, s), W = .17, d = o+.045, e = P.slice(2), z = all ? [[w/2, 0], ...e, [-w/2, 0]] : e, out = z.map(([x, v], i) => all && i === 0 ? [x+W, v] : all && i === z.length-1 ? [x-W, v] : [x+x/(w/2)*W, v+(v-(h-R))/R*W]);
  for (let i = 0; i+1 < z.length; i++) { const a = z[i], b = z[i+1], A = out[i], B = out[i+1], u = i*.3; g.face([q(...a, d), q(...b, d), q(...B, d), q(...A, d)], n, [[0, u], [0, u+.3], [W*.9, u+.3], [W*.9, u]], ...ring); }
}
function win(g, f, s, t, y, w, h, S, k, lod, shut) {
  const br = S.wl === K.thin || S.wl === K.band, tl = br ? K.thin : K.plaster, tc = br ? BR[2] : S.tc, c = [...S.wt, 1+(S.r(k)*254|0)]; if (br && S.r(14) < .72 && w > .9) { arched(g, f, s, t, y, w, h+.12, S.win, c, .03, lod, [tl, tc], .19, false); if (!lod) sbox(g, f, s, t-w/2-.10, t+w/2+.10, y-.09, y, 0, .10, K.conc, GR, 'dlr'); if (!lod && shut) for (const e of [-1, 1]) wall(g, f, s, t+e*(w/2+.25)-.235, t+e*(w/2+.25)+.235, y+.01, y+h-.05, .05, K.barn, S.tc); return; }
  open(g, f, s, t, y, w, h, S.win, c); if (lod) return;
  sbox(g, f, s, t-w/2-.10, t+w/2+.10, y-.09, y, 0, .10, K.conc, GR, 'dlr'); sbox(g, f, s, t-w/2-.12, t+w/2+.12, y+h, y+h+.15, 0, .055, tl, tc, 'lr');
  if (shut) for (const e of [-1, 1]) { const m = t+e*(w/2+.25); wall(g, f, s, m-.235, m+.235, y+.01, y+h-.01, .05, K.barn, S.tc); }
}
function lantern(g, f, s, t, y, lod, lamps, ox, oz) {
  const p = at(f, s, t, y, .46); lamps.push(p[0]+ox, p[1], p[2]+oz, .55); if (lod) return; sbox(g, f, s, t-.018, t+.018, y-.26, y-.225, 0, .46, K.tin, IRON, 'b'); sbox(g, f, s, t-.02, t+.02, y-.52, y-.12, 0, .03, K.tin, IRON, 'td'); g.face([at(f, s, t, y-.50, .03), at(f, s, t, y-.24, .03), at(f, s, t, y-.24, .34)], nor(f, (s+2) & 3), [[0, 0], [.1, 0], [.1, .1]], K.tin, IRON);
  sbox(g, f, s, t-.085, t+.085, y-.20, y+.13, .375, .545, K.glass, LIT, 'td'); sbox(g, f, s, t-.13, t+.13, y+.13, y+.17, .33, .59, K.tin, IRON); sbox(g, f, s, t-.06, t+.06, y+.17, y+.25, .40, .52, K.tin, IRON, 'd'); sbox(g, f, s, t-.10, t+.10, y-.235, y-.20, .36, .56, K.tin, IRON, 't'); for (const e of [-1, 1]) sbox(g, f, s, t+e*.09-.012, t+e*.09+.012, y-.20, y+.13, .54, .56, K.tin, IRON, 'tdb');
}
const slope = (f, s, p) => { const n = nor(f, s), k = 1/Math.hypot(1, p); return [n[0]*p*k, k, n[2]*p*k]; };
function awning(g, f, s, t0, t1, y, o0, o1, p, l, c, tc, lod) {  // the roof runs on over the balcony
  const y1 = y-(o1-o0)*p, U = SU[l], V = SV[l], w = Math.hypot(o1-o0, y-y1), n = slope(f, s, p), q = [at(f, s, t0, y, o0), at(f, s, t1, y, o0), at(f, s, t1, y1, o1), at(f, s, t0, y1, o1)], uv = [[t0*U, 0], [t1*U, 0], [t1*U, w*V], [t0*U, w*V]];
  g.face(q, n, uv, l, c); g.face(q.map(v => [v[0], v[1]-.07, v[2]]), n.map(v => -v), [[t0*.5, 0], [t1*.5, 0], [t1*.5, w*.5], [t0*.5, w*.5]], K.wood, tc); if (lod) return y1; g.face([at(f, s, t0, y1-.14, o1), at(f, s, t1, y1-.14, o1), at(f, s, t1, y1+.01, o1), at(f, s, t0, y1+.01, o1)], nor(f, s), [[0, 0], [t1-t0, 0], [t1-t0, .1], [0, .1]], K.wood, tc);
  for (const [t, e] of [[t0, -1], [t1, 1]]) { const m = s < 2 ? f.d(0, 0, e) : f.d(e, 0, 0); g.face([at(f, s, t, y-.10, o0), at(f, s, t, y1-.14, o1), at(f, s, t, y1+.01, o1), at(f, s, t, y+.01, o0)], m, [[0, 0], [w, 0], [w, .1], [0, .1]], K.wood, tc); } return y1;
}
function balcony(g, L, f, s, t0, t1, y, yt, d, S, lod, iron) {  // floor, posts, carved rail and arches; yt = under the roof beam
  const n = Math.max(Math.round((t1-t0)/1.9), 1), st = (t1-t0)/n, tc = S.tc, N = nor(f, s), rail = iron ? 7 : 9, rc = iron ? pick([IRON, hx('#7fa79c'), hx('#dfe0dc')], S.r(61)) : tc, o = d-.07;
  const box = !iron && S.r(62) < .68, dn = box ? .36 : .17; sbox(g, f, s, t0, t1, y-dn, y, 0, d, K.wood, tc, 'b'); if (!lod) { sbox(g, f, s, t0-.03, t1+.03, y-.03, y+.03, d-.05, d+.04, K.wood, tc, 'b'); if (box) sbox(g, f, s, t0-.02, t1+.02, y-dn-.02, y-dn+.05, d-.05, d+.03, K.wood, tc, 'b'); }
  const lace = (a, b, oa, ob, ya, yb, u, l, c) => { const m = oa === ob ? N : s < 2 ? f.d(0, 0, a > (t0+t1)/2 ? 1 : -1) : f.d(a > (t0+t1)/2 ? 1 : -1, 0, 0); L.face([at(f, s, a, ya, oa), at(f, s, b, ya, ob), at(f, s, b, yb, ob), at(f, s, a, yb, oa)], m, [[0, 1], [u, 1], [u, 0], [0, 0]], l, c); };
  lace(t0+.05, t1-.05, o, o, y+.03, y+1.0, Math.round((t1-t0)/1.05), rail, rc); for (const t of [t0+.05, t1-.05]) lace(t, t, .02, o, y+.03, y+1.0, 1, rail, rc); sbox(g, f, s, t0, t1, y+.98, y+1.05, d-.12, d-.01, K.wood, tc, lod ? 'dlr' : '');
  if (iron && yt === null) return; for (let i = 0; i <= n; i++) { const t = Math.min(Math.max(t0+st*i, t0+.055), t1-.055); sbox(g, f, s, t-.05, t+.05, y, yt, d-.12, d-.02, K.wood, tc, 'td'); if (!lod) { sbox(g, f, s, t-.075, t+.075, yt-.62, yt-.54, d-.145, d+.005, K.wood, tc, 'tb'); if (box) continue; const c = [at(f, s, t, y-.17, .02), at(f, s, t, y-.72, .02), at(f, s, t, y-.17, d*.72)], m = s < 2 ? f.d(0, 0, 1) : f.d(1, 0, 0); g.face(c, m, [[0, 0], [0, .3], [.4, 0]], K.wood, tc); g.face(c, m.map(v => -v), [[0, 0], [0, .3], [.4, 0]], K.wood, tc); } }
  sbox(g, f, s, t0, t1, yt, yt+.16, d-.14, d, K.wood, tc, 'd'); if (!iron) { lace(t0+.05, t1-.05, o, o, yt-.62, yt+.01, n, 10, tc); if (!lod) for (const t of [t0+.05, t1-.05]) lace(t, t, .02, o, yt-.62, yt+.01, 1, 10, tc); }
  if (!lod) for (let i = 0; i < n; i++) if (S.r(70+i) < .5) { const t = t0+st*(i+.5), c = pick([[205, 90, 105, 255], [150, 175, 90, 255], [225, 150, 170, 255], [215, 70, 60, 255]], S.r(80+i)); sbox(g, f, s, t-.27, t+.27, y+.78, y+.96, d, d+.17, K.plaster, POT, 'b'); for (const [e, a] of [[.02, .10], [.15, -.06]]) L.face([at(f, s, t-.36, y+.80, d+e), at(f, s, t+.36, y+.80, d+e), at(f, s, t+.36, y+1.32, d+e+a), at(f, s, t-.36, y+1.32, d+e+a)], N, [[0, 1], [1, 1], [1, .2], [0, .2]], 0, c); }
}
export function oldBuilding(g, b, W, ox, oz, lod, L, lamps) {
  const S = oldStyle(b, { r: i => rnd(b.seed, i, 77) }), r = S.r, big = b.t > 1, F = b.F, fh = big ? 3.25 : 2.95; let lo = 1e9, hi = -1e9;
  for (const p of b.P) for (const [a, c] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 0]]) { const y = W.ground(p.x+a*p.hl*p.ux-c*p.hb*p.uz, p.z+a*p.hl*p.uz+c*p.hb*p.ux); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const wf = frame(b.P[0], 0, 0), m0 = at(wf, b.front, 0, 0, .5), gf = W.walk(m0[0], m0[2]), y0 = b.t === 1 ? Math.max(gf+.06, hi-1.9) : Math.max(gf+.14, hi-2.2), base = lo-.6;       // the front door stands at street level, whatever the slope behind
  const inside = (x, z, me) => { for (let j = 0; j < b.P.length; j++) if (j !== me) { const e = b.P[j], dx = x-e.x, dz = z-e.z; if (Math.abs(dx*e.ux+dz*e.uz) < e.hl && Math.abs(-dx*e.uz+dz*e.ux) < e.hb) return true; } return false; };
  b.P.forEach((p, i) => {
    const f = frame(p, ox, oz), w0 = frame(p, 0, 0); f.gy = gf; const small = i && p.hl*p.hb < b.P[0].hl*b.P[0].hb*.5, Q = small ? Math.max(F-1, 1) : F, y1 = b.t === 1 ? y0+2.3+r(20)*.4 : y0+Q*fh+.22, kind = b.roof === 3 ? 1 : b.roof, pr = RISE[kind]*(p.hb > 7 ? .75 : 1), yg = Q > 1 ? y0+fh : y1;
    const free = (s, t) => { const c = at(w0, s, t, 0, .45); return !inside(c[0], c[2], i); };
    for (let s = 0; s < 4; s++) {
      const h = len(f, s)/2; wall(g, f, s, -h, h, y0, yg, 0, S.gl, S.gc); if (Q > 1) wall(g, f, s, -h, h, yg, y1, 0, S.wl, S.wc); wall(g, f, s, -h-.04, h+.04, base, y0+(b.t === 1 || lod ? 0 : .32), lod ? 0 : .04, S.gl === K.plaster ? K.plaster : K.band, S.gl === K.plaster ? pick(BASE, r(9)) : BAND);
      if (!lod && b.t !== 1) { if (Q > 1 && r(13) < .7) sbox(g, f, s, -h-.04, h+.04, yg-.10, yg+.04, 0, .06, S.wl === K.plaster ? K.plaster : K.thin, S.wl === K.plaster ? S.tc : BR[2], 'b'); if (kind || s > 1) sbox(g, f, s, -h-.05, h+.05, y1-.34, y1-.16, 0, .10, S.wl === K.plaster ? K.plaster : K.thin, S.wl === K.plaster ? S.tc : BR[1], 'bt'); }
    }
    roof(g, f, kind, y1, b.t === 1 ? .25 : .42, pr, S.rl, S.rc, S.wl, S.wc, lod);
    if (b.t === 1) { if (i) return; const s = b.front, l = len(f, s), w = Math.min(l*.6, r(30) < .35 ? 2.2 : 1.0); arched(g, f, s, (r(31)-.5)*(l-w)*.7, y0-.05, w, Math.min(2.05, y1-y0-.15), K.barn, S.dc, .03, 1); return; }
    for (let s = 0; s < 4; s++) {
      const l = len(f, s), h = l/2; if (s < 2 && b.att >> s & 1) continue; const front = s === b.front && !i, back = s === (b.front^1) && !i, n = Math.floor((l-.7)/(big ? 2.7 : 2.35)); if (n < 1) continue; const st = l/n, T = k => -h+st*(k+.5), ring = S.gl === K.plaster ? null : [K.thin, BR[2]];
      // balcony: where, how wide
      let bal = null; const want = front ? r(40) < (big ? .5 : .92) : back && r(41) < .45; if (want && Q > 1) { const wide = r(42+s) < .74 || l < 6.5, t0 = wide ? -h+.05 : Math.max(-h+.05, (r(43)-.5)*l*.4-l*.28), t1 = wide ? h-.05 : Math.min(h-.05, t0+l*.56); let a = null, best = [0, 0]; for (let t = t0; t <= t1+.01; t += .5) { if (free(s, t)) { a ??= t; if (t-a > best[1]-best[0]) best = [a, t]; } else a = null; } if (best[1]-best[0] > 2.2) { const e = best[1] > t1-.51 ? t1 : best[1]; bal = [best[0], e, wide ? 0 : r(44) < .5 ? 1 : 0]; } }
      const door = front ? r(31)*n|0 : -1, gate = front && n > 3 && r(32) < .5 ? (door+2) % n : -1, shut = r(34) < .42;
      for (let q = 0; q < Q; q++) { const y = y0+q*fh, inB = t => bal && q === Q-1 && t > bal[0] && t < bal[1];
        for (let k = 0; k < n; k++) { const t = T(k), id = 100+s*61+q*17+k; if (!free(s, t)) continue;
          if (q === 0 && k === door) { arched(g, f, s, t, y-.04, big ? 1.5 : 1.12, 2.35, K.barn, S.dc, .03, lod, ring); if (!lod) { sbox(g, f, s, t-.012, t+.012, y, y+2.3, .03, .036, K.tin, IRON, 'td'); sbox(g, f, s, t-.85, t+.85, y-.9, y-.05, 0, .36, K.conc, GR, 'd'); } continue; }
          if (q === 0 && k === gate) { arched(g, f, s, t, y-.10, 2.05, 2.55, K.barn, S.dc, .03, lod, ring); if (!lod) sbox(g, f, s, t-.012, t+.012, y, y+2.45, .03, .036, K.tin, IRON, 'td'); continue; }
          if (!front && !inB(t) && r(id+300) < (q ? .30 : .52)) continue; if (front && q === 0 && r(id+300) < .18) continue;
          if (inB(t)) { open(g, f, s, t, y+.10, 1.05, 2.05, S.win, lit(r(id))); if (!lod) sbox(g, f, s, t-.62, t+.62, y+2.15, y+2.28, 0, .06, K.plaster, S.tc, 'lr'); } else if (big && b.t === 7 && q === 0) open(g, f, s, t, y+.35, 1.9, 2.0, K.shop, lit(r(id))); else win(g, f, s, t, y+(q ? .80 : .95), big ? 1.1 : .95, q ? 1.55 : 1.35, S, id, lod, shut && st > 2.1 && !(q && bal)); } }
      if (hi-lo > 2.6 && y0-lo > 2.5) for (let k = 0; k < n; k++) { const t = T(k), c = at(w0, s, t, 0, .4), e = W.ground(c[0], c[2]); if (y0-e > 2.45 && r(700+s*9+k) < .6 && free(s, t)) win(g, f, s, t, Math.max(e+.8, y0-1.9), .85, 1.15, S, 720+s*9+k, lod, false); }      // rooms below street level on the valley side
      if (bal) { const d = (bal[2] ? 1.0 : 1.18)+r(45)*.28, y = y0+(Q-1)*fh+.02, eave = kind === 1 || (kind === 0 && s > 1), ya = eave ? y1-.42*pr+.05 : y1-.12, pa = eave ? pr : .26, o0 = eave ? .42 : .02; if (bal[2] && r(46) < .5) balcony(g, L, f, s, bal[0], bal[1], y, null, d, S, lod, true); else { const ye = awning(g, f, s, bal[0]-.18, bal[1]+.18, ya, o0, d+.36, pa, S.rl, S.rc, S.tc, lod); balcony(g, L, f, s, bal[0], bal[1], y, ye+.36*pa-.24, d, S, lod, !!bal[2]); } }
      if (front) { if (!lod) { const e = r(47) < .5 ? 1 : -1, t = e*(h-.10), c = r(48) < .5 ? hx('#a8584a') : r(48) < .8 ? S.tc : hx('#8f979c'); sbox(g, f, s, t-.045, t+.045, y0-.2, y1-.35, .02, .11, K.tin, c, 'td'); if (kind === 0 && s > 1 || kind === 1) { const ye = y1-.42*pr; if (!bal) sbox(g, f, s, -h-.05, h+.05, ye-.07, ye+.04, .41, .52, K.tin, c, 'b'); }
        if (r(53) < .13) { const t0 = (r(54)-.5)*l*.7, H = (Q > 1 ? fh*1.5 : 2.6); for (let i = 0; i < 16; i++) { const v = r(130+i), u = t0+(r(150+i)-.5)*(1.1+2.6*v), w = .5+.35*r(170+i), y2 = y0-.1+v*H, o = .07+.12*r(190+i); if (Math.abs(u) < h) L.face([at(f, s, u-w, y2, o), at(f, s, u+w, y2, o+.05), at(f, s, u+w, y2+w*1.7, o), at(f, s, u-w, y2+w*1.7, o+.06)], nor(f, s), [[0, 1], [1, 1], [1, 0], [0, 0]], 0, [104+40*r(210+i), 132+26*r(230+i), 74, 255]); } } } if (l > 5 && r(49) < .55) { const t = T(Math.min(Math.max(door+(door > 0 ? -.5 : .5), 0), n-1)); if (free(s, t)) lantern(g, f, s, t, y0+2.62, lod, lamps, ox, oz); if (l > 13 && r(50) < .7) { const u = T(door > n/2 ? .5 : n-1.5); if (free(s, u) && Math.abs(u-t) > 5) lantern(g, f, s, u, y0+2.62, lod, lamps, ox, oz); } } }
    }
    if (!lod && !i && r(51) < .7) { const a = (r(52)-.5)*f.hl*1.2, e = .26, c = f.hb*.35, yb = y1+(f.hb*.65)*pr-.2; box(g, f, a-e, a+e, yb, y1+f.hb*pr+.75, c-e, c+e, K.thin, BR[1], 'd'); box(g, f, a-e-.05, a+e+.05, y1+f.hb*pr+.75, y1+f.hb*pr+.84, c-e-.05, c+e+.05, K.clay, S.rc); }
  });
}
