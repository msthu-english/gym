(function () {
  const { GROUPS, EQUIP, HOME, MUSCLES, LEVEL, EX, TEMPL, GOALS, LEVELS, PLACES, SEXES, FINISHER, scheme, byId, FOCUS, suggest, planGen, SCHED } = window.GYM;
  const KEY = 'gym.sotap.v1';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
  const DEF = { sessions: [], bw: [], customs: [], week: {}, settings: { sex: 'm', goal: 'hyp', level: 'beg', place: 'gym', rest: 90, sound: true, vib: true }, active: null };
  const clone = o => JSON.parse(JSON.stringify(o));

  let S = load();
  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) return Object.assign(clone(DEF), d, { settings: Object.assign({}, DEF.settings, d.settings) }); } catch (e) { }
    return clone(DEF);
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

  // ---------- tiện ích ----------
  const pad2 = n => String(n).padStart(2, '0');
  const dstr = ts => { const d = new Date(ts); return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`; };
  const dshort = ts => { const d = new Date(ts); return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`; };
  const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const mmss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${pad2(s % 60)}`; };
  const dur = ms => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)}g ${pad2(m % 60)}p` : `${m} phút`; };
  const todayKey = (ts = Date.now()) => { const d = new Date(ts); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  const weekStart = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
  const e1rm = (kg, r) => kg > 0 && r > 0 ? kg * (1 + Math.min(r, 15) / 30) : 0;
  const fmtKg = n => (Math.round(n * 10) / 10).toString().replace('.', ',');
  const vol = it => it.sets.reduce((a, s) => a + (s.kg || 0) * (s.r || 0), 0);
  function toast(msg, ms = 2200) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
  const lvBars = n => `<div class="lv">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
  const repsLabel = it => it.time ? `${it.sets} × ${it.reps} giây` : `${it.sets} × ${it.reps}`;
  function mountFigs(root) { $$('.fig[data-ex]', root).forEach(c => { const e = byId[c.dataset.ex]; if (e) RIG.mount(c, e, S.settings.sex); }); }

  // ---------- thống kê bài tập ----------
  function historyOf(id) {
    const out = [];
    S.sessions.forEach(s => s.items.forEach(it => { if (it.ex === id) out.push({ at: s.start, it }); }));
    return out.sort((a, b) => a.at - b.at);
  }
  function bestOf(id) {
    const h = historyOf(id); if (!h.length) return null;
    let kg = 0, rm = 0, reps = 0, sec = 0;
    h.forEach(({ it }) => it.sets.forEach(s => {
      if (it.time) sec = Math.max(sec, s.r || 0);
      else { kg = Math.max(kg, s.kg || 0); rm = Math.max(rm, e1rm(s.kg, s.r)); reps = Math.max(reps, s.r || 0); }
    }));
    return { kg, rm, reps, sec, n: h.length, last: h[h.length - 1].at, time: h[h.length - 1].it.time };
  }
  function lastSets(id) { const h = historyOf(id); return h.length ? h[h.length - 1].it.sets : []; }

  // ---------- giáo án ----------
  function planDays(st = S.settings) {
    return TEMPL[st.sex][st.level][st.place].map((d, i) => {
      const ids = d.ex.concat(st.goal === 'cut' ? FINISHER : []);
      return { key: `${st.sex}|${st.goal}|${st.level}|${st.place}|${i}`, idx: i, n: d.n, items: ids.map(id => Object.assign({ ex: id }, scheme(st.goal, byId[id]))) };
    });
  }
  function nextDay() {
    const days = planDays(), pre = `${S.settings.sex}|${S.settings.goal}|${S.settings.level}|${S.settings.place}|`;
    const last = S.sessions.filter(s => s.planKey && s.planKey.slice(0, pre.length) === pre).sort((a, b) => b.start - a.start)[0];
    if (!last) return days[0];
    return days[(+last.planKey.split('|').pop() + 1) % days.length];
  }

  // ---------- phiên tập ----------
  function startSession(name, items, planKey) {
    if (S.active && !confirm('Đang có buổi tập dở. Bỏ buổi đó và bắt đầu buổi mới?')) return;
    S.active = {
      id: uid(), name, planKey: planKey || null, start: Date.now(), restEnd: 0, restTotal: 0,
      items: items.map(it => newItem(it.ex, it))
    };
    save(); go('train');
  }
  function newItem(id, it = {}) {
    const ex = byId[id];
    const sc = it.sets ? it : Object.assign({}, scheme(S.settings.goal, ex), { rest: ex.tm ? 45 : S.settings.rest });
    return { ex: id, reps: sc.reps, rest: sc.rest || S.settings.rest, time: ex.tm ? 1 : 0, sets: Array.from({ length: +sc.sets || 3 }, () => ({ kg: '', r: '', done: false })) };
  }
  function addToActive(ids) {
    if (!S.active) S.active = { id: uid(), name: 'Buổi tự chọn', planKey: null, start: Date.now(), restEnd: 0, restTotal: 0, items: [] };
    ids.forEach(id => S.active.items.push(newItem(id)));
    save();
  }
  function finishSession() {
    const A = S.active; if (!A) return;
    const items = A.items.map(it => ({ ex: it.ex, time: it.time, sets: it.sets.filter(s => s.done).map(s => ({ kg: +String(s.kg).replace(',', '.') || 0, r: +s.r || 0 })) })).filter(it => it.sets.length);
    if (!items.length) { if (confirm('Chưa hoàn thành hiệp nào. Huỷ buổi tập này?')) { S.active = null; save(); render(); } return; }
    const prs = [];
    items.forEach(it => {
      const b = bestOf(it.ex); if (!b) return;
      const cur = Math.max(...it.sets.map(s => it.time ? s.r : e1rm(s.kg, s.r)));
      if (it.time ? cur > b.sec : cur > b.rm + 0.01) prs.push(byId[it.ex].n);
    });
    const sess = { id: A.id, name: A.name, planKey: A.planKey, start: A.start, end: Date.now(), items };
    S.sessions.push(sess); S.active = null; save(); stopRest(); releaseWake();
    const nSets = items.reduce((a, it) => a + it.sets.length, 0), v = items.reduce((a, it) => a + vol(it), 0);
    openSheet('Hoàn thành buổi tập 🎉', () => `
      <div class="card hero" style="text-align:center"><div style="font-size:42px">💪</div><b style="font-size:18px">${esc(sess.name)}</b><div class="mu sm">${dstr(sess.start)}</div></div>
      <div class="pr"><div><b>${dur(sess.end - sess.start)}</b><span class="sm mu">Thời gian</span></div><div><b>${nSets}</b><span class="sm mu">Hiệp</span></div><div><b>${fmtKg(v)}</b><span class="sm mu">kg tổng</span></div></div>
      ${prs.length ? `<div class="tip" style="margin-top:12px">🏆 Kỷ lục mới: <b>${prs.map(esc).join(', ')}</b></div>` : ''}
      <button class="btn pri full" style="margin-top:14px" data-act="close">Xong</button>`);
    go('prog');
  }

  // ---------- nghỉ giữa hiệp ----------
  let restDoneShown = false;
  function startRest(sec) { if (!S.active) return; S.active.restEnd = Date.now() + sec * 1000; S.active.restTotal = sec; restDoneShown = false; save(); tick(); }
  function stopRest() { if (S.active) { S.active.restEnd = 0; save(); } $('#rest').style.display = 'none'; }
  let actx;
  function beep() {
    if (S.settings.vib && navigator.vibrate) navigator.vibrate([250, 120, 250]);
    if (!S.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25, 0.5].forEach((t, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.frequency.value = i === 2 ? 1320 : 880; o.type = 'sine';
        g.gain.setValueAtTime(0.0001, actx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.4, actx.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t + 0.18);
        o.connect(g).connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + 0.2);
      });
    } catch (e) { }
  }
  function tick() {
    const A = S.active, bar = $('#rest');
    const el = $('#elapsed'); if (el && A) el.textContent = mmss((Date.now() - A.start) / 1000);
    if (!A || !A.restEnd) { bar.style.display = 'none'; return; }
    const left = (A.restEnd - Date.now()) / 1000;
    if (left <= 0) {
      if (!restDoneShown) { restDoneShown = true; beep(); $('#restT').textContent = 'Tập!'; $('#restP').style.width = '100%'; setTimeout(() => { if (S.active && S.active.restEnd && S.active.restEnd <= Date.now()) stopRest(); }, 2500); }
      return;
    }
    bar.style.display = 'block';
    $('#restT').textContent = mmss(left);
    $('#restP').style.width = (100 - left / (A.restTotal || 1) * 100) + '%';
  }
  setInterval(tick, 500);
  $('#rest').addEventListener('click', e => {
    const b = e.target.closest('[data-rest]'); if (!b || !S.active) return;
    const v = +b.dataset.rest;
    if (!v) return stopRest();
    S.active.restEnd = Math.max(Date.now() + 1000, S.active.restEnd + v * 1000); S.active.restTotal = Math.max(S.active.restTotal + v, 1); save(); tick();
  });

  let wake = null;
  async function keepAwake() { try { if ('wakeLock' in navigator && S.active && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => wake = null); } } catch (e) { } }
  function releaseWake() { if (wake) { wake.release(); wake = null; } }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { keepAwake(); tick(); } });

  // ---------- sheet ----------
  function openSheet(title, renderFn, H = {}) {
    const wrap = document.createElement('div'); wrap.className = 'sheet';
    wrap.innerHTML = `<div class="pan"><div class="top"><b>${esc(title)}</b><button class="x" data-act="close">✕</button></div><div class="body"></div></div>`;
    document.body.appendChild(wrap);
    const body = $('.body', wrap);
    const api = {
      el: wrap, body,
      close() { RIG.unmountAll(wrap); wrap.remove(); H.onClose && H.onClose(); },
      refresh() { RIG.unmountAll(body); body.innerHTML = renderFn(api); mountFigs(body); H.after && H.after(api); }
    };
    wrap.addEventListener('click', ev => {
      if (ev.target === wrap) return api.close();
      const t = ev.target.closest('[data-act]'); if (!t || !wrap.contains(t)) return;
      ev.stopPropagation();
      const a = t.dataset.act;
      if (a === 'close') return api.close();
      if (a === 'open') return openEx(t.dataset.id);
      H[a] && H[a](t, api, ev);
    });
    wrap.addEventListener('input', ev => H.input && H.input(ev.target, api));
    wrap.addEventListener('change', ev => H.change && H.change(ev.target, api));
    api.refresh();
    return api;
  }

  // ---------- chi tiết bài tập ----------
  function openEx(id) {
    const e = byId[id]; if (!e) return;
    let fig;
    openSheet(e.n, () => {
      const b = bestOf(id);
      const ml = (e.m || []).map(k => `<span style="color:#c6f41f">● ${MUSCLES[k]}</span>`).join('') + (e.m2 || []).map(k => `<span style="color:#8fb04a">● ${MUSCLES[k]} (phụ)</span>`).join('');
      return `
        <div class="bigfig"><div class="fig" data-ex="${id}"></div>
          <div class="figctl"><button data-act="spd" data-v="0.5">0.5×</button><button data-act="spd" data-v="1" class="on">1×</button><button data-act="pp">⏸</button></div></div>
        <div class="mu sm" style="margin-top:8px">${esc(e.en)}</div>
        <div class="tags"><span class="tag a">${GROUPS[e.g].n}</span><span class="tag">${EQUIP[e.e]}</span><span class="tag">${LEVEL[e.lv]}</span>${e.c ? '<span class="tag">Bài đa khớp</span>' : '<span class="tag">Bài cô lập</span>'}${HOME.has(e.e) ? '<span class="tag">Tập được ở nhà</span>' : ''}${e.sx !== 'u' ? `<span class="tag a">Ưu tiên ${e.sx === 'f' ? 'nữ' : 'nam'}</span>` : ''}</div>
        <div class="card mapbox">${ANAT.anatomy(e.m, e.m2)}<div class="mlist"><div class="lbl" style="margin-top:0">Cơ tác động</div>${ml}</div></div>
        <h3>Cách thực hiện</h3><ol class="steps">${e.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <h3>Lỗi thường gặp</h3><ul class="bad">${e.x.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="tip">💡 ${esc(e.tip)}</div>
        ${b ? `<h3>Thành tích của bạn</h3><div class="pr">${b.time ? `<div><b>${b.sec}s</b><span class="sm mu">Lâu nhất</span></div>` : `<div><b>${fmtKg(b.kg)}</b><span class="sm mu">kg nặng nhất</span></div><div><b>${fmtKg(b.rm)}</b><span class="sm mu">1RM ước tính</span></div>`}<div><b>${b.n}</b><span class="sm mu">buổi · ${dshort(b.last)}</span></div></div>` : ''}
        <div style="display:grid;gap:8px;margin-top:16px">
          ${S.active ? `<button class="btn pri full" data-act="addActive">＋ Thêm vào buổi đang tập</button>` : `<button class="btn pri full" data-act="startOne">▶ Tập ngay bài này</button>`}
          <button class="btn full" data-act="addCustom">＋ Thêm vào buổi tập của tôi</button>
        </div>`;
    }, {
      after(api) { fig = $('.fig', api.body).__fig; },
      spd(t, api) { fig.speed = +t.dataset.v; $$('[data-act=spd]', api.body).forEach(b => b.classList.toggle('on', b === t)); },
      pp(t) { fig.playing = !fig.playing; if (fig.playing) fig.t0 = performance.now() - 0; t.textContent = fig.playing ? '⏸' : '▶'; },
      addActive(t, api) { addToActive([id]); api.close(); toast('Đã thêm ' + e.n); render(); },
      startOne(t, api) { api.close(); closeAll(); startSession(e.n, [newItem(id)].map(x => ({ ex: id, sets: x.sets.length, reps: x.reps, rest: x.rest }))); },
      addCustom(t, api) { chooseCustom(id); }
    });
  }
  function closeAll() { $$('.sheet').forEach(s => { RIG.unmountAll(s); s.remove(); }); }

  function chooseCustom(id) {
    openSheet('Thêm vào buổi tập', () => `
      ${S.customs.map(c => `<button class="card row" style="width:100%;text-align:left" data-act="pick" data-c="${c.id}"><span class="sp"><b>${esc(c.name)}</b><br><span class="sm mu">${c.items.length} bài</span></span><span style="color:var(--ac)">＋</span></button>`).join('') || '<div class="empty">Chưa có buổi tập riêng nào.</div>'}
      <button class="btn pri full" data-act="new">＋ Tạo buổi tập mới</button>`, {
      pick(t, api) { const c = S.customs.find(x => x.id === t.dataset.c); c.items.push({ ex: id, sets: 3, reps: byId[id].tm ? '30' : '10-12' }); save(); api.close(); toast('Đã thêm vào "' + c.name + '"'); if (tab === 'plan') render(); },
      new(t, api) { api.close(); editCustom(null, [id]); }
    });
  }

  // ---------- chọn bài tập ----------
  function openPicker(title, cb) {
    const sel = []; let q = '', g = 'all';
    const list = () => EX.filter(e => (g === 'all' || e.g === g) && (!q || fold(e.n + ' ' + e.en).includes(fold(q))))
      .map(e => `<div class="pick ${sel.includes(e.id) ? 'on' : ''}" data-act="tog" data-id="${e.id}"><div class="fig" data-ex="${e.id}"></div><div class="nm"><b>${esc(e.n)}</b><br><span class="sm mu">${GROUPS[e.g].n} · ${EQUIP[e.e]}</span></div><div class="cb">${sel.includes(e.id) ? '✓' : ''}</div></div>`).join('');
    const fillList = api => { const L = $('.plist', api.body); RIG.unmountAll(L); L.innerHTML = list(); mountFigs(L); $('.addn', api.body).textContent = `Thêm ${sel.length} bài`; };
    openSheet(title, () => `
      <input class="pq" placeholder="🔍 Tìm bài tập…">
      <div class="chips" style="margin-top:8px"><button class="chip on" data-act="g" data-g="all">Tất cả</button>${Object.entries(GROUPS).map(([k, v]) => `<button class="chip" style="--c:${v.c}" data-act="g" data-g="${k}"><span class="dot"></span>${v.n}</button>`).join('')}</div>
      <div class="plist">${list()}</div>
      <div style="position:sticky;bottom:0;padding:10px 0 0;background:var(--bg)"><button class="btn pri full addn" data-act="ok">Thêm 0 bài</button></div>`, {
      input(t, api) { if (t.classList.contains('pq')) { q = t.value; fillList(api); } },
      g(t, api) { g = t.dataset.g; $$('[data-act=g]', api.body).forEach(b => b.classList.toggle('on', b === t)); fillList(api); },
      tog(t, api) { const id = t.dataset.id, i = sel.indexOf(id); if (i < 0) sel.push(id); else sel.splice(i, 1); t.classList.toggle('on', i < 0); $('.cb', t).textContent = i < 0 ? '✓' : ''; $('.addn', api.body).textContent = `Thêm ${sel.length} bài`; },
      ok(t, api) { if (!sel.length) return toast('Chọn ít nhất 1 bài'); api.close(); cb(sel.slice()); }
    });
  }

  // ---------- soạn buổi tập riêng ----------
  const newRow = id => ({ ex: id, sets: 3, reps: byId[id].tm ? '30' : '10-12' });
  function editCustom(cid, preset, focus) {
    const old = cid && S.customs.find(c => c.id === cid);
    const D = old ? clone(old) : { id: uid(), name: '', items: (preset || []).map(newRow) };
    editWorkout(D, old ? 'Sửa buổi tập' : 'Tạo buổi tập', 'Lưu buổi tập', () => {
      D.name = D.name.trim() || 'Buổi tập của tôi';
      const i = S.customs.findIndex(c => c.id === D.id); if (i >= 0) S.customs[i] = D; else S.customs.push(D);
      toast('Đã lưu "' + D.name + '"');
    }, false, focus);
  }
  function sugCard(G, D) {
    const sex = S.settings.sex, have = new Set(D.items.map(it => it.ex));
    const list = G.fo ? suggest(G.fo, sex, G.place) : [];
    if (G.fo && !G.sel) G.sel = new Set(list.filter(e => !have.has(e.id)).map(e => e.id));
    const n = G.sel ? [...G.sel].filter(id => !have.has(id)).length : 0;
    return `<div class="card sug"><div class="row"><b class="sp">💡 Gợi ý bài tập</b><span class="tag a">${sex === 'f' ? '👩' : '👨'} ${SEXES[sex]} · ${GOALS[S.settings.goal].n}</span></div>
      <div class="sm mu" style="margin-top:2px">Bạn muốn tập vùng nào? Chọn để xem bài phù hợp.</div>
      <div class="chips" style="margin-top:6px">${Object.entries(FOCUS).map(([k, v]) => `<button class="chip ${G.fo === k ? 'on' : ''}" data-act="fo" data-k="${k}">${v.i} ${v.n}</button>`).join('')}</div>
      ${G.fo ? `<div class="seg" style="margin:6px 0 4px">${Object.entries(PLACES).map(([k, v]) => `<button data-act="splace" data-k="${k}" class="${G.place === k ? 'on' : ''}">${v}</button>`).join('')}</div>
        ${list.map(e => { const on = G.sel.has(e.id) && !have.has(e.id), sc = scheme(S.settings.goal, e);
          return `<div class="pick ${on ? 'on' : ''}" data-act="stog" data-id="${e.id}"><div class="fig" data-ex="${e.id}"></div><div class="nm"><b class="sm">${esc(e.n)}</b>${e.sx === sex ? ' <span class="sxb2">ưu tiên</span>' : ''}<br><span class="sm mu">${(e.m || []).map(x => MUSCLES[x]).join(', ')} · ${sc.sets} × ${sc.reps}${e.tm ? ' giây' : ''}</span></div><div class="cb">${have.has(e.id) ? '<span class="sm">đã có</span>' : on ? '✓' : ''}</div></div>`; }).join('') || '<div class="empty sm">Chưa có bài phù hợp</div>'}
        <button class="btn grn full" style="margin-top:10px" data-act="sadd" ${n ? '' : 'disabled style="opacity:.5"'}>＋ Thêm ${n} bài gợi ý vào buổi tập</button>` : ''}
    </div>`;
  }
  function editWorkout(D, title, saveLabel, onSave, allowEmpty, focus) {
    const G = { fo: focus || null, place: S.settings.place, sel: null };
    openSheet(title, () => `
      <div class="lbl" style="margin-top:0">Tên buổi tập</div>
      <input data-k="name" value="${esc(D.name)}" placeholder="VD: Mông & đùi">
      ${sugCard(G, D)}
      <div class="lbl">Bài tập (${D.items.length})</div>
      ${D.items.map((it, i) => `<div class="pick"><div class="fig" data-ex="${it.ex}"></div><div class="nm"><b class="sm">${esc(byId[it.ex].n)}</b>
        <div class="row" style="gap:6px;margin-top:4px"><input data-k="sets" data-i="${i}" type="number" min="1" max="10" value="${it.sets}" style="width:54px;padding:6px"><span class="mu sm">hiệp ×</span><input data-k="reps" data-i="${i}" value="${esc(it.reps)}" style="width:70px;padding:6px"><span class="mu sm">${byId[it.ex].tm ? 'giây' : 'lần'}</span></div></div>
        <div style="display:flex;flex-direction:column;gap:4px"><button class="btn small" data-act="up" data-i="${i}">↑</button><button class="btn small red" data-act="del" data-i="${i}">✕</button></div></div>`).join('') || '<div class="empty">Chưa có bài nào</div>'}
      <button class="btn full" style="margin-top:10px" data-act="add">＋ Thêm bài tập</button>
      <button class="btn pri full" style="margin-top:10px" data-act="save">${saveLabel}</button>`, {
      input(t) { const k = t.dataset.k; if (k === 'name') D.name = t.value; else if (k) D.items[+t.dataset.i][k] = k === 'sets' ? Math.max(1, Math.min(10, +t.value || 1)) : t.value; },
      up(t, api) { const i = +t.dataset.i; if (i > 0) { [D.items[i - 1], D.items[i]] = [D.items[i], D.items[i - 1]]; api.refresh(); } },
      del(t, api) { D.items.splice(+t.dataset.i, 1); api.refresh(); },
      fo(t, api) { G.fo = G.fo === t.dataset.k ? null : t.dataset.k; G.sel = null; api.refresh(); },
      splace(t, api) { G.place = t.dataset.k; G.sel = null; api.refresh(); },
      stog(t, api) { const id = t.dataset.id; if (D.items.some(it => it.ex === id)) return; G.sel.has(id) ? G.sel.delete(id) : G.sel.add(id); api.refresh(); },
      sadd(t, api) {
        const ids = [...G.sel].filter(id => !D.items.some(it => it.ex === id));
        ids.forEach(id => { const sc = scheme(S.settings.goal, byId[id]); D.items.push({ ex: id, sets: sc.sets, reps: sc.reps }); });
        if (!D.name.trim()) D.name = FOCUS[G.fo].n;
        toast('Đã thêm ' + ids.length + ' bài'); G.fo = null; G.sel = null; api.refresh();
      },
      add(t, api) { openPicker('Chọn bài tập', ids => { ids.forEach(id => D.items.push(newRow(id))); api.refresh(); }); },
      save(t, api) {
        if (!D.items.length && !allowEmpty) return toast('Thêm ít nhất 1 bài tập');
        onSave(D); save(); api.close(); render();
      }
    });
  }
  const customItems = c => c.items.map(it => ({ ex: it.ex, sets: +it.sets || 3, reps: it.reps, rest: byId[it.ex].tm ? 45 : S.settings.rest }));

  // ---------- điều hướng ----------
  const ICON = {
    lib: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    plan: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h3M8 17h6"/>',
    train: '<path d="M2.5 12h19M6 8v8M3.8 9.5v5M18 8v8M20.2 9.5v5"/>',
    prog: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    set: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>'
  };
  const TABS = [['lib', 'Bài tập'], ['plan', 'Giáo án'], ['train', 'Tập luyện'], ['prog', 'Tiến độ'], ['set', 'Cài đặt']];
  let tab = (location.hash.slice(1) in ICON) ? location.hash.slice(1) : (S.active ? 'train' : 'lib');
  function go(t) { tab = t; history.replaceState(null, '', '#' + t); render(); window.scrollTo(0, 0); }
  function renderNav() {
    $('#nav').innerHTML = TABS.map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}"><span class="${k === 'train' && S.active ? 'dotlive' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg></span>${n}</button>`).join('');
  }
  $('#nav').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); });

  const view = $('#view');
  function render() {
    RIG.unmountAll(view);
    renderNav();
    $('#hright').innerHTML = (S.active && tab !== 'train' ? `<button class="hbtn" data-go="train" style="color:var(--ac2)">● Đang tập</button> ` : '') + `<span class="sexsw">${Object.entries(SEXES).map(([k, n]) => `<button data-sex="${k}" class="${S.settings.sex === k ? 'on' : ''}">${k === 'm' ? '👨' : '👩'} ${n}</button>`).join('')}</span>`;
    ({ lib: vLib, plan: vPlan, train: vTrain, prog: vProg, set: vSet })[tab]();
    mountFigs(view);
  }
  $('#hright').addEventListener('click', e => {
    if (e.target.closest('[data-go]')) return go('train');
    const b = e.target.closest('[data-sex]'); if (b && b.dataset.sex !== S.settings.sex) { S.settings.sex = b.dataset.sex; save(); render(); toast(b.dataset.sex === 'f' ? 'Đã chuyển sang bài tập & giáo án cho Nữ' : 'Đã chuyển sang bài tập & giáo án cho Nam'); }
  });

  // ---------- THƯ VIỆN ----------
  const LF = { q: '', g: 'all', place: 'all', all: false };
  function libList() {
    return EX.filter(e => (LF.all || e.sx === 'u' || e.sx === S.settings.sex) && (LF.g === 'all' || e.g === LF.g) &&
      (LF.place === 'all' || (LF.place === 'home' ? HOME.has(e.e) : !HOME.has(e.e))) &&
      (!LF.q || fold(e.n + ' ' + e.en + ' ' + GROUPS[e.g].n).includes(fold(LF.q))));
  }
  function libGrid() {
    const L = libList();
    return L.length ? L.map(e => `<button class="ex" data-open="${e.id}"><div class="fig" data-ex="${e.id}"></div><div class="mi">${ANAT.icon(e.m, e.m2)}</div>${e.sx !== 'u' ? `<span class="sxb ${e.sx}">${e.sx === 'f' ? 'Nữ' : 'Nam'}</span>` : ''}<div class="nm">${esc(e.n)}</div><div class="meta"><span class="dot" style="--c:${GROUPS[e.g].c}"></span>${GROUPS[e.g].n} · ${EQUIP[e.e]}<span class="sp"></span>${lvBars(e.lv)}</div></button>`).join('')
      : '<div class="empty" style="grid-column:1/-1">Không tìm thấy bài tập phù hợp</div>';
  }
  const cntTxt = () => `${libList().length} bài tập ${LF.all ? '' : 'phù hợp cho ' + SEXES[S.settings.sex]} · chạm để xem hướng dẫn`;
  function vLib() {
    view.innerHTML = `
      <div style="margin-top:12px"><input id="q" placeholder="🔍 Tìm bài tập (VD: squat, ngực, tạ đơn)…" value="${esc(LF.q)}"></div>
      <div class="seg" style="margin-top:10px">${[['all', 'Tất cả'], ['home', '🏠 Tại nhà'], ['gym', '🏋️ Cần phòng gym']].map(([k, n]) => `<button data-place="${k}" class="${LF.place === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="chips" style="margin-top:8px"><button class="chip ${LF.all ? 'on' : ''}" id="allsx" style="--c:#b98cff">⚥ Cả bài ${S.settings.sex === 'f' ? 'nam' : 'nữ'}</button><button class="chip ${LF.g === 'all' ? 'on' : ''}" data-g="all">Tất cả</button>${Object.entries(GROUPS).map(([k, v]) => `<button class="chip ${LF.g === k ? 'on' : ''}" style="--c:${v.c}" data-g="${k}"><span class="dot"></span>${v.n}</button>`).join('')}</div>
      <div class="card sug" style="margin:10px 0 4px;padding:11px 12px"><b>💡 Muốn tập vùng nào?</b> <span class="sm mu">Chạm để nhận gợi ý bài & tạo buổi tập</span><div class="chips" style="margin-top:6px">${Object.entries(FOCUS).map(([k, v]) => `<button class="chip" data-focus="${k}">${v.i} ${v.n}</button>`).join('')}</div></div>
      <div class="mu sm" id="cnt" style="margin-top:4px"></div>
      <div class="grid" id="grid">${libGrid()}</div><div style="height:16px"></div>`;
    const refill = () => { const g = $('#grid'); RIG.unmountAll(g); g.innerHTML = libGrid(); mountFigs(g); $('#cnt').textContent = cntTxt(); };
    $('#cnt').textContent = cntTxt();
    view.querySelectorAll('[data-focus]').forEach(b => b.onclick = () => editCustom(null, [], b.dataset.focus));
    $('#allsx').onclick = e => { LF.all = !LF.all; e.currentTarget.classList.toggle('on', LF.all); refill(); };
    $('#q').addEventListener('input', e => { LF.q = e.target.value; refill(); });
    view.querySelectorAll('[data-place]').forEach(b => b.onclick = () => { LF.place = b.dataset.place; view.querySelectorAll('[data-place]').forEach(x => x.classList.toggle('on', x === b)); refill(); });
    view.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { LF.g = b.dataset.g; view.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('on', x === b)); refill(); });
  }

  // ---------- GIÁO ÁN ----------
  function seg(key, opts) { return `<div class="seg">${Object.entries(opts).map(([k, v]) => `<button data-set="${key}" data-v="${k}" class="${S.settings[key] === k ? 'on' : ''}">${typeof v === 'string' ? v : v.n}</button>`).join('')}</div>`; }
  function dayCard(d, label, act, extra = '') {
    return `<div class="card day"><div class="hd"><div class="n">${label}</div><div class="sp"><b>${esc(d.n)}</b><div class="sm mu">${d.items.length} bài · ~${Math.round(d.items.reduce((a, it) => a + (+it.sets || 3) * ((it.rest || 75) + 40), 0) / 60)} phút</div></div>${extra}</div>
      ${d.items.map(it => `<div class="it" data-open="${it.ex}"><div class="fig" data-ex="${it.ex}"></div><div class="mi2">${ANAT.icon(byId[it.ex].m, byId[it.ex].m2)}</div><div class="nm">${esc(byId[it.ex].n)}</div><div class="sr">${repsLabel(it)}</div></div>`).join('') || '<div class="it mu sm">Chưa có bài tập – bấm “Sửa bài” để thêm.</div>'}
      <div class="ft">${act}</div></div>`;
  }
  const WDFULL = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  const WORDER = [1, 2, 3, 4, 5, 6, 0];
  const weekItems = d => d.items.map(it => ({ ex: it.ex, sets: +it.sets || 3, reps: it.reps, rest: byId[it.ex].tm ? 45 : S.settings.rest, time: byId[it.ex].tm }));
  let planMode = 'mine';
  const PG = { foc: [], n: 0, place: null, props: null };
  function genCard(selN) {
    const n = PG.n || selN || 3, place = PG.place || S.settings.place;
    return `<div class="card sug"><div class="row"><b class="sp">🎯 Đề xuất giáo án theo nhóm cơ</b><span class="tag a">${S.settings.sex === 'f' ? '👩' : '👨'} ${SEXES[S.settings.sex]}</span></div>
      <div class="sm mu" style="margin-top:2px">Chọn nhóm cơ muốn tập trung (chọn được nhiều), app sẽ đề xuất vài phương án giáo án tuần.</div>
      <div class="chips wrapc" style="margin-top:8px">${Object.entries(FOCUS).map(([k, v]) => `<button class="chip ${PG.foc.includes(k) ? 'on' : ''}" data-pf="${k}">${v.i} ${v.n}</button>`).join('')}</div>
      <div class="lbl">Số buổi mỗi tuần</div><div class="seg">${[2, 3, 4, 5, 6].map(x => `<button data-pn="${x}" class="${x === n ? 'on' : ''}">${x}</button>`).join('')}</div>
      <div class="lbl">Nơi tập · Mục tiêu</div><div class="row" style="gap:8px"><div class="seg sp">${Object.entries(PLACES).map(([k, v]) => `<button data-pp="${k}" class="${place === k ? 'on' : ''}">${v}</button>`).join('')}</div></div>
      <div class="seg" style="margin-top:6px">${Object.entries(GOALS).map(([k, v]) => `<button data-set="goal" data-v="${k}" class="${S.settings.goal === k ? 'on' : ''}">${v.n}</button>`).join('')}</div>
      <button class="btn pri full" style="margin-top:12px" data-pgen="1" ${PG.foc.length ? '' : 'disabled style="opacity:.5;margin-top:12px"'}>✨ Đề xuất giáo án${PG.foc.length ? ' (' + PG.foc.map(k => FOCUS[k].n).join(', ') + ')' : ''}</button>
      ${PG.props ? PG.props.map((p, i) => `<div class="prop"><div class="row"><span class="pn">${i + 1}</span><b class="sp">${esc(p.t)}</b></div><div class="sm mu" style="margin:4px 0 8px">${esc(p.d)}</div>
        ${p.days.map((d, j) => `<div class="pd"><span class="wdb">${WD[p.wd[j]]}</span><div class="sp"><b class="sm">${esc(d.name)}</b><div class="sm mu">${d.items.map(it => esc(byId[it.ex].n)).join(' · ')}</div></div></div>`).join('')}
        <button class="btn grn full" style="margin-top:8px" data-papply="${i}">✓ Dùng phương án này cho kế hoạch tuần</button></div>`).join('') : ''}
    </div>`;
  }
  function vPlan() {
    const st = S.settings, days = planDays(), nx = nextDay(), W = S.week || (S.week = {});
    const sel = WORDER.filter(d => W[d]);
    const mine = genCard(sel.length) + `
      <div class="card"><b>Chọn ngày tập trong tuần</b><div class="sm mu">${sel.length} buổi/tuần · chạm để bật/tắt ngày</div>
        <div class="week">${WORDER.map(d => `<button data-wd="${d}" class="${W[d] ? 'on' : ''} ${d === new Date().getDay() ? 'today' : ''}">${WD[d]}</button>`).join('')}</div>
        <button class="btn full small" data-autofill="1" style="margin-top:10px">⚡ Tự điền bài từ giáo án mẫu (${SEXES[st.sex]} · ${GOALS[st.goal].n} · ${PLACES[st.place]})</button></div>
      ${sel.map(d => dayCard({ n: (W[d].name ? W[d].name + ' · ' : '') + WDFULL[d], items: weekItems(W[d]) }, WD[d],
        `<div class="row"><button class="btn pri sp" data-wstart="${d}" ${W[d].items.length ? '' : 'disabled style="opacity:.5"'}>▶ Bắt đầu</button><button class="btn" data-wedit="${d}">✎ Sửa bài</button></div>`)).join('') || '<div class="card empty">Chọn các ngày bạn muốn tập ở trên, rồi thêm bài tập, số hiệp, số lần cho từng ngày.</div>'}
      <h2>Buổi tập lẻ của tôi</h2>
      ${S.customs.map(c => dayCard({ n: c.name, items: customItems(c).map(x => Object.assign(x, { time: byId[x.ex].tm })) }, '★',
        `<div class="row"><button class="btn pri sp" data-cstart="${c.id}">▶ Bắt đầu</button><button class="btn" data-cedit="${c.id}">Sửa</button><button class="btn red" data-cdel="${c.id}">Xoá</button></div>`)).join('') || '<div class="card empty sm">Buổi tập không gắn với ngày cố định.</div>'}
      <button class="btn full" data-cnew="1" style="margin:4px 0 20px">＋ Tạo buổi tập lẻ</button>`;
    const tpl = () => `
      <h2>Giáo án mẫu cho ${SEXES[st.sex]}</h2>
      <div class="lbl">Dành cho</div>${seg('sex', SEXES)}
      <div class="lbl">Mục tiêu</div>${seg('goal', GOALS)}
      <div class="lbl">Trình độ</div>${seg('level', LEVELS)}
      <div class="lbl">Nơi tập</div>${seg('place', PLACES)}
      <div class="card" style="margin-top:14px"><div class="row"><b class="sp">📅 Lịch tập</b></div><div class="sm" style="margin-top:4px">${LEVELS[st.level].sched}</div>
        <div class="row" style="margin-top:10px"><b class="sp">🎯 ${GOALS[st.goal].n}</b></div><div class="sm mu" style="margin-top:4px">${GOALS[st.goal].note}</div></div>
      ${days.map((d, i) => dayCard(d, String.fromCharCode(65 + i), `<button class="btn ${d.key === nx.key ? 'pri' : ''} full" data-start="${i}">▶ Bắt đầu buổi này${d.key === nx.key ? ' (gợi ý hôm nay)' : ''}</button>`)).join('')}
      <div style="height:16px"></div>`;
    view.innerHTML = `
      <div class="seg" style="margin-top:14px"><button data-pm="mine" class="${planMode === 'mine' ? 'on' : ''}">📝 Kế hoạch của tôi</button><button data-pm="tpl" class="${planMode === 'tpl' ? 'on' : ''}">📚 Giáo án mẫu</button></div>
      ${planMode === 'mine' ? mine : tpl()}`;
    view.onclick = e => {
      const t = e.target.closest('[data-set],[data-start],[data-cstart],[data-cedit],[data-cdel],[data-cnew],[data-pm],[data-wd],[data-wstart],[data-wedit],[data-autofill],[data-pf],[data-pn],[data-pp],[data-pgen],[data-papply]'); if (!t) return;
      const D = t.dataset;
      if (D.pm) { planMode = D.pm; render(); }
      else if (D.pf) { const i = PG.foc.indexOf(D.pf); if (i < 0) PG.foc.push(D.pf); else PG.foc.splice(i, 1); PG.props = null; render(); }
      else if (D.pn) { PG.n = +D.pn; PG.props = null; render(); }
      else if (D.pp) { PG.place = D.pp; PG.props = null; render(); }
      else if (D.pgen) {
        if (!PG.foc.length) return toast('Chọn ít nhất 1 nhóm cơ');
        const n = PG.n || sel.length || 3, wd = sel.length === n ? sel : SCHED[n];
        PG.props = planGen(PG.foc, n, st.sex, PG.place || st.place, st.goal).map(p => Object.assign(p, { wd }));
        render(); setTimeout(() => { const el = $('.prop'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50);
      }
      else if (D.papply) {
        const p = PG.props[+D.papply];
        if (sel.some(d => W[d].items.length) && !confirm('Thay kế hoạch tuần hiện tại bằng phương án này?')) return;
        S.week = {}; p.wd.forEach((d, j) => { S.week[d] = clone(p.days[j]); });
        PG.props = null; save(); render(); window.scrollTo(0, 0); toast('Đã áp dụng: ' + p.days.length + ' buổi/tuần. Bấm ✎ Sửa bài để chỉnh từng ngày.', 3200);
      }
      else if (D.wd) {
        const d = D.wd;
        if (W[d]) { if (W[d].items.length && !confirm(`Bỏ ${WDFULL[d]} khỏi kế hoạch? Các bài đã chọn cho ngày này sẽ bị xoá.`)) return; delete W[d]; }
        else W[d] = { name: '', items: [] };
        save(); render();
      }
      else if (D.wstart) { const w = W[D.wstart]; startSession((w.name || 'Kế hoạch') + ' · ' + WDFULL[D.wstart], weekItems(w)); }
      else if (D.wedit) { const d = D.wedit; editWorkout(clone(W[d]), 'Sửa bài ' + WDFULL[d], 'Lưu ' + WDFULL[d], x => { W[d] = { name: x.name.trim(), items: x.items }; toast('Đã lưu ' + WDFULL[d]); }, true); }
      else if (D.autofill) {
        if (!sel.length) return toast('Hãy chọn ngày tập trước');
        if (sel.some(d => W[d].items.length) && !confirm('Thay bài của các ngày đã chọn bằng giáo án mẫu?')) return;
        sel.forEach((d, i) => { const tp = days[i % days.length]; W[d] = { name: tp.n, items: tp.items.map(it => ({ ex: it.ex, sets: it.sets, reps: it.reps })) }; });
        save(); render(); toast('Đã điền bài cho ' + sel.length + ' ngày');
      }
      else if (t.dataset.set) { PG.props = null; S.settings[t.dataset.set] = t.dataset.v; save(); render(); }
      else if (t.dataset.start) { const d = days[+t.dataset.start]; startSession(d.n, d.items, d.key); }
      else if (t.dataset.cstart) { const c = S.customs.find(x => x.id === t.dataset.cstart); startSession(c.name, customItems(c)); }
      else if (t.dataset.cedit) editCustom(t.dataset.cedit);
      else if (t.dataset.cdel) { const c = S.customs.find(x => x.id === t.dataset.cdel); if (confirm(`Xoá buổi "${c.name}"?`)) { S.customs = S.customs.filter(x => x !== c); save(); render(); } }
      else if (t.dataset.cnew) editCustom(null);
    };
  }

  // ---------- TẬP LUYỆN ----------
  function vTrain() {
    const A = S.active;
    if (!A) {
      const nx = nextDay(), days = planDays(), W = S.week || {}, todayW = W[new Date().getDay()], sel = WORDER.filter(d => W[d]);
      const recent = S.sessions.slice().sort((a, b) => b.start - a.start).slice(0, 3);
      view.innerHTML = `
        <h2>Hôm nay tập gì?</h2>
        ${todayW && todayW.items.length ? `<div class="card hero" style="border-color:var(--ac2)"><div class="sm" style="color:var(--ac2)">📝 Theo kế hoạch của bạn · ${WDFULL[new Date().getDay()]}</div><div style="font-size:19px;font-weight:750;margin:4px 0 2px">${esc(todayW.name || 'Buổi tập hôm nay')}</div><div class="sm mu">${todayW.items.map(it => esc(byId[it.ex].n)).join(' · ')}</div><button class="btn grn full" style="margin-top:12px" data-wtoday="1">▶ Bắt đầu tập</button></div>` : (sel.length ? `<div class="card sm">😌 Hôm nay (${WDFULL[new Date().getDay()]}) là ngày nghỉ theo kế hoạch của bạn. Vẫn muốn tập? Chọn bên dưới.</div>` : '')}
        <div class="card hero"><div class="sm mu">Gợi ý theo giáo án · ${GOALS[S.settings.goal].n} · ${LEVELS[S.settings.level].n} · ${PLACES[S.settings.place]}</div>
          <div style="font-size:19px;font-weight:750;margin:4px 0 2px">${esc(nx.n)}</div><div class="sm mu">${nx.items.map(it => esc(byId[it.ex].n)).join(' · ')}</div>
          <button class="btn pri full" style="margin-top:12px" data-start="${nx.idx}">▶ Bắt đầu tập</button></div>
        <div class="lbl">Hoặc chọn buổi khác</div>
        ${days.filter(d => d.key !== nx.key).map(d => `<button class="card row" style="width:100%;text-align:left" data-start="${d.idx}"><span class="sp"><b>${esc(d.n)}</b><br><span class="sm mu">${d.items.length} bài</span></span><span style="color:var(--ac)">▶</span></button>`).join('')}
        ${S.customs.map(c => `<button class="card row" style="width:100%;text-align:left" data-cstart="${c.id}"><span class="sp"><b>★ ${esc(c.name)}</b><br><span class="sm mu">${c.items.length} bài</span></span><span style="color:var(--ac)">▶</span></button>`).join('')}
        <button class="btn full" data-blank="1" style="margin-top:6px">＋ Buổi trống – tự chọn bài khi tập</button>
        ${recent.length ? `<div class="lbl" style="margin-top:20px">Gần đây</div>${recent.map(s => `<div class="card row"><span class="sp"><b>${esc(s.name)}</b><br><span class="sm mu">${WD[new Date(s.start).getDay()]} ${dstr(s.start)} · ${dur(s.end - s.start)} · ${s.items.length} bài</span></span><button class="btn small" data-again="${s.id}">Tập lại</button></div>`).join('')}` : ''}
        <div style="height:10px"></div>`;
      view.onclick = e => {
        const t = e.target.closest('[data-start],[data-cstart],[data-blank],[data-again],[data-wtoday]'); if (!t) return;
        if (t.dataset.wtoday) startSession((todayW.name || 'Kế hoạch') + ' · ' + WDFULL[new Date().getDay()], weekItems(todayW));
        else if (t.dataset.start) { const d = days[+t.dataset.start]; startSession(d.n, d.items, d.key); }
        else if (t.dataset.cstart) { const c = S.customs.find(x => x.id === t.dataset.cstart); startSession(c.name, customItems(c)); }
        else if (t.dataset.blank) { openPicker('Chọn bài tập cho buổi này', ids => { S.active = null; addToActive(ids); go('train'); }); }
        else if (t.dataset.again) { const s = S.sessions.find(x => x.id === t.dataset.again); startSession(s.name, s.items.map(it => ({ ex: it.ex, sets: it.sets.length, reps: it.time ? '30' : String(it.sets[0].r || 10), rest: it.time ? 45 : S.settings.rest })), s.planKey); }
      };
      return;
    }
    keepAwake();
    const done = A.items.reduce((a, it) => a + it.sets.filter(s => s.done).length, 0), total = A.items.reduce((a, it) => a + it.sets.length, 0);
    view.innerHTML = `
      <div class="card hero" style="margin-top:12px"><div class="row"><div class="sp"><div class="sm mu">Đang tập</div><b style="font-size:18px">${esc(A.name)}</b></div><div style="text-align:right"><div class="sm mu">Thời gian</div><b id="elapsed" style="font-size:20px;color:var(--ac2);font-variant-numeric:tabular-nums">0:00</b></div></div>
        <div class="pb" style="height:6px;background:#2a2a2a;border-radius:4px;margin:10px 0 4px;overflow:hidden"><i style="display:block;height:100%;width:${total ? done / total * 100 : 0}%;background:var(--ac)"></i></div>
        <div class="sm mu">${done}/${total} hiệp hoàn thành</div>
        <div class="row" style="margin-top:10px"><button class="btn grn sp" data-finish="1">✓ Kết thúc buổi tập</button><button class="btn red" data-cancel="1">Huỷ</button></div></div>
      ${A.items.map((it, i) => trainCard(it, i)).join('')}
      <button class="btn full" data-addex="1" style="margin:6px 0 24px">＋ Thêm bài tập</button>`;
    tick();
    view.onclick = e => {
      const t = e.target.closest('[data-finish],[data-cancel],[data-addex],[data-ck],[data-addset],[data-delset],[data-mv],[data-rm],[data-open]'); if (!t || t.dataset.open) return;
      const D = t.dataset;
      if (D.finish) finishSession();
      else if (D.cancel) { if (confirm('Huỷ buổi tập này? Dữ liệu buổi này sẽ không được lưu.')) { S.active = null; save(); stopRest(); releaseWake(); render(); } }
      else if (D.addex) openPicker('Thêm bài tập', ids => { addToActive(ids); render(); });
      else if (D.ck != null) {
        const [i, s] = D.ck.split('|').map(Number), it = A.items[i], st = it.sets[s];
        st.done = !st.done;
        if (st.done) {
          const prev = lastSets(it.ex)[s] || lastSets(it.ex).slice(-1)[0];
          if (st.r === '') st.r = prev ? prev.r : (parseInt(it.reps) || 10);
          if (st.kg === '' && !it.time && prev && prev.kg) st.kg = prev.kg;
          save(); render();
          const last = s === it.sets.length - 1 && i === A.items.length - 1;
          if (!last) startRest(it.rest || S.settings.rest);
        } else { save(); render(); }
      }
      else if (D.addset) { const it = A.items[+D.addset], ls = it.sets[it.sets.length - 1]; it.sets.push({ kg: ls ? ls.kg : '', r: '', done: false }); save(); render(); }
      else if (D.delset) { const it = A.items[+D.delset]; if (it.sets.length > 1) { it.sets.pop(); save(); render(); } }
      else if (D.mv) { const [i, d] = D.mv.split('|').map(Number), j = i + d; if (j >= 0 && j < A.items.length) { [A.items[i], A.items[j]] = [A.items[j], A.items[i]]; save(); render(); } }
      else if (D.rm) { const i = +D.rm; if (confirm(`Bỏ bài "${byId[A.items[i].ex].n}" khỏi buổi này?`)) { A.items.splice(i, 1); save(); render(); } }
    };
    view.oninput = e => {
      const t = e.target; if (!t.dataset.f) return;
      const [i, s, k] = t.dataset.f.split('|'); A.items[+i].sets[+s][k] = t.value; save();
    };
  }
  function trainCard(it, i) {
    const ex = byId[it.ex], prev = lastSets(it.ex), A = S.active;
    return `<div class="card wk">
      <div class="exh"><div class="fig" data-ex="${it.ex}" data-open="${it.ex}"></div><div class="sp"><div class="nm" data-open="${it.ex}">${esc(ex.n)} <span class="mu sm">ⓘ</span></div><div class="sm" style="color:var(--ac2)">${it.sets.length} × ${esc(it.reps)}${it.time ? ' giây' : ''} · nghỉ ${mmss(it.rest)}</div></div>
        <div style="display:flex;gap:4px"><button class="btn small" data-mv="${i}|-1">↑</button><button class="btn small" data-mv="${i}|1">↓</button><button class="btn small red" data-rm="${i}">✕</button></div></div>
      <table class="sets"><tr><th>Hiệp</th><th>Lần trước</th>${it.time ? '' : '<th>kg</th>'}<th>${it.time ? 'Giây' : 'Lần'}</th><th></th></tr>
      ${it.sets.map((s, j) => { const p = prev[j]; const pl = p ? (it.time ? `${p.r}s` : (p.kg ? `${fmtKg(p.kg)}×${p.r}` : `${p.r} lần`)) : '–';
        return `<tr class="${s.done ? 'done' : ''}"><td class="n">${j + 1}</td><td class="prev">${pl}</td>${it.time ? '' : `<td><input inputmode="decimal" data-f="${i}|${j}|kg" value="${esc(s.kg)}" placeholder="${p && p.kg ? fmtKg(p.kg) : (ex.e === 'bw' ? '0' : 'kg')}"></td>`}<td><input inputmode="numeric" data-f="${i}|${j}|r" value="${esc(s.r)}" placeholder="${p ? p.r : (parseInt(it.reps) || '')}"></td><td><button class="ck" data-ck="${i}|${j}">✓</button></td></tr>`; }).join('')}
      </table>
      <div class="row" style="margin-top:8px"><button class="btn small" data-addset="${i}">＋ Hiệp</button><button class="btn small" data-delset="${i}">− Hiệp</button></div>
    </div>`;
  }

  // ---------- biểu đồ ----------
  function barChart(vals, labels, color = '#c6f41f') {
    const W = 340, H = 150, P = 22, max = Math.max(1, ...vals), bw = (W - P) / vals.length;
    return `<svg viewBox="0 0 ${W} ${H}" class="chart">${vals.map((v, i) => { const h = (H - 40) * v / max, x = P + i * bw + bw * 0.18, w = bw * 0.64;
      return `<rect x="${x}" y="${H - 22 - h}" width="${w}" height="${Math.max(h, 1.5)}" rx="4" fill="${i === vals.length - 1 ? color : color + '88'}"/>${v ? `<text x="${x + w / 2}" y="${H - 27 - h}" fill="#e6edf3" font-size="10" text-anchor="middle">${v}</text>` : ''}<text x="${x + w / 2}" y="${H - 7}" fill="#8b98a9" font-size="9.5" text-anchor="middle">${labels[i]}</text>`; }).join('')}</svg>`;
  }
  function lineChart(pts, color = '#2ee6a6', unit = '') {
    if (pts.length < 2) return `<div class="empty sm">Cần ít nhất 2 lần ghi để vẽ biểu đồ</div>`;
    const W = 340, H = 160, L = 36, Rr = 10, T = 14, B = 24;
    const ys = pts.map(p => p.y), mn = Math.min(...ys), mx = Math.max(...ys), span = (mx - mn) || 1;
    const X = i => L + (W - L - Rr) * i / (pts.length - 1), Y = v => T + (H - T - B) * (1 - (v - mn) / span);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
    const step = Math.ceil(pts.length / 6);
    return `<svg viewBox="0 0 ${W} ${H}" class="chart">
      ${[mn, (mn + mx) / 2, mx].map(v => `<line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#222b36"/><text x="${L - 5}" y="${Y(v) + 3}" fill="#8b98a9" font-size="9.5" text-anchor="end">${fmtKg(v)}</text>`).join('')}
      <path d="${d} L${X(pts.length - 1)},${H - B} L${L},${H - B}Z" fill="${color}" opacity=".1"/>
      <path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>
      ${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="3.2" fill="${color}"/>${i % step === 0 || i === pts.length - 1 ? `<text x="${X(i)}" y="${H - 7}" fill="#8b98a9" font-size="9" text-anchor="middle">${p.x}</text>` : ''}`).join('')}
      <text x="${W - Rr}" y="10" fill="${color}" font-size="10" text-anchor="end">${unit}</text></svg>`;
  }

  // ---------- TIẾN ĐỘ ----------
  let progEx = null;
  function vProg() {
    const ss = S.sessions.slice().sort((a, b) => a.start - b.start);
    const now = Date.now(), wk0 = weekStart(now);
    const thisWeek = ss.filter(s => s.start >= wk0).length;
    const v30 = ss.filter(s => s.start > now - 30 * 864e5).reduce((a, s) => a + s.items.reduce((b, it) => b + vol(it), 0), 0);
    const hrs = ss.reduce((a, s) => a + (s.end - s.start), 0) / 36e5;
    let streak = 0; for (let w = wk0; ; w -= 7 * 864e5) { if (ss.some(s => s.start >= w && s.start < w + 7 * 864e5)) streak++; else if (w !== wk0) break; if (streak > 200 || w < wk0 - 400 * 864e5) break; }
    const weeks = Array.from({ length: 8 }, (_, i) => wk0 - (7 - i) * 7 * 864e5);
    const wVals = weeks.map(w => ss.filter(s => s.start >= w && s.start < w + 7 * 864e5).length);
    const used = [...new Set(ss.flatMap(s => s.items.map(it => it.ex)))].filter(id => byId[id]);
    if (!used.includes(progEx)) progEx = used[0] || null;
    let exChart = '';
    if (progEx) {
      const h = historyOf(progEx), tm = byId[progEx].tm;
      const pts = h.map(({ at, it }) => ({ x: dshort(at), y: tm ? Math.max(...it.sets.map(s => s.r || 0)) : (Math.max(...it.sets.map(s => e1rm(s.kg, s.r))) || Math.max(...it.sets.map(s => s.r || 0))) }));
      const b = bestOf(progEx);
      const isBw = !tm && !b.kg;
      exChart = `<div class="pr" style="margin-bottom:8px">${tm ? `<div><b>${b.sec}s</b><span class="sm mu">Lâu nhất</span></div>` : isBw ? `<div><b>${b.reps}</b><span class="sm mu">Lần nhiều nhất</span></div>` : `<div><b>${fmtKg(b.kg)}</b><span class="sm mu">kg nặng nhất</span></div><div><b>${fmtKg(b.rm)}</b><span class="sm mu">1RM ước tính</span></div>`}<div><b>${b.n}</b><span class="sm mu">buổi</span></div></div>` +
        lineChart(pts, '#c6f41f', tm ? 'giây' : isBw ? 'lần' : '1RM ước tính (kg)');
    }
    const bws = S.bw.slice().sort((a, b) => a.d < b.d ? -1 : 1);
    const hist = ss.slice().reverse();
    view.innerHTML = `
      <h2>Tổng quan</h2>
      <div class="stats">
        <div class="stat" style="--c:#c6f41f"><div class="ic">🏋️</div><div><b>${ss.length}</b><span>Tổng buổi tập</span></div></div>
        <div class="stat" style="--c:#2ee6a6"><div class="ic">📅</div><div><b>${thisWeek}</b><span>Buổi tuần này</span></div></div>
        <div class="stat" style="--c:#ffcc33"><div class="ic">🔥</div><div><b>${streak}</b><span>Tuần liên tiếp</span></div></div>
        <div class="stat" style="--c:#3fa7ff"><div class="ic">⚖️</div><div><b>${fmtKg(v30 / 1000)}t</b><span>Khối lượng 30 ngày</span></div></div>
      </div>
      <div class="card"><b>Số buổi tập 8 tuần gần nhất</b>${barChart(wVals, weeks.map(w => dshort(w)))}<div class="sm mu">Tổng thời gian tập: ${fmtKg(hrs)} giờ</div></div>
      <div class="card"><b>Tiến bộ theo bài tập</b>
        ${used.length ? `<select id="pex" style="margin:8px 0">${used.map(id => `<option value="${id}" ${id === progEx ? 'selected' : ''}>${esc(byId[id].n)}</option>`).join('')}</select>${exChart}` : '<div class="empty sm">Tập và ghi lại vài buổi để xem biểu đồ tiến bộ.</div>'}</div>
      <div class="card"><b>Cân nặng cơ thể</b>
        <div class="row" style="margin:8px 0"><input id="bwv" inputmode="decimal" placeholder="kg hôm nay" style="flex:1"><button class="btn pri" data-bw="1">Lưu</button></div>
        ${bws.length ? lineChart(bws.slice(-20).map(x => ({ x: x.d.slice(8) + '/' + x.d.slice(5, 7), y: x.kg })), '#2ee6a6', 'kg') + `<div class="sm mu">Mới nhất: <b style="color:var(--tx)">${fmtKg(bws[bws.length - 1].kg)} kg</b>${bws.length > 1 ? ` (${(bws[bws.length - 1].kg - bws[0].kg >= 0 ? '+' : '') + fmtKg(bws[bws.length - 1].kg - bws[0].kg)} kg so với lần đầu)` : ''}</div>` : '<div class="sm mu">Chưa có dữ liệu cân nặng.</div>'}</div>
      <h2>Lịch sử tập</h2>
      <div class="card hist">${hist.length ? hist.map(s => `<div class="it"><div class="row"><div class="sp"><b>${esc(s.name)}</b><div class="sm mu">${WD[new Date(s.start).getDay()]} ${dstr(s.start)} · ${dur(s.end - s.start)} · ${s.items.reduce((a, it) => a + it.sets.length, 0)} hiệp · ${fmtKg(s.items.reduce((a, it) => a + vol(it), 0))} kg</div></div><button class="btn small" data-hx="${s.id}">Chi tiết</button></div>
        <div class="hx" id="hx-${s.id}" style="display:none;margin-top:8px">${s.items.map(it => `<div class="sm" style="margin:4px 0"><b>${esc(byId[it.ex] ? byId[it.ex].n : it.ex)}</b>: <span class="mu">${it.sets.map(x => it.time ? x.r + 's' : (x.kg ? fmtKg(x.kg) + '×' + x.r : x.r + ' lần')).join(', ')}</span></div>`).join('')}<button class="btn small red" data-hdel="${s.id}" style="margin-top:6px">Xoá buổi này</button></div></div>`).join('') : '<div class="empty">Chưa có buổi tập nào. Vào tab Giáo án hoặc Tập luyện để bắt đầu!</div>'}</div>
      <div style="height:10px"></div>`;
    const sel = $('#pex'); if (sel) sel.onchange = () => { progEx = sel.value; render(); };
    view.onclick = e => {
      const t = e.target.closest('[data-bw],[data-hx],[data-hdel]'); if (!t) return;
      if (t.dataset.bw) { const v = parseFloat($('#bwv').value.replace(',', '.')); if (!(v > 20 && v < 400)) return toast('Nhập cân nặng hợp lệ (kg)'); const d = todayKey(); S.bw = S.bw.filter(x => x.d !== d); S.bw.push({ d, kg: v }); save(); render(); toast('Đã lưu cân nặng'); }
      else if (t.dataset.hx) { const el = $('#hx-' + t.dataset.hx); el.style.display = el.style.display === 'none' ? 'block' : 'none'; }
      else if (t.dataset.hdel) { if (confirm('Xoá vĩnh viễn buổi tập này khỏi lịch sử?')) { S.sessions = S.sessions.filter(s => s.id !== t.dataset.hdel); save(); render(); } }
    };
  }

  // ---------- CÀI ĐẶT + SAO LƯU ----------
  function exportData() { const { active, ...rest } = S; return { app: 'gym-sotap', v: 1, at: Date.now(), data: rest }; }
  function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
  async function shareFile() {
    const name = `gym-backup-${todayKey()}.json`;
    const blob = new Blob([JSON.stringify(exportData())], { type: 'application/json' });
    try {
      const file = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Sao lưu GYM' }); return; }
    } catch (e) { if (e.name === 'AbortError') return; }
    download(blob, name); toast('Đã tải file sao lưu');
  }
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function toCode() {
    const txt = JSON.stringify(exportData());
    if ('CompressionStream' in window) {
      const st = new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'));
      return 'GYM1:' + b64(new Uint8Array(await new Response(st).arrayBuffer()));
    }
    return 'GYM0:' + b64(new TextEncoder().encode(txt));
  }
  async function fromCode(code) {
    code = code.replace(/\s+/g, '');
    const m = /^GYM([01]):(.+)$/.exec(code); if (!m) throw new Error('Mã không hợp lệ');
    const bytes = unb64(m[2]);
    if (m[1] === '1') { const st = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')); return JSON.parse(await new Response(st).text()); }
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function applyImport(obj, mode) {
    const d = obj && (obj.data || obj);
    if (!d || !Array.isArray(d.sessions)) throw new Error('File không đúng định dạng');
    if (mode === 'replace') {
      S = Object.assign(clone(DEF), d, { settings: Object.assign({}, DEF.settings, d.settings), active: S.active });
    } else {
      const byKey = (a, b, k) => { const m = new Map(a.map(x => [x[k], x])); (b || []).forEach(x => m.set(x[k], x)); return [...m.values()]; };
      S.sessions = byKey(S.sessions, d.sessions, 'id');
      S.customs = byKey(S.customs, d.customs, 'id');
      S.bw = byKey(S.bw, d.bw, 'd');
      S.week = Object.assign({}, d.week || {}, S.week || {});
    }
    save(); render();
    toast(`Đã nhập: ${S.sessions.length} buổi tập trong sổ`);
  }
  let impMode = 'merge';
  function vSet() {
    const st = S.settings;
    view.innerHTML = `
      <h2>Cài đặt</h2>
      <div class="card">
        <div class="row"><span class="sp">Thời gian nghỉ mặc định</span><select id="rst" style="width:auto">${[45, 60, 75, 90, 120, 150, 180].map(v => `<option value="${v}" ${+st.rest === v ? 'selected' : ''}>${mmss(v)}</option>`).join('')}</select></div>
        <div class="row" style="margin-top:12px"><span class="sp">Âm báo hết giờ nghỉ</span><button class="sw ${st.sound ? 'on' : ''}" data-tg="sound"></button></div>
        <div class="row" style="margin-top:12px"><span class="sp">Rung khi hết giờ nghỉ</span><button class="sw ${st.vib ? 'on' : ''}" data-tg="vib"></button></div>
      </div>
      <h2>Dùng trên nhiều máy</h2>
      <div class="card">
        <div class="sm mu">Dữ liệu lưu ngay trên máy này (không cần tài khoản). Để dùng máy khác: trên máy này bấm <b>Gửi sao lưu</b> → gửi qua Zalo / Messenger / Drive → trên máy kia mở app, bấm <b>Nhập file</b>. Hoặc dùng <b>mã sao lưu</b> để dán qua tin nhắn.</div>
        <div class="lbl">Khi nhập dữ liệu</div>
        <div class="seg"><button data-im="merge" class="${impMode === 'merge' ? 'on' : ''}">Gộp với dữ liệu máy này</button><button data-im="replace" class="${impMode === 'replace' ? 'on' : ''}">Thay thế toàn bộ</button></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">
          <button class="btn pri" data-bk="share">📤 Gửi sao lưu</button><button class="btn" data-bk="file">📥 Nhập file</button>
          <button class="btn" data-bk="copy">📋 Sao chép mã</button><button class="btn" data-bk="paste">📝 Dán mã</button>
        </div>
        <input type="file" id="impf" accept=".json,application/json" style="display:none">
        <div class="sm mu" style="margin-top:10px">Sổ hiện có: ${S.sessions.length} buổi tập · ${S.customs.length} buổi tự tạo · ${S.bw.length} lần cân.</div>
      </div>
      <h2>Cài lên màn hình chính</h2>
      <div class="card sm"><b>Android (Chrome):</b> menu ⋮ → <i>Thêm vào màn hình chính / Cài đặt ứng dụng</i>.<br><b>iPhone (Safari):</b> nút Chia sẻ ⬆ → <i>Thêm vào MH chính</i>.<br><span class="mu">Sau khi cài, app chạy toàn màn hình và dùng được khi không có mạng.</span></div>
      <div class="card"><button class="btn red full" data-wipe="1">Xoá toàn bộ dữ liệu trên máy này</button></div>
      <div class="sm mu" style="text-align:center;margin:10px 0 20px">GYM · ${EX.length} bài tập · v1.0</div>`;
    $('#rst').onchange = e => { st.rest = +e.target.value; save(); };
    $('#impf').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try { applyImport(JSON.parse(await f.text()), impMode); } catch (err) { alert('Không đọc được file: ' + err.message); }
      e.target.value = '';
    };
    view.onclick = async e => {
      const t = e.target.closest('[data-tg],[data-im],[data-bk],[data-wipe]'); if (!t) return;
      if (t.dataset.tg) { st[t.dataset.tg] = !st[t.dataset.tg]; save(); t.classList.toggle('on', st[t.dataset.tg]); if (t.dataset.tg === 'sound' && st.sound) beep(); }
      else if (t.dataset.im) { impMode = t.dataset.im; $$('[data-im]').forEach(b => b.classList.toggle('on', b === t)); }
      else if (t.dataset.bk === 'share') shareFile();
      else if (t.dataset.bk === 'file') { if (impMode === 'replace' && !confirm('Chế độ "Thay thế toàn bộ" sẽ xoá dữ liệu hiện có trên máy này. Tiếp tục?')) return; $('#impf').click(); }
      else if (t.dataset.bk === 'copy') {
        const code = await toCode();
        try { await navigator.clipboard.writeText(code); toast(`Đã sao chép mã (${Math.round(code.length / 1024 * 10) / 10} KB) – dán vào tin nhắn để gửi`); }
        catch (err) { openSheet('Mã sao lưu', () => `<div class="sm mu">Chọn toàn bộ và sao chép mã dưới đây:</div><textarea readonly>${esc(code)}</textarea>`); }
      }
      else if (t.dataset.bk === 'paste') {
        openSheet('Dán mã sao lưu', () => `<div class="sm mu">Dán mã bắt đầu bằng <b>GYM1:</b> rồi bấm Nhập. Chế độ: <b>${impMode === 'merge' ? 'Gộp' : 'Thay thế toàn bộ'}</b>.</div><textarea id="codeIn" placeholder="GYM1:..."></textarea><button class="btn pri full" style="margin-top:10px" data-act="imp">Nhập dữ liệu</button>`, {
          async imp(b, api) {
            try { const obj = await fromCode($('#codeIn', api.body).value); if (impMode === 'replace' && !confirm('Thay thế toàn bộ dữ liệu trên máy này?')) return; applyImport(obj, impMode); api.close(); }
            catch (err) { alert('Mã không hợp lệ hoặc bị thiếu. Hãy sao chép lại đầy đủ.'); }
          }
        });
      }
      else if (t.dataset.wipe) { if (confirm('Xoá vĩnh viễn toàn bộ lịch sử tập, buổi tự tạo và cân nặng trên máy này? Không thể hoàn tác (trừ khi bạn có file sao lưu).')) { S = clone(DEF); save(); render(); toast('Đã xoá dữ liệu'); } }
    };
  }

  // ---------- sự kiện chung ----------
  document.addEventListener('click', e => {
    if (e.target.closest('.sheet')) return;
    const o = e.target.closest('[data-open]');
    if (o && view.contains(o)) { e.stopPropagation(); openEx(o.dataset.open); }
  }, true);
  window.addEventListener('hashchange', () => { const t = location.hash.slice(1); if (t in ICON && t !== tab) { tab = t; render(); } });
  window.addEventListener('storage', e => { if (e.key === KEY) { S = load(); render(); } });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
  render();
})();
