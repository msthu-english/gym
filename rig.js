// Hình người SVG chuyển động + dụng cụ + bản đồ cơ
(function () {
  const G = 190;
  const SEG = { torso: 58, neck: 7, head: 11, ua: 28, fa: 26, th: 38, sh: 37, ft: 11 };
  const R = Math.PI / 180;
  const C = {
    near: '#dbe4ee', far: '#66768a', hl: '#ff7a1a', hlf: '#a9501c',
    plate: '#1b2129', rim: '#2ee6a6', metal: '#9aa8b8', band: '#2ee6a6'
  };
  const dir = a => [Math.sin(a * R), Math.cos(a * R)];
  const angOf = (x, y) => Math.atan2(x, y) / R;
  const mv = (p, a, l) => { const d = dir(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };

  function ik(root, t, a, b, bend) {
    const dx = t[0] - root[0], dy = t[1] - root[1];
    let d = Math.hypot(dx, dy);
    d = Math.min(Math.max(d, Math.abs(a - b) + 0.5), a + b - 0.01);
    const base = angOf(dx, dy);
    const c = (a * a + d * d - b * b) / (2 * a * d);
    const al = Math.acos(Math.max(-1, Math.min(1, c))) / R;
    const j = mv(root, base + (bend < 0 ? -al : al), a);
    return [j, mv(j, angOf(t[0] - j[0], t[1] - j[1]), b)];
  }

  // Khung hình sau kế thừa khoá của khung trước
  const PAIRS = [['a', 'ah'], ['a2', 'ah2'], ['l', 'lf'], ['l2', 'lf2']];
  function norm(frames) {
    let prev = {};
    return frames.map(f => {
      const o = Object.assign({}, prev, f);
      PAIRS.forEach(([x, y]) => { if (f[x]) delete o[y]; if (f[y]) delete o[x]; });
      prev = o; return o;
    });
  }
  function lerp(a, b, k) {
    const o = {};
    for (const key in a) {
      const va = a[key], vb = b[key];
      if (typeof va === 'number' && typeof vb === 'number') o[key] = va + (vb - va) * k;
      else if (Array.isArray(va) && Array.isArray(vb))
        o[key] = va.map((x, i) => (typeof x === 'number' && typeof vb[i] === 'number') ? x + (vb[i] - x) * k : x);
      else o[key] = va;
    }
    return o;
  }

  function target(tg, B) {
    let x = tg[0], y = tg[1];
    if (tg[3] === 's') { x += B.sh[0]; y += B.sh[1]; }
    else if (tg[3] === 'h') { x += B.hip[0]; y += B.hip[1]; }
    return [x, y];
  }
  function limb(root, ang, tg, a, b, B) {
    if (tg) { const [j, e] = ik(root, target(tg, B), a, b, tg[2] || 1); return [root, j, e]; }
    const an = ang || [0, 0];
    const j = mv(root, an[0], a);
    return [root, j, mv(j, an[1], b)];
  }
  function mir(tg, cx) {
    if (!tg) return tg;
    if (tg[3]) return [-tg[0], tg[1], -(tg[2] || 1), tg[3]];
    return [2 * cx - tg[0], tg[1], -(tg[2] || 1)];
  }
  const shiftPts = (arr, d) => arr.forEach(p => { p[0] += d[0]; p[1] += d[1]; });

  function solve(p, ground) {
    const hip = p.hip.slice(), t = p.t == null ? 180 : p.t, hd = t + (p.hd || 0);
    const sh = mv(hip, t, SEG.torso), neck = mv(sh, hd, SEG.neck), head = mv(neck, hd, SEG.head + 1);
    const B = { hip, sh, neck, head, front: !!p.front };
    const F = p.front;
    const sr1 = F ? [sh[0] + 14, sh[1] + 4] : sh.slice(), sr2 = F ? [sh[0] - 14, sh[1] + 4] : sh.slice();
    const hr1 = F ? [hip[0] + 8, hip[1]] : hip.slice(), hr2 = F ? [hip[0] - 8, hip[1]] : hip.slice();
    B.arm1 = limb(sr1, p.a, p.ah, SEG.ua, SEG.fa, B);
    B.leg1 = limb(hr1, p.l, p.lf, SEG.th, SEG.sh, B);
    let a2 = p.a2, ah2 = p.ah2, l2 = p.l2, lf2 = p.lf2, offA = false, offL = false;
    if (!a2 && !ah2) {
      if (F) { if (p.a) a2 = [-p.a[0], -p.a[1]]; else ah2 = mir(p.ah, hip[0]); }
      else { a2 = p.a; ah2 = p.ah; offA = true; }
    }
    if (!l2 && !lf2) {
      if (F) { if (p.l) l2 = [-p.l[0], -p.l[1]]; else lf2 = mir(p.lf, hip[0]); }
      else { l2 = p.l; lf2 = p.lf; offL = true; }
    }
    B.arm2 = limb(sr2, a2, ah2, SEG.ua, SEG.fa, B);
    B.leg2 = limb(hr2, l2, lf2, SEG.th, SEG.sh, B);
    if (offA) { B.arm2 = B.arm2.map(q => q.slice()); shiftPts(B.arm2, [6, -2]); }
    if (offL) { B.leg2 = B.leg2.map(q => q.slice()); shiftPts(B.leg2, [6, 0]); }
    if (F) {
      B.ft1 = mv(B.leg1[2], 70, 7); B.ft2 = mv(B.leg2[2], -70, 7);
    } else {
      B.ft1 = mv(B.leg1[2], p.ft == null ? 90 : p.ft, SEG.ft);
      B.ft2 = mv(B.leg2[2], p.ft2 == null ? (p.ft == null ? 90 : p.ft) : p.ft2, SEG.ft);
    }
    if (ground) {
      const m = Math.max(B.leg1[2][1], B.leg2[2][1]);
      const dy = G - (p.air || 0) - m;
      const all = [B.hip, B.sh, B.neck, B.head, B.ft1, B.ft2, ...B.arm1, ...B.arm2, ...B.leg1, ...B.leg2];
      const seen = new Set();
      all.forEach(q => { if (!seen.has(q)) { seen.add(q); q[1] += dy; } });
    }
    return B;
  }

  // ---- Dụng cụ tĩnh ----
  const GEAR = {
    bench: (x1, x2, y) => `<rect x="${x1 + 6}" y="${y + 6}" width="5" height="${G - y - 3}" fill="#283240"/><rect x="${x2 - 11}" y="${y + 6}" width="5" height="${G - y - 3}" fill="#283240"/><rect x="${x1}" y="${y}" width="${x2 - x1}" height="8" rx="3" fill="#3a4859"/>`,
    incline: (x1, y1, x2, y2, sx1, sx2, sy) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3a4859" stroke-width="9" stroke-linecap="round"/><rect x="${sx1}" y="${sy}" width="${sx2 - sx1}" height="8" rx="3" fill="#3a4859"/><rect x="${(sx1 + sx2) / 2 - 3}" y="${sy + 6}" width="6" height="${G - sy - 3}" fill="#283240"/>`,
    pullbar: (x1, x2, y) => `<line x1="${x1}" y1="${y - 2}" x2="${x1}" y2="${G + 2}" stroke="#283240" stroke-width="5"/><line x1="${x2}" y1="${y - 2}" x2="${x2}" y2="${G + 2}" stroke="#283240" stroke-width="5"/><line x1="${x1 - 4}" y1="${y}" x2="${x2 + 4}" y2="${y}" stroke="${C.metal}" stroke-width="5" stroke-linecap="round"/>`,
    tower: (x) => `<rect x="${x - 6}" y="-12" width="12" height="${G + 15}" rx="2" fill="#222b36"/><rect x="${x - 4}" y="${G - 40}" width="8" height="34" fill="#3a4859"/>`,
    mat: (x1, x2) => `<rect x="${x1}" y="${G + 1}" width="${x2 - x1}" height="4" rx="2" fill="#1d4a3d"/>`,
    box: (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="${G - y + 2}" rx="4" fill="#3a4859"/>`,
    pad: (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3a4859"/>`,
    post: (x, y) => `<rect x="${x - 4}" y="${y}" width="8" height="${G - y + 2}" fill="#222b36"/>`
  };

  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const setL = (ln, p, q) => { ln.setAttribute('x1', p[0].toFixed(1)); ln.setAttribute('y1', p[1].toFixed(1)); ln.setAttribute('x2', q[0].toFixed(1)); ln.setAttribute('y2', q[1].toFixed(1)); };
  const setC = (c, p, dx = 0, dy = 0) => { c.setAttribute('cx', (p[0] + dx).toFixed(1)); c.setAttribute('cy', (p[1] + dy).toFixed(1)); };

  // Phong cách nhân vật: [gần, xa]
  const STY = {
    f: {
      skin: ['#f3c9a8', '#d4a382'], hair: '#4a2c1d', top: '#ff6f91', bot: ['#3e4c72', '#2b3652'], shoe: ['#f4f6f8', '#b3bac5'],
      w: { ua: 7.5, fa: 6.5, th: 12, sh: 8.5 },
      tor: [[0, 7, 11], [0.42, 5.5, 5.5], [0.72, 10.5, 6.5], [1, 6.5, 6.5]],
      torF: [[0, 13.5], [0.42, 9.5], [0.72, 12.5], [1, 13]],
      topR: [0.56, 0.86], botR: [0, 0.2]
    },
    m: {
      skin: ['#e6b089', '#c18e69'], hair: '#231a14', top: '#3fa7ff', bot: ['#2f3b52', '#232d40'], shoe: ['#f4f6f8', '#b3bac5'],
      w: { ua: 9.5, fa: 8, th: 13, sh: 9.5 },
      tor: [[0, 8, 9], [0.42, 8, 7], [0.75, 11.5, 9], [1, 9.5, 8.5]],
      torF: [[0, 11.5], [0.42, 11.5], [0.75, 15], [1, 17.5]],
      topR: [0.04, 0.97], botR: [0, 0.14]
    }
  };
  function widthAt(tab, f) {
    for (let i = 1; i < tab.length; i++) if (f <= tab[i][0]) {
      const a = tab[i - 1], b = tab[i], k = (f - a[0]) / (b[0] - a[0]);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k);
    }
    return tab[tab.length - 1].slice(1);
  }
  function smooth(pts) {
    const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], n = pts.length;
    let s = 'M' + m(pts[n - 1], pts[0]).map(v => v.toFixed(1)).join(',');
    for (let i = 0; i < n; i++) { const p = pts[i], q = m(p, pts[(i + 1) % n]); s += `Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}`; }
    return s + 'Z';
  }
  // Đường viền thân từ phân đoạn f0 → f1 (0 = hông, 1 = vai)
  function torsoPath(B, st, f0, f1, pad) {
    const L = Math.hypot(B.sh[0] - B.hip[0], B.sh[1] - B.hip[1]) || 1;
    const d = [(B.sh[0] - B.hip[0]) / L, (B.sh[1] - B.hip[1]) / L];
    const n = B.front ? [1, 0] : [-d[1], d[0]];
    const tab = B.front ? st.torF.map(r => [r[0], r[1], r[1]]) : st.tor;
    const fs = [f0, ...tab.map(r => r[0]).filter(f => f > f0 && f < f1), f1];
    const at = (f, side) => { const w = widthAt(tab, f)[side] + pad, c = [B.hip[0] + d[0] * L * f, B.hip[1] + d[1] * L * f]; const s = side ? -1 : 1; return [c[0] + n[0] * w * s, c[1] + n[1] * w * s]; };
    const pts = fs.map(f => at(f, 0)).concat(fs.slice().reverse().map(f => at(f, 1)));
    return smooth(pts);
  }

  let RIG_V = 1;
  function makeFig(ex, sex, v) {
    const st = STY[sex === 'f' ? 'f' : 'm'], female = st === STY.f;
    const svg = el('svg', { viewBox: '0 -14 240 214', class: 'figsvg' });
    svg.innerHTML = `<line x1="0" y1="${G + 3}" x2="240" y2="${G + 3}" stroke="#2a3340" stroke-width="2"/>` + (ex.sg || '');
    const front = !!ex.f[0].front;
    const VV = v || RIG_V, BV = VV === 2 ? window.RIG2.body(svg, sex, front) : VV === 3 ? window.RIG3.body(svg, sex, front, ex) : null;
    const E = BV ? BV.E : {};
    if (!BV) {
    const ln = (color, w) => el('line', { stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, svg);
    const pth = (fill) => el('path', { fill }, svg);
    const circ = (fill, r) => el('circle', { fill, r }, svg);
    const fi = front ? 0 : 1; // góc chính diện: hai bên cùng sáng
    E.shadow = el('ellipse', { rx: 34, ry: 3.5, fill: '#000', opacity: .35 }, svg);
    E.ua2 = ln(st.skin[fi], st.w.ua - 0.5); E.fa2 = ln(st.skin[fi], st.w.fa - 0.5); E.hd2 = circ(st.skin[fi], 3.6);
    E.th2 = ln(female ? st.bot[fi] : st.skin[fi], st.w.th - 0.5); E.sh2 = ln(female ? st.bot[fi] : st.skin[fi], st.w.sh - 0.5);
    E.sho2 = female ? null : ln(st.bot[fi], st.w.th + 1.5);
    E.ft2 = ln(st.shoe[fi], 6);
    E.tail = female && !front ? el('path', { fill: 'none', stroke: st.hair, 'stroke-width': 6.5, 'stroke-linecap': 'round' }, svg) : null;
    E.torso = pth(st.skin[0]);
    E.bot = pth(st.bot[0]);
    E.top = pth(st.top);
    E.neck = ln(st.skin[0], 6.5);
    E.hairF = female && front ? [ln(st.hair, 6), ln(st.hair, 6)] : null;
    E.hair = circ(st.hair, 12.6);
    E.face = circ(st.skin[0], 10.4);
    E.th1 = ln(female ? st.bot[0] : st.skin[0], st.w.th); E.sh1 = ln(female ? st.bot[0] : st.skin[0], st.w.sh);
    E.sho1 = female ? null : ln(st.bot[0], st.w.th + 2);
    E.ft1 = ln(st.shoe[0], 6.5);
    E.ua1 = ln(st.skin[0], st.w.ua); E.fa1 = ln(st.skin[0], st.w.fa); E.hd1 = circ(st.skin[0], 4);
    }
    const DG = [];
    (ex.dg || []).forEach(spec => {
      const [k, arg] = spec.split(':');
      const nums = arg ? arg.split(',').map(Number) : [];
      if (k === 'bb' || k === 'bbS' || k === 'bbH') {
        const r = nums[0] || 15;
        const c1 = el('circle', { r, fill: C.plate, stroke: BV ? '#3a4656' : C.rim, 'stroke-width': BV ? 3.5 : 2.5 }, svg);
        const c3 = BV ? el('circle', { r: r * 0.62, fill: 'none', stroke: C.rim, 'stroke-width': 1.4, opacity: .8 }, svg) : null;
        const c2 = el('circle', { r: 3, fill: C.metal }, svg);
        DG.push(B => { const p = k === 'bbS' ? B.sh : k === 'bbH' ? [B.hip[0], B.hip[1] - 9] : B.arm1[2]; setC(c1, p); setC(c2, p); if (c3) setC(c3, p); });
      } else if (k === 'db' || k === 'db1') {
        const mk = () => { const g = el('g', {}, svg);
          if (BV) { el('rect', { x: -8, y: -1.6, width: 16, height: 3.2, rx: 1.5, fill: C.metal }, g); [-9, 6].forEach(x => el('rect', { x, y: -5.5, width: 4, height: 11, rx: 1.5, fill: C.plate, stroke: C.rim, 'stroke-width': 1.3 }, g)); }
          else el('rect', { x: -9, y: -4, width: 18, height: 8, rx: 3, fill: C.plate, stroke: C.rim, 'stroke-width': 1.8 }, g);
          return g; };
        const g1 = mk(), g2 = k === 'db' ? mk() : null;
        DG.push(B => {
          g1.setAttribute('transform', `translate(${B.arm1[2][0].toFixed(1)},${B.arm1[2][1].toFixed(1)})`);
          if (g2) g2.setAttribute('transform', `translate(${B.arm2[2][0].toFixed(1)},${B.arm2[2][1].toFixed(1)})`);
        });
        if (g2) svg.insertBefore(g2, E.th1);
      } else if (k === 'kb') {
        const hd = el('circle', { r: 5, fill: 'none', stroke: C.metal, 'stroke-width': 2.5 }, svg);
        const bd = el('circle', { r: 9, fill: C.plate, stroke: C.rim, 'stroke-width': 2 }, svg);
        DG.push(B => { const p = B.arm1[2]; const d = dir(Math.atan2(p[0] - B.sh[0], p[1] - B.sh[1]) / R); setC(hd, p, d[0] * 4, d[1] * 4); setC(bd, p, d[0] * 12, d[1] * 12); });
      } else if (k === 'cable' || k === 'band') {
        const color = k === 'band' ? C.band : C.metal;
        const w = k === 'band' ? 3 : 1.5;
        const l1 = el('line', { stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', opacity: .9 }, svg);
        const l2 = el('line', { stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', opacity: .5 }, svg);
        svg.insertBefore(l2, E.ua2); svg.insertBefore(l1, E.ua1);
        if (k === 'cable') el('circle', { cx: nums[0], cy: nums[1], r: 5, fill: '#3a4859', stroke: C.metal, 'stroke-width': 1.5 }, svg);
        DG.push(B => { setL(l1, [nums[0], nums[1]], B.arm1[2]); setL(l2, [nums[0], nums[1]], B.arm2[2]); });
      } else if (k === 'bandF') {
        const l1 = el('line', { stroke: C.band, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
        svg.insertBefore(l1, E.ua1);
        DG.push(B => setL(l1, B.leg1[2], B.arm1[2]));
      } else if (k === 'cableF') {
        const l1 = el('line', { stroke: C.metal, 'stroke-width': 1.5 }, svg);
        svg.insertBefore(l1, E.th1);
        el('circle', { cx: nums[0], cy: nums[1], r: 5, fill: '#3a4859', stroke: C.metal, 'stroke-width': 1.5 }, svg);
        DG.push(B => setL(l1, [nums[0], nums[1]], B.leg1[2]));
      } else if (k === 'hbar') {
        const l1 = el('line', { stroke: C.metal, 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
        DG.push(B => { const p = B.arm1[2]; setL(l1, [p[0] - 11, p[1] + 1], [p[0] + 11, p[1] - 1]); });
      } else if (k === 'sled') {
        const l1 = el('line', { stroke: '#3a4859', 'stroke-width': 7, 'stroke-linecap': 'round' }, svg);
        svg.insertBefore(l1, E.th2);
        DG.push(B => { const p = B.leg1[2]; setL(l1, [p[0] - 10, p[1] - 22], [p[0] + 22, p[1] + 10]); });
      } else if (k === 'pad') {
        const c1 = el('circle', { r: 6, fill: '#3a4859', stroke: C.metal, 'stroke-width': 1.5 }, svg);
        DG.push(B => setC(c1, B.leg1[2], nums[0] || 0, nums[1] || 0));
      }
    });

    const frames = norm(ex.f);
    const per = (ex.per || 2.4) * 1000;
    const ground = !!ex.gr;
    function draw(B) {
      if (BV) { BV.draw(B); DG.forEach(f => f(B)); return; }
      const lerpP = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
      setL(E.ua1, B.arm1[0], B.arm1[1]); setL(E.fa1, B.arm1[1], B.arm1[2]); setC(E.hd1, B.arm1[2]);
      setL(E.ua2, B.arm2[0], B.arm2[1]); setL(E.fa2, B.arm2[1], B.arm2[2]); setC(E.hd2, B.arm2[2]);
      setL(E.th1, B.leg1[0], B.leg1[1]); setL(E.sh1, B.leg1[1], B.leg1[2]); setL(E.ft1, B.leg1[2], B.ft1);
      setL(E.th2, B.leg2[0], B.leg2[1]); setL(E.sh2, B.leg2[1], B.leg2[2]); setL(E.ft2, B.leg2[2], B.ft2);
      if (E.sho1) { setL(E.sho1, B.leg1[0], lerpP(B.leg1[0], B.leg1[1], 0.55)); setL(E.sho2, B.leg2[0], lerpP(B.leg2[0], B.leg2[1], 0.55)); }
      E.torso.setAttribute('d', torsoPath(B, st, 0, 1, 0));
      E.top.setAttribute('d', torsoPath(B, st, st.topR[0], st.topR[1], 0.6));
      E.bot.setAttribute('d', torsoPath(B, st, st.botR[0], st.botR[1], 0.7));
      setL(E.neck, B.sh, B.neck);
      // đầu: tóc phía sau, mặt lệch về phía trước
      const hv = [B.neck[0] - B.sh[0], B.neck[1] - B.sh[1]], hl = Math.hypot(hv[0], hv[1]) || 1, hd = [hv[0] / hl, hv[1] / hl];
      const nn = B.front ? [0, 0] : [-hd[1], hd[0]];
      setC(E.hair, B.head, -nn[0] * 1.2 + hd[0] * 0.8, -nn[1] * 1.2 + hd[1] * 0.8);
      setC(E.face, B.head, nn[0] * 2.4 - hd[0] * 1.6, nn[1] * 2.4 - hd[1] * 1.6);
      if (E.tail) {
        const A = [B.head[0] - nn[0] * 10 + hd[0] * 3, B.head[1] - nn[1] * 10 + hd[1] * 3];
        const Bt = [A[0] - nn[0] * 4, A[1] + 17];
        E.tail.setAttribute('d', `M${A[0].toFixed(1)},${A[1].toFixed(1)} Q${(A[0] - nn[0] * 9).toFixed(1)},${(A[1] + 5).toFixed(1)} ${Bt[0].toFixed(1)},${Bt[1].toFixed(1)}`);
      }
      if (E.hairF) { [-1, 1].forEach((s, i) => setL(E.hairF[i], [B.head[0] + s * 10, B.head[1] - 3], [B.head[0] + s * 11.5, B.head[1] + 13])); }
      const fx = (B.leg1[2][0] + B.leg2[2][0] + B.hip[0]) / 3;
      E.shadow.setAttribute('cx', fx.toFixed(1)); E.shadow.setAttribute('cy', G + 2);
      DG.forEach(f => f(B));
    }
    const fig = {
      svg, speed: 1, playing: true, t0: performance.now() - Math.random() * per, last: 0,
      at(phase) {
        const n = frames.length;
        if (n === 1) { draw(solve(frames[0], ground)); return; }
        const x = (phase % 1) * n, i = Math.floor(x), k = x - i;
        const e = 0.5 - 0.5 * Math.cos(Math.PI * k);
        draw(solve(lerp(frames[i], frames[(i + 1) % n], e), ground));
      },
      tick(now) {
        if (!this.playing) return;
        const el = (now - this.t0) * this.speed;
        this.at(el / per);
      }
    };
    fig.at(0.25);
    return fig;
  }

  // ---- Vòng lặp hoạt hình: chỉ chạy hình đang hiển thị ----
  const live = new Set();
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
    es.forEach(e => { const f = e.target.__fig; if (!f) return; if (e.isIntersecting) live.add(f); else live.delete(f); });
  }, { rootMargin: '80px' }) : null;
  function mount(container, ex, sex) {
    const f = makeFig(ex, sex);
    f.ex = ex; f.sex = sex;
    container.innerHTML = '';
    container.appendChild(f.svg);
    container.__fig = f;
    if (io) io.observe(container); else live.add(f);
    return f;
  }
  function unmountAll(root) {
    root.querySelectorAll('.fig').forEach(c => { if (c.__fig) { live.delete(c.__fig); if (io) io.unobserve(c); c.__fig = null; } });
  }
  function loop(now) {
    live.forEach(f => { if (!f.svg.isConnected) { live.delete(f); return; } f.tick(now); });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ---- Bản đồ cơ (trước / sau) ----
  const MAP_F = [
    ['shoulders', 'e', 31, 42, 8, 7], ['shoulders', 'e', 69, 42, 8, 7],
    ['chest', 'e', 41, 53, 9.5, 7.5], ['chest', 'e', 59, 53, 9.5, 7.5],
    ['biceps', 'e', 26, 61, 5, 10], ['biceps', 'e', 74, 61, 5, 10],
    ['forearms', 'e', 21, 85, 4.5, 11], ['forearms', 'e', 79, 85, 4.5, 11],
    ['abs', 'r', 43, 63, 14, 30], ['obliques', 'e', 37, 77, 3.5, 11], ['obliques', 'e', 63, 77, 3.5, 11],
    ['quads', 'e', 42, 121, 8, 21], ['quads', 'e', 58, 121, 8, 21],
    ['calves', 'e', 42, 164, 5, 15], ['calves', 'e', 58, 164, 5, 15]
  ];
  const MAP_B = [
    ['traps', 'e', 50, 38, 13, 6], ['shoulders', 'e', 31, 43, 8, 7], ['shoulders', 'e', 69, 43, 8, 7],
    ['lats', 'e', 40, 62, 8.5, 13], ['lats', 'e', 60, 62, 8.5, 13], ['lowerback', 'r', 44, 76, 12, 17],
    ['triceps', 'e', 26, 61, 5, 10], ['triceps', 'e', 74, 61, 5, 10],
    ['forearms', 'e', 21, 85, 4.5, 11], ['forearms', 'e', 79, 85, 4.5, 11],
    ['glutes', 'e', 42, 104, 9, 9], ['glutes', 'e', 58, 104, 9, 9],
    ['hamstrings', 'e', 42, 130, 7.5, 18], ['hamstrings', 'e', 58, 130, 7.5, 18],
    ['calves', 'e', 42, 165, 5.5, 14], ['calves', 'e', 58, 165, 5.5, 14]
  ];
  function bodyMap(m, m2) {
    const P = new Set(m || []), S = new Set(m2 || []);
    const fill = id => P.has(id) ? C.hl : S.has(id) ? '#8a4a1e' : '#273140';
    const shapes = (arr, ox) => arr.map(([id, s, x, y, a, b]) => s === 'e'
      ? `<ellipse cx="${x + ox}" cy="${y}" rx="${a}" ry="${b}" fill="${fill(id)}"/>`
      : `<rect x="${x + ox}" y="${y}" width="${a}" height="${b}" rx="5" fill="${fill(id)}"/>`).join('');
    const base = ox => `<circle cx="${50 + ox}" cy="17" r="10" fill="#273140"/><rect x="${46 + ox}" y="26" width="8" height="8" fill="#273140"/><rect x="${38 + ox}" y="93" width="24" height="12" rx="5" fill="#1f2834"/><circle cx="${19 + ox}" cy="100" r="4" fill="#273140"/><circle cx="${81 + ox}" cy="100" r="4" fill="#273140"/><ellipse cx="${42 + ox}" cy="183" rx="6" ry="3" fill="#273140"/><ellipse cx="${58 + ox}" cy="183" rx="6" ry="3" fill="#273140"/>`;
    return `<svg viewBox="0 0 200 192" class="bodymap"><text x="50" y="191" fill="#8b98a9" font-size="9" text-anchor="middle">Trước</text><text x="150" y="191" fill="#8b98a9" font-size="9" text-anchor="middle">Sau</text>${base(0)}${shapes(MAP_F, 0)}${base(100)}${shapes(MAP_B, 100)}</svg>`;
  }

  const BACKSET = new Set(['lats', 'traps', 'lowerback', 'glutes', 'hamstrings', 'triceps']);
  // Biểu tượng cơ nhỏ: chỉ 1 mặt (trước hoặc sau) tuỳ cơ chính
  function muscleIcon(m, m2) {
    const P = new Set(m || []), S = new Set(m2 || []);
    const back = (m || []).some(x => BACKSET.has(x));
    const fill = id => P.has(id) ? C.hl : S.has(id) ? '#8a4a1e' : '#3a4656';
    const arr = back ? MAP_B : MAP_F;
    const sh = arr.map(([id, s, x, y, a, b]) => s === 'e' ? `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill(id)}"/>` : `<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="5" fill="${fill(id)}"/>`).join('');
    return `<svg viewBox="12 4 76 186" class="micon"><circle cx="50" cy="17" r="10" fill="#3a4656"/><rect x="38" y="93" width="24" height="12" rx="5" fill="#2e3846"/>${sh}</svg>`;
  }

  window.RIG = { setStyle: v => { RIG_V = v; }, getStyle: () => RIG_V, _: { mv, dir, smooth, torsoPath, STY }, G, GEAR, makeFig, mount, unmountAll, bodyMap, muscleIcon, live };
})();
