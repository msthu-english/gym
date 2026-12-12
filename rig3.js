// Mẫu nhân vật v3: người giải phẫu màu xám, cơ được tập tô xanh chanh – vẫn chuyển động
(function () {
  const { smooth, STY } = window.RIG._;
  const NS = 'http://www.w3.org/2000/svg';
  let uid = 0;
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const f1 = v => v.toFixed(1);
  const unit = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const lerpP = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];

  const SZ = {
    m: { ua: [11.5, 11.5, 8], fa: [9, 9.5, 6], th: [17, 15.5, 10], sh: [10.5, 11.5, 6], tor: STY.m.tor, torF: STY.m.torF },
    f: { ua: [9, 9, 6.6], fa: [7, 7.4, 4.8], th: [17.5, 15, 9], sh: [9, 10, 5.2], tor: [[0, 7.5, 13], [0.14, 7, 11.5], [0.44, 5, 5], [0.7, 10.5, 6.5], [0.8, 11, 6.5], [1, 7, 7]], torF: [[0, 15], [0.16, 13.5], [0.44, 9], [0.75, 13], [1, 13.5]] }
  };
  function widthAt(tab, f) {
    if (f <= tab[0][0]) return tab[0].slice(1);
    for (let i = 1; i < tab.length; i++) if (f <= tab[i][0]) { const a = tab[i - 1], b = tab[i], k = (f - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k); }
    return tab[tab.length - 1].slice(1);
  }
  // Khối thon, có thể lệch sang một bên (off) và chỉ lấy một đoạn [a0, a1] của xương
  function cap(p, q, w0, wm, w1, mp = 0.4, off = 0, a0 = 0, a1 = 1) {
    const d = unit(p, q), n = [-d[1], d[0]];
    const P0 = lerpP(p, q, a0), P1 = lerpP(p, q, a1), o = [n[0] * off, n[1] * off];
    const A = [P0[0] + o[0], P0[1] + o[1]], Bq = [P1[0] + o[0], P1[1] + o[1]], M = lerpP(A, Bq, mp);
    const S = (c, w, s) => [c[0] + n[0] * w * 0.58 * s, c[1] + n[1] * w * 0.58 * s];
    const T = (c, w, s) => [c[0] + d[0] * w * 0.6 * s, c[1] + d[1] * w * 0.6 * s];
    return smooth([S(A, w0, 1), S(M, wm, 1), S(Bq, w1, 1), T(Bq, w1, 1), S(Bq, w1, -1), S(M, wm, -1), S(A, w0, -1), T(A, w0, -1)]);
  }
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0];

  function body(svg, sex, front, ex) {
    const z = SZ[sex === 'f' ? 'f' : 'm'], female = sex === 'f', id = 'a' + (++uid);
    const PR = new Set(ex.m || []), SE = new Set(ex.m2 || []);
    const defs = el('defs', {}, svg);
    const grad = (name, a, b) => { const g = el('linearGradient', { id: id + name, x1: 0, y1: 0, x2: 1, y2: 1 }, defs); el('stop', { offset: 0, 'stop-color': a }, g); el('stop', { offset: 1, 'stop-color': b }, g); return `url(#${id + name})`; };
    const C = {
      base: [grad('b', '#c9ced2', '#9aa2a8'), grad('bf', '#8d959b', '#6b737a')],
      mus: [grad('n', '#e4e7e9', '#b4bbc0'), grad('nf', '#a5acb2', '#7f878d')],
      pri: [grad('p', '#e2ff4a', '#86c90c'), grad('pf', '#a9d21a', '#5f8f08')],
      sec: [grad('s', '#a7c75e', '#62822a'), grad('sf', '#7c964a', '#4b6421')]
    };
    const col = (m, far) => (PR.has(m) ? C.pri : SE.has(m) ? C.sec : C.mus)[far && !front ? 1 : 0];
    const line = { stroke: '#4a535b', 'stroke-width': .55, 'stroke-linejoin': 'round' };
    const P = (fill) => el('path', Object.assign({ fill }, line), svg);
    const fi = front ? 0 : 1;
    const E = {};
    E.shadow = el('ellipse', { rx: 36, ry: 4, fill: '#000', opacity: .4 }, svg);
    const limbSet = (far) => {
      const f = far ? fi : 0, o = {};
      o.ua = P(C.base[f]); o.fa = P(C.base[f]); o.hd = P(C.base[f]);
      o.fore = P(col('forearms', far)); o.tri = P(col('triceps', far)); o.bic = P(col('biceps', far)); o.del = P(col('shoulders', far));
      o.th = P(C.base[f]); o.sh = P(C.base[f]); o.ft = P(C.base[f]);
      o.ham = P(col('hamstrings', far)); o.quad = P(col('quads', far)); o.calf = P(col('calves', far));
      return o;
    };
    // thứ tự vẽ: phía xa → thân → phía gần
    const far = limbSet(true);
    // chân xa vẽ trước tay xa
    E.ua2 = far.ua; E.th2 = far.th;
    E.tail = female && !front ? P(grad('h', '#8d959b', '#6b737a')) : null;
    E.torso = P(C.base[0]);
    E.glute = front ? null : P(col('glutes'));
    E.lowb = front ? null : P(col('lowerback'));
    E.lats = P(col('lats'));
    E.obl = [P(col('obliques'))].concat(front ? [P(col('obliques'))] : []);
    E.abs = P(col('abs'));
    E.absL = el('path', { fill: 'none', stroke: '#4a535b', 'stroke-width': .5 }, svg);
    E.chest = [P(col('chest'))].concat(front ? [P(col('chest'))] : []);
    E.traps = P(col('traps'));
    E.neck = P(C.base[0]);
    E.head = el('circle', Object.assign({ r: 10.8, fill: C.base[0] }, line), svg);
    E.ear = front ? null : el('ellipse', { rx: 2, ry: 3, fill: '#8d959b' }, svg);
    E.nose = front ? null : el('circle', { r: 1.8, fill: '#b7bec3' }, svg);
    const near = limbSet(false);
    E.ua1 = near.ua; E.th1 = near.th;
    // sắp xếp lại: phía xa phải nằm dưới thân
    const firstBody = E.tail || E.torso;
    Object.values(far).forEach(e => svg.insertBefore(e, firstBody));
    // trong góc nghiêng: chân gần trước, tay gần sau cùng
    ['th', 'sh', 'ft', 'ham', 'quad', 'calf'].forEach(k => svg.insertBefore(near[k], near.ua));

    const setD = (e, d) => e && e.setAttribute('d', d);
    function limbs(o, arm, leg, ftTip, tn, B) {
      const [s0, e0, w0] = arm, ud = unit(s0, e0), fd = unit(e0, w0);
      let s = cross(ud, fd); if (Math.abs(s) < 0.12) s = (-ud[1] * tn[0] + ud[0] * tn[1]) >= 0 ? 1 : -1; s = s > 0 ? 1 : -1; // phía cơ nhị đầu
      setD(o.ua, cap(s0, e0, ...z.ua)); setD(o.fa, cap(e0, w0, ...z.fa, 0.3));
      const hd = [w0[0] + fd[0] * 6.5, w0[1] + fd[1] * 6.5]; setD(o.hd, cap(w0, hd, z.fa[2], z.fa[2] * 1.3, z.fa[2], 0.55));
      if (B.front) { setD(o.bic, cap(s0, e0, z.ua[0] * .55, z.ua[1] * .75, z.ua[2] * .5, .5, 0, .25, .9)); setD(o.tri, ''); }
      else {
        setD(o.bic, cap(s0, e0, z.ua[0] * .4, z.ua[1] * .55, z.ua[2] * .35, .55, s * z.ua[1] * .2, .28, .9));
        setD(o.tri, cap(s0, e0, z.ua[0] * .45, z.ua[1] * .55, z.ua[2] * .35, .4, -s * z.ua[1] * .2, .22, .88));
      }
      setD(o.del, cap(s0, e0, z.ua[0] * 1.05, z.ua[1] * .95, z.ua[2] * .5, .25, 0, -0.08, .4));
      setD(o.fore, cap(e0, w0, z.fa[0] * .75, z.fa[1] * .8, z.fa[2] * .5, .3, 0, .04, .7));
      const [h0, k0, a0] = leg, td = unit(h0, k0), sd = unit(k0, a0);
      let s2 = cross(td, sd); if (Math.abs(s2) < 0.12) s2 = (-td[1] * tn[0] + td[0] * tn[1]) >= 0 ? -1 : 1; s2 = s2 > 0 ? 1 : -1; // phía đùi sau
      setD(o.th, cap(h0, k0, ...z.th, 0.3)); setD(o.sh, cap(k0, a0, ...z.sh, 0.3));
      if (B.front) { setD(o.quad, cap(h0, k0, z.th[0] * .7, z.th[1] * .75, z.th[2] * .55, .45, 0, .12, .95)); setD(o.ham, ''); setD(o.calf, cap(k0, a0, z.sh[0] * .55, z.sh[1] * .75, z.sh[2] * .4, .35, 0, .1, .7)); }
      else {
        setD(o.quad, cap(h0, k0, z.th[0] * .5, z.th[1] * .62, z.th[2] * .45, .45, -s2 * z.th[1] * .2, .14, .95));
        setD(o.ham, cap(h0, k0, z.th[0] * .45, z.th[1] * .5, z.th[2] * .4, .45, s2 * z.th[1] * .24, .2, .9));
        setD(o.calf, cap(k0, a0, z.sh[0] * .5, z.sh[1] * .72, z.sh[2] * .35, .3, s2 * z.sh[1] * .18, .08, .72));
      }
      const fdir = unit(a0, ftTip), heel = [a0[0] - fdir[0] * 3, a0[1] - fdir[1] * 3], toe = [a0[0] + fdir[0] * 11, a0[1] + fdir[1] * 11];
      setD(o.ft, cap(heel, toe, 6.5, 6.5, 4.8, .3));
    }
    function draw(B) {
      const L = Math.hypot(B.sh[0] - B.hip[0], B.sh[1] - B.hip[1]) || 1, td = [(B.sh[0] - B.hip[0]) / L, (B.sh[1] - B.hip[1]) / L];
      const tn = B.front ? [1, 0] : [-td[1], td[0]];
      const tab = B.front ? z.torF.map(r => [r[0], r[1], r[1]]) : z.tor;
      const tp = (f, k, side) => { const w = widthAt(tab, f)[side ? 1 : 0] * k * (side ? -1 : 1); return [B.hip[0] + td[0] * L * f + tn[0] * w, B.hip[1] + td[1] * L * f + tn[1] * w]; };
      const band = (f0, f1, side, k0, k1) => { const fs = []; for (let i = 0; i <= 4; i++) fs.push(f0 + (f1 - f0) * i / 4); return smooth(fs.map(f => tp(f, k1, side)).concat(fs.slice().reverse().map(f => tp(f, k0, side)))); };
      const quad = (pts) => smooth(pts);
      limbs(far, B.arm2, B.leg2, B.ft2, tn, B);
      limbs(near, B.arm1, B.leg1, B.ft1, tn, B);
      // thân
      const fsT = [0, .14, .3, .44, .6, .7, .8, .9, 1];
      setD(E.torso, smooth(fsT.map(f => tp(f, 1, 0)).concat(fsT.slice().reverse().map(f => tp(f, 1, 1)))));
      if (B.front) {
        setD(E.chest[0], quad([tp(.66, .06, 1), tp(.64, .85, 1), tp(.82, .98, 1), tp(.96, .9, 1), tp(.96, .06, 1)]));
        setD(E.chest[1], quad([tp(.66, .06, 0), tp(.64, .85, 0), tp(.82, .98, 0), tp(.96, .9, 0), tp(.96, .06, 0)]));
        setD(E.abs, quad([tp(.12, .36, 1), tp(.6, .38, 1), tp(.6, .38, 0), tp(.12, .36, 0)]));
        setD(E.obl[0], quad([tp(.16, .48, 1), tp(.58, .5, 1), tp(.56, .9, 1), tp(.2, .9, 1)]));
        setD(E.obl[1], quad([tp(.16, .48, 0), tp(.58, .5, 0), tp(.56, .9, 0), tp(.2, .9, 0)]));
        setD(E.lats, quad([tp(.6, .55, 1), tp(.68, .98, 1), tp(.6, .98, 1)]) + quad([tp(.6, .55, 0), tp(.68, .98, 0), tp(.6, .98, 0)]));
        setD(E.traps, quad([tp(.97, .2, 1), tp(1.02, .7, 1), tp(1.02, .2, 1)]) + quad([tp(.97, .2, 0), tp(1.02, .7, 0), tp(1.02, .2, 0)]));
        const ab = [.24, .36, .48].map(f => `M${f1(tp(f, .34, 1)[0])},${f1(tp(f, .34, 1)[1])}L${f1(tp(f, .34, 0)[0])},${f1(tp(f, .34, 0)[1])}`).join('');
        E.absL.setAttribute('d', ab + `M${f1(tp(.14, 0, 0)[0])},${f1(tp(.14, 0, 0)[1])}L${f1(tp(.98, 0, 0)[0])},${f1(tp(.98, 0, 0)[1])}`);
      } else {
        setD(E.chest[0], band(.62, .95, 0, .1, .97));
        setD(E.abs, band(.1, .6, 0, .2, .92));
        setD(E.obl[0], quad([tp(.16, .1, 0), tp(.56, .15, 0), tp(.56, .2, 1), tp(.18, .3, 1)]));
        setD(E.lats, band(.48, .86, 1, .15, .94));
        setD(E.lowb, band(.12, .5, 1, .1, .86));
        setD(E.traps, band(.86, 1.03, 1, .05, .92));
        setD(E.glute, band(-.16, .16, 1, .05, 1.08));
        E.absL.setAttribute('d', [.24, .36, .48].map(f => `M${f1(tp(f, .25, 0)[0])},${f1(tp(f, .25, 0)[1])}L${f1(tp(f, .88, 0)[0])},${f1(tp(f, .88, 0)[1])}`).join(''));
      }
      setD(E.neck, cap(B.sh, B.neck, 9, 8, 8, .5));
      const H = B.head, up = unit(B.sh, B.neck), nn = B.front ? [0, 0] : [-up[1], up[0]];
      const at = (a, b) => [H[0] + nn[0] * a + up[0] * b, H[1] + nn[1] * a + up[1] * b];
      E.head.setAttribute('cx', f1(H[0])); E.head.setAttribute('cy', f1(H[1]));
      if (E.ear) { const e = at(-1, -1); E.ear.setAttribute('cx', f1(e[0])); E.ear.setAttribute('cy', f1(e[1])); const n = at(10.6, -1); E.nose.setAttribute('cx', f1(n[0])); E.nose.setAttribute('cy', f1(n[1])); }
      if (E.tail) { const A = at(-10, 4), T = [A[0] - nn[0] * 6, A[1] + 22]; setD(E.tail, cap(A, T, 6, 8, 2, .3)); }
      const fx = (B.leg1[2][0] + B.leg2[2][0] + B.hip[0]) / 3;
      E.shadow.setAttribute('cx', f1(fx)); E.shadow.setAttribute('cy', 192);
    }
    return { E, draw };
  }
  window.RIG3 = { body };
})();
