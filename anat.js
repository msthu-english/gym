// Bản đồ cơ giải phẫu (trước / sau) – cơ được tập tô xanh chanh
(function () {
  // Nửa trái cơ thể (x < 50), nửa phải lấy đối xứng
  const SIL = 'M50,3 Q41,3 41,13 Q41,21 45,24 L45,27 Q38,29 31,32 Q23,35 22,45 Q20,55 21,64 Q19,70 19,75 Q15,86 15,98 L15,104 Q13,110 14,116 Q17,120 21,117 L22,104 Q26,92 27,78 Q30,68 31,60 L33,52 Q34,64 35,74 Q36,84 34,96 Q32,106 32,118 Q33,136 36,152 Q34,162 35,174 Q37,188 39,199 Q35,204 35,207 Q40,210 46,207 L46,199 Q47,184 46,170 Q45,160 46,152 Q48,132 48.5,118 L49,108 L50,108 Z';
  const FRONT = [
    ['traps', 'M45,26 Q39,29 32,32.5 L44,33 Q46,30 45,26 Z'],
    ['shoulders', 'M31.5,33 Q23,35 22.5,47 Q26,46 29.5,43.5 Q33.5,39.5 34.5,34.5 Z'],
    ['chest', 'M35,35 Q33.5,46 36.5,53.5 Q43,57.5 49.4,54 L49.4,35.5 Q42,33.2 35,35 Z'],
    ['biceps', 'M23.5,48.5 Q21.5,60 24,70 Q28,70.5 30,62 Q31.5,54 29.5,46 Z'],
    ['forearms', 'M20.5,75 Q16.5,88 17.5,101 Q20.5,102.5 22.5,101 Q26.5,89 27,77 Q24,73 20.5,75 Z'],
    ['abs', 'M42.3,57.5 L49.2,57.5 L49.2,65 L42.3,65.5 Q41.6,61 42.3,57.5 Z'],
    ['abs', 'M42,67 L49.2,66.8 L49.2,74.5 L42,75 Q41.4,71 42,67 Z'],
    ['abs', 'M42,76.5 L49.2,76.3 L49.2,84 L42.4,84.5 Q41.4,80 42,76.5 Z'],
    ['abs', 'M42.6,86 L49.2,86 L49.2,98 Q45,95 42.6,86 Z'],
    ['obliques', 'M36.8,56 Q34.8,70 37.2,86 Q39.6,89.5 41,85 L40.8,58 Q39,55.5 36.8,56 Z'],
    ['quads', 'M34.2,101 Q31.3,121 35.2,147 Q38,150 39.3,141 Q38.4,121 40.3,104 Z'],
    ['quads', 'M40.6,103 Q38.8,125 41.4,145 Q44.2,148.5 45.2,140 Q46.2,121 45.2,105 Z'],
    ['quads', 'M45.2,127 Q42.6,140 43.6,149.5 Q47.4,151 47.6,144 Q47.6,134 45.2,127 Z'],
    ['quads', 'M45.6,104 Q49,108 49.3,111 Q48.4,122 46.2,125 Z'],
    ['calves', 'M37.2,158 Q34.4,172 38.2,190 L40.8,190 Q41.2,172 40.4,158 Z'],
    ['calves', 'M43,158 Q46.2,169 45.2,182 L42.4,180 Q41.2,168 43,158 Z']
  ];
  const BACK = [
    ['traps', 'M49.4,23 Q44,28 32,32.5 Q40,37.5 44,47 Q47.4,57 49.4,62 Z'],
    ['shoulders', 'M31.5,33 Q23,35.5 22.5,47 Q27,46 30.8,42.5 Q34,38.5 33.4,34 Z'],
    ['triceps', 'M23.5,48 Q21.4,60 24,72 Q28,72.5 30,62 Q31.4,52 29.4,46 Z'],
    ['forearms', 'M20.5,75 Q16.5,88 17.5,101 Q20.5,102.5 22.5,101 Q26.5,89 27,77 Q24,73 20.5,75 Z'],
    ['lats', 'M33.4,44.5 Q33.2,58 38,73 Q43,80 47.2,78.5 Q44.2,64 44,51 Q40,45 33.4,44.5 Z'],
    ['lowerback', 'M44.6,79 Q42.6,88 43.4,94.5 L49.4,96 L49.4,66 Q48,76 44.6,79 Z'],
    ['glutes', 'M35.2,95 Q31.8,105 35,114.5 Q42,120.5 49.4,116.5 L49.4,97 Q42,92.5 35.2,95 Z'],
    ['hamstrings', 'M35.2,119 Q33,134 37,150 Q41,152.5 42.8,146 Q43.6,132 47.4,120.5 Q41,121.5 35.2,119 Z'],
    ['hamstrings', 'M43.6,124 Q47.6,134 46.2,148 Q44,149 43.4,146 Q44,134 43.6,124 Z'],
    ['calves', 'M36.4,156 Q32.4,166 36.2,181 Q40,183 41.8,176 Q43.2,166 41.6,156 Z'],
    ['calves', 'M42.2,157 Q47.2,166 45.4,179 Q43.2,181 42.2,176 Q43.4,166 42.2,157 Z']
  ];
  let uid = 0;
  function anatomy(m, m2, opt = {}) {
    const P = new Set(m || []), S = new Set(m2 || []), id = 'an' + (++uid);
    const all = opt.all;
    const fill = k => all || P.has(k) ? `url(#${id}p)` : S.has(k) ? `url(#${id}s)` : `url(#${id}n)`;
    const shapes = list => list.map(([k, d]) => `<path d="${d}" fill="${fill(k)}" stroke="#4d565e" stroke-width=".45" stroke-linejoin="round"/>`).join('');
    const half = inner => `<g>${inner}</g><g transform="translate(100,0) scale(-1,1)">${inner}</g>`;
    const base = `<path d="${SIL}" fill="url(#${id}b)" stroke="#59626a" stroke-width=".6"/>`;
    const fig = (list, back) => half(base + shapes(list)) + (back
      ? `<path d="M44,10 Q50,1 56,10 Q57,19 50,22 Q43,19 44,10 Z" fill="#7d868d" opacity=".5"/><line x1="50" y1="62" x2="50" y2="96" stroke="#59626a" stroke-width=".6"/>`
      : `<line x1="50" y1="35" x2="50" y2="98" stroke="#59626a" stroke-width=".5"/><ellipse cx="50" cy="14" rx="5" ry="6.5" fill="#b9c0c5" opacity=".35"/>`);
    const views = opt.view === 'front' ? [[FRONT, 0, 0]] : opt.view === 'back' ? [[BACK, 1, 0]] : [[FRONT, 0, 0], [BACK, 1, 108]];
    const W = views.length === 1 ? 100 : 208;
    return `<svg viewBox="0 0 ${W} 212" class="${opt.cls || 'anat'}"><defs>
      <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8c949a"/><stop offset=".5" stop-color="#c3c9cd"/><stop offset="1" stop-color="#8c949a"/></linearGradient>
      <linearGradient id="${id}n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dde1e4"/><stop offset="1" stop-color="#a3aab0"/></linearGradient>
      <linearGradient id="${id}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8ff3a"/><stop offset="1" stop-color="#7cbf0a"/></linearGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fbf5a"/><stop offset="1" stop-color="#5f7d2a"/></linearGradient>
    </defs>${views.map(([L, b, ox]) => `<g transform="translate(${ox},0)">${fig(L, b)}</g>`).join('')}</svg>`;
  }
  const BACKSET = new Set(['lats', 'traps', 'lowerback', 'glutes', 'hamstrings', 'triceps']);
  const icon = (m, m2) => anatomy(m, m2, { view: (m || []).some(x => BACKSET.has(x)) ? 'back' : 'front', cls: 'micon' });
  window.ANAT = { anatomy, icon };
})();
