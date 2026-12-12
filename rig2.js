// Mẫu nhân vật v2: tay chân thon có bắp, mặt, tóc, quần áo chi tiết, đổ bóng
(function () {
  const { mv, smooth, torsoPath, STY } = window.RIG._;
  const NS = 'http://www.w3.org/2000/svg';
  let uid = 0;
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const f1 = v => v.toFixed(1);

  const P2 = {
    f: {
      skin: ['#f6cfb2', '#dcab8b'], skinHi: '#fde3cf', line: '#7a4a35', hair: '#3b2418', hairHi: '#5c3a28',
      top: '#ff3d7f', topHi: '#ff86ae', bot: ['#1c1f2b', '#14161f'], botHi: '#363a4f', stripe: '#ff3d7f',
      shoe: ['#f3f5f8', '#c3c9d3'], sole: '#ff3d7f', tie: '#ff3d7f', lip: '#e0445e', lash: '#1a0f0a', blush: '#ff8f9a',
      ua: [7.6, 7.6, 5.8], fa: [5.8, 6.2, 4.2], th: [17.5, 15, 8.6], sh: [8.6, 9.8, 4.9], shortLen: 0.4,
      tor: [[0, 7.5, 13.5], [0.14, 7, 12], [0.44, 4.6, 4.6], [0.66, 9, 6], [0.76, 11.8, 6], [0.88, 8, 6], [1, 5.8, 6]],
      torF: [[0, 15.5], [0.16, 14], [0.44, 8.2], [0.7, 12.5], [0.8, 12.8], [1, 12]],
      topR: [0.64, 0.9], botR: [0, 0.2]
    },
    m: {
      skin: ['#e5aa82', '#c08a66'], skinHi: '#f3c3a0', line: '#6a3e28', hair: '#1f1712', hairHi: '#3a2c22',
      top: '#2f8fff', topHi: '#62aaff', bot: ['#283249', '#1e2638'], botHi: '#38445f', stripe: '#2ee6a6',
      shoe: ['#2a3340', '#1d242e'], sole: '#f3f5f8', tie: null, lip: '#b9725f',
      ua: [11, 11.2, 8], fa: [8.2, 8.8, 6], th: [16, 14.5, 10], sh: [10, 11, 6], shortLen: 0.6,
      tor: STY.m.tor, torF: STY.m.torF, topR: [0.03, 0.97], botR: [0, 0.16]
    }
  };

  // Khối thon 2 đầu, phình ở giữa (bắp tay, bắp chân)
  function capsule(p, q, w0, wm, w1, mp = 0.38) {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, d = [dx / L, dy / L], n = [-d[1], d[0]];
    const m = [p[0] + dx * mp, p[1] + dy * mp];
    const S = (c, w, s) => [c[0] + n[0] * w * 0.58 * s, c[1] + n[1] * w * 0.58 * s];
    const T = (c, w, s) => [c[0] + d[0] * w * 0.62 * s, c[1] + d[1] * w * 0.62 * s];
    return smooth([S(p, w0, 1), S(m, wm, 1), S(q, w1, 1), T(q, w1, 1), S(q, w1, -1), S(m, wm, -1), S(p, w0, -1), T(p, w0, -1)]);
  }
  const lerpP = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  const unit = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

  function body(svg, sex, front) {
    const c = P2[sex === 'f' ? 'f' : 'm'], female = sex === 'f', id = 'g' + (++uid);
    const defs = el('defs', {}, svg);
    const grad = (name, a, b) => { const g = el('linearGradient', { id: id + name, x1: 0, y1: 0, x2: 1, y2: 1 }, defs); el('stop', { offset: 0, 'stop-color': a }, g); el('stop', { offset: 1, 'stop-color': b }, g); return `url(#${id + name})`; };
    const SK = grad('sk', c.skinHi, c.skin[0]), SKF = grad('skf', c.skin[0], c.skin[1]);
    const TOP = grad('tp', c.topHi, c.top), BOT = grad('bt', c.botHi, c.bot[0]), HAIR = grad('hr', c.hairHi, c.hair);
    const fi = front ? 0 : 1;
    const skFar = front ? SK : SKF, botFar = front ? BOT : c.bot[1];
    const outline = { stroke: c.line, 'stroke-opacity': .28, 'stroke-width': .8, 'stroke-linejoin': 'round' };
    const P = (fill, extra) => el('path', Object.assign({ fill }, outline, extra || {}), svg);
    const E = {};
    E.shadow = el('ellipse', { rx: 36, ry: 4, fill: '#000', opacity: .38 }, svg);
    // phía xa
    E.ua2 = P(skFar); E.fa2 = P(skFar); E.hd2 = P(skFar);
    E.th2 = P(skFar); E.sh2 = P(skFar);
    E.sho2 = P(botFar);
    E.ft2 = P(c.shoe[fi]); E.so2 = P(c.sole, { stroke: 'none' });
    E.tail = female && !front ? P(HAIR) : null;
    E.tie = female && !front ? el('circle', { r: 2.4, fill: c.tie }, svg) : null;
    // thân
    E.torso = P(SK);
    E.abs = !front && !female ? null : null;
    E.bot = P(BOT);
    E.top = P(TOP);
    E.strap = female ? el('path', { fill: 'none', stroke: c.top, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, svg) : null;
    E.neck = P(SK);
    // đầu
    E.hair = el('circle', { r: 12.2, fill: HAIR }, svg);
    E.sideHair = female && front ? [P(HAIR), P(HAIR)] : null;
    E.face = el('circle', Object.assign({ r: 10.7, fill: SK }, outline), svg);
    E.ear = front ? null : el('ellipse', { rx: 2.2, ry: 3, fill: c.skin[1] }, svg);
    E.fringe = el('path', { fill: HAIR }, svg);
    E.eyes = front ? [el('circle', { r: 1.25, fill: '#2a1d17' }, svg), el('circle', { r: 1.25, fill: '#2a1d17' }, svg)] : [el('circle', { r: 1.3, fill: '#2a1d17' }, svg)];
    E.brows = (front ? [0, 1] : [0]).map(() => el('line', { stroke: c.hair, 'stroke-width': 1.2, 'stroke-linecap': 'round' }, svg));
    E.blush = female ? (front ? [0, 1] : [0]).map(() => el('ellipse', { rx: 2.6, ry: 1.5, fill: c.blush, opacity: .45 }, svg)) : null;
    E.lash = female ? (front ? [0, 1] : [0]).map(() => el('path', { fill: 'none', stroke: c.lash, 'stroke-width': 1, 'stroke-linecap': 'round' }, svg)) : null;
    E.nose = front ? null : el('circle', { r: 1.9, fill: c.skin[0] }, svg);
    E.mouth = el('path', { fill: 'none', stroke: c.lip, 'stroke-width': 1.1, 'stroke-linecap': 'round' }, svg);
    // phía gần
    E.th1 = P(SK); E.sh1 = P(SK);
    E.sho1 = P(BOT);
    E.stripe = el('path', { fill: 'none', stroke: c.stripe, 'stroke-width': 1.3, opacity: .85, 'stroke-linecap': 'round' }, svg);
    E.ft1 = P(c.shoe[0]); E.so1 = P(c.sole, { stroke: 'none' });
    E.ua1 = P(SK); E.fa1 = P(SK); E.hd1 = P(SK);
    E.cap = !front ? el('path', { fill: 'none', stroke: c.skinHi, 'stroke-width': 1.2, opacity: .6, 'stroke-linecap': 'round' }, svg) : null;

    const setD = (e, d) => e && e.setAttribute('d', d);
    const setC = (e, p) => { e.setAttribute('cx', f1(p[0])); e.setAttribute('cy', f1(p[1])); };
    function shoe(eUp, eSole, ankle, toeTip) {
      const fd = unit(ankle, toeTip), heel = [ankle[0] - fd[0] * 3.5, ankle[1] - fd[1] * 3.5], toe = [ankle[0] + fd[0] * 11.5, ankle[1] + fd[1] * 11.5];
      setD(eUp, capsule(heel, toe, 7.5, 8, 6.2, 0.3));
      let s = [-fd[1], fd[0]]; if (s[1] < 0 || (Math.abs(s[1]) < 0.2 && s[0] > 0)) s = [-s[0], -s[1]];
      const o = 3.2, h2 = [heel[0] + s[0] * o, heel[1] + s[1] * o], t2 = [toe[0] + s[0] * o * 0.8, toe[1] + s[1] * o * 0.8];
      setD(eSole, capsule(h2, t2, 2.6, 2.8, 2.3, 0.4));
    }
    function hand(e, wrist, elbow) {
      const d = unit(elbow, wrist), tip = [wrist[0] + d[0] * 6.5, wrist[1] + d[1] * 6.5];
      setD(e, capsule([wrist[0] - d[0], wrist[1] - d[1]], tip, c.fa[2] * 0.95, c.fa[2] * 1.25, c.fa[2] * 0.95, 0.55));
    }

    function draw(B) {
      // tay chân
      setD(E.ua1, capsule(B.arm1[0], B.arm1[1], ...c.ua)); setD(E.fa1, capsule(B.arm1[1], B.arm1[2], ...c.fa, 0.3)); hand(E.hd1, B.arm1[2], B.arm1[1]);
      setD(E.ua2, capsule(B.arm2[0], B.arm2[1], ...c.ua)); setD(E.fa2, capsule(B.arm2[1], B.arm2[2], ...c.fa, 0.3)); hand(E.hd2, B.arm2[2], B.arm2[1]);
      setD(E.th1, capsule(B.leg1[0], B.leg1[1], ...c.th, 0.3)); setD(E.sh1, capsule(B.leg1[1], B.leg1[2], ...c.sh, 0.3));
      setD(E.th2, capsule(B.leg2[0], B.leg2[1], ...c.th, 0.3)); setD(E.sh2, capsule(B.leg2[1], B.leg2[2], ...c.sh, 0.3));
      if (E.sho1) {
        const ow = female ? 0.8 : 2, L1 = c.shortLen;
        setD(E.sho1, capsule(B.leg1[0], lerpP(B.leg1[0], B.leg1[1], L1), c.th[0] + ow, c.th[0] + ow, c.th[1] + ow, 0.5));
        setD(E.sho2, capsule(B.leg2[0], lerpP(B.leg2[0], B.leg2[1], L1), c.th[0] + ow, c.th[0] + ow, c.th[1] + ow, 0.5));
      }
      // sọc quần
      const k1 = lerpP(B.leg1[0], B.leg1[1], c.shortLen - 0.04);
      E.stripe.setAttribute('d', `M${f1(B.leg1[0][0])},${f1(B.leg1[0][1])}L${f1(k1[0])},${f1(k1[1])}`);
      shoe(E.ft1, E.so1, B.leg1[2], B.ft1); shoe(E.ft2, E.so2, B.leg2[2], B.ft2);
      // thân + quần áo
      setD(E.torso, torsoPath(B, c, 0, 1, 0));
      setD(E.top, torsoPath(B, c, c.topR[0], c.topR[1], 0.7));
      setD(E.bot, torsoPath(B, c, c.botR[0], c.botR[1], 0.8));
      const L = Math.hypot(B.sh[0] - B.hip[0], B.sh[1] - B.hip[1]) || 1, td = [(B.sh[0] - B.hip[0]) / L, (B.sh[1] - B.hip[1]) / L], tn = B.front ? [1, 0] : [-td[1], td[0]];
      const tp = (f, w) => [B.hip[0] + td[0] * L * f + tn[0] * w, B.hip[1] + td[1] * L * f + tn[1] * w];
      if (E.strap) {
        if (B.front) E.strap.setAttribute('d', `M${f1(tp(0.84, 7)[0])},${f1(tp(0.84, 7)[1])}L${f1(tp(1.02, 6)[0])},${f1(tp(1.02, 6)[1])}M${f1(tp(0.84, -7)[0])},${f1(tp(0.84, -7)[1])}L${f1(tp(1.02, -6)[0])},${f1(tp(1.02, -6)[1])}`);
        else E.strap.setAttribute('d', `M${f1(tp(0.84, 5)[0])},${f1(tp(0.84, 5)[1])}Q${f1(tp(0.97, 4)[0])},${f1(tp(0.97, 4)[1])} ${f1(tp(1.03, -1)[0])},${f1(tp(1.03, -1)[1])}`);
      }
      setD(E.neck, capsule(B.sh, B.neck, 7.5, 7, 7, 0.5));
      // đầu
      const H = B.head, hv = unit(B.sh, B.neck), hd = [-hv[0], -hv[1]]; // hd: hướng xuống cằm
      const up = hv, nn = B.front ? [0, 0] : [-hv[1], hv[0]];
      const at = (a, b) => [H[0] + nn[0] * a + up[0] * b, H[1] + nn[1] * a + up[1] * b];
      if (B.front) {
        setC(E.hair, [H[0], H[1] - 1.8]); setC(E.face, [H[0], H[1] + 1.2]);
        setC(E.eyes[0], [H[0] - 3.8, H[1] + 0.6]); setC(E.eyes[1], [H[0] + 3.8, H[1] + 0.6]);
        if (E.lash) [-1, 1].forEach((s, i) => { E.lash[i].setAttribute('d', `M${f1(H[0] + s * 2.4)},${f1(H[1] - 0.6)}Q${f1(H[0] + s * 3.8)},${f1(H[1] - 1.6)} ${f1(H[0] + s * 5.4)},${f1(H[1] - 0.9)}`); E.blush[i].setAttribute('cx', f1(H[0] + s * 5.6)); E.blush[i].setAttribute('cy', f1(H[1] + 3.6)); });
        E.brows.forEach((b, i) => { const s = i ? 1 : -1; b.setAttribute('x1', f1(H[0] + s * 2.2)); b.setAttribute('y1', f1(H[1] - 2.6)); b.setAttribute('x2', f1(H[0] + s * 5.6)); b.setAttribute('y2', f1(H[1] - 2.9)); });
        E.mouth.setAttribute('d', `M${f1(H[0] - 2.4)},${f1(H[1] + 5.6)}Q${f1(H[0])},${f1(H[1] + 7.2)} ${f1(H[0] + 2.4)},${f1(H[1] + 5.6)}`);
        E.fringe.setAttribute('d', `M${f1(H[0] - 10.5)},${f1(H[1] - 2)}Q${f1(H[0] - 3)},${f1(H[1] - 9)} ${f1(H[0] + 10.5)},${f1(H[1] - 2.5)}L${f1(H[0] + 9)},${f1(H[1] - 9)}Q${f1(H[0])},${f1(H[1] - 15.5)} ${f1(H[0] - 9)},${f1(H[1] - 9)}Z`);
        if (E.sideHair) [-1, 1].forEach((s, i) => setD(E.sideHair[i], capsule([H[0] + s * 9.5, H[1] - 4], [H[0] + s * 12, H[1] + 22], 5.5, 6.5, 3, 0.4)));
      } else {
        setC(E.hair, at(-1.4, 1)); setC(E.face, at(2.2, -1.3));
        const ear = at(-1.2, -1.2); E.ear.setAttribute('cx', f1(ear[0])); E.ear.setAttribute('cy', f1(ear[1]));
        setC(E.eyes[0], at(7.8, 1.3));
        if (E.lash) { const l0 = at(6.4, 2.3), l1 = at(8.4, 2.6), l2 = at(9.4, 3.6); E.lash[0].setAttribute('d', `M${f1(l0[0])},${f1(l0[1])}Q${f1(l1[0])},${f1(l1[1])} ${f1(l2[0])},${f1(l2[1])}`); const bl = at(7.4, -2.6); E.blush[0].setAttribute('cx', f1(bl[0])); E.blush[0].setAttribute('cy', f1(bl[1])); }
        const b0 = at(5.8, 4.3), b1 = at(9.8, 3.8); E.brows[0].setAttribute('x1', f1(b0[0])); E.brows[0].setAttribute('y1', f1(b0[1])); E.brows[0].setAttribute('x2', f1(b1[0])); E.brows[0].setAttribute('y2', f1(b1[1]));
        setC(E.nose, at(12.4, -0.8));
        const m0 = at(8.6, -4.8), m1 = at(11, -4.3); E.mouth.setAttribute('d', `M${f1(m0[0])},${f1(m0[1])}L${f1(m1[0])},${f1(m1[1])}`); if (female) E.mouth.setAttribute('stroke-width', 1.8);
        // tóc mái phủ đỉnh đầu
        const a = at(-11.5, 2), b = at(-2, 12.6), cc = at(8.5, 9.8), d = at(5.5, 6.2), e = at(-3, 7.5);
        E.fringe.setAttribute('d', `M${f1(a[0])},${f1(a[1])}Q${f1(b[0])},${f1(b[1])} ${f1(cc[0])},${f1(cc[1])}Q${f1(d[0])},${f1(d[1])} ${f1(e[0])},${f1(e[1])}Z`);
        if (E.tail) {
          const A = at(-10.5, 4.5), T = [A[0] - nn[0] * 7, A[1] + 27];
          setD(E.tail, capsule(A, T, 6.8, 9.5, 2, 0.3)); setC(E.tie, A);
        }
        if (E.cap) { // ánh sáng trên vai
          const s0 = tp(0.95, 6), s1 = lerpP(B.arm1[0], B.arm1[1], 0.45);
          E.cap.setAttribute('d', `M${f1(s0[0])},${f1(s0[1])}Q${f1(B.arm1[0][0])},${f1(B.arm1[0][1] - 4)} ${f1(s1[0])},${f1(s1[1])}`);
        }
      }
      const fx = (B.leg1[2][0] + B.leg2[2][0] + B.hip[0]) / 3;
      E.shadow.setAttribute('cx', f1(fx)); E.shadow.setAttribute('cy', 192);
    }
    return { E, draw };
  }
  window.RIG2 = { body };
})();
