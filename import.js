/* Reads a PDF on the student's own device and sorts it into the parts of an application.
   Built around the two-column layout that Common App uses when it prints an application. */
const Importer = (() => {
  const clean = s => String(s || '').replace(/[\u00ad\u200b]/g, '').replace(/\s+/g, ' ').trim(), low = s => clean(s).toLowerCase();
  const GRADES = /^(9|10|11|12|PG|PG Year)(\s*,\s*(9|10|11|12|PG|PG Year))*$/i, TIMING = /^(School|Break|Year|All year)(\s*,\s*(School|Break|Year|All year))*$/i, HOURS = /(\d+(?:\.\d+)?)\s*hrs?\s*\/\s*wk\s*,?\s*(\d+)\s*wks?\s*\/\s*yr/i, LEVEL = /^(School|State\/Regional|National|International)(\s*,\s*(School|State\/Regional|National|International))*$/i;
  /* Common App activity names, and the name this site uses */
  const TYPES = { 'academic': 'Academic', 'art': 'Art', 'athletics: club': 'Athletics', 'athletics: jv/varsity': 'Athletics', 'career oriented': 'Career oriented', 'career-oriented': 'Career oriented', 'community service (volunteer)': 'Community service', 'community service': 'Community service', 'computer/technology': 'Computer/Technology', 'cultural': 'Cultural', 'dance': 'Dance', 'debate/speech': 'Debate/Speech', 'environmental': 'Environmental', 'family responsibilities': 'Family responsibilities', 'foreign exchange': 'Foreign exchange', 'foreign language': 'Language', 'internship': 'Internship', 'journalism/publication': 'Journalism/Publication', 'junior r.o.t.c.': 'Other', 'lgbt': 'Other', 'music: instrumental': 'Music', 'music: vocal': 'Music', 'religious': 'Religious', 'research': 'Research', 'robotics': 'Robotics', 'school spirit': 'School spirit', 'science/math': 'Science/Math', 'social justice': 'Social justice', 'student govt./politics': 'Student government', 'student govt/politics': 'Student government', 'theater/drama': 'Theater', 'work (paid)': 'Work (paid)', 'other club/activity': 'Other' };
  const HEAD = { 'honors': 'honors', 'activities': 'activities', 'personal essay': 'essay', 'writing': 'writing', 'additional information': 'add', 'challenges and circumstances': 'chal', 'education progression': 'prog', 'responsibilities and circumstances': 'x', 'profile': 'profile', 'personal information': 'profile', 'family': 'x', 'education': 'x', 'testing': 'x', 'future plans': 'x', 'community-based organizations': 'x', 'colleges & universities': 'x', 'colleges and universities': 'x', 'geography and nationality': 'x', 'demographics': 'x', 'language': 'x', 'citizenship': 'x', 'citizenship information': 'x', 'grades': 'x', 'current or most recent year courses': 'x', 'current courses': 'x', 'courses & grades': 'x', 'sat tests': 'x', 'act': 'x', 'school report': 'end', 'affirmations': 'x', 'signature': 'x', 'household': 'x', 'parents': 'x', 'siblings': 'x' };
  /* how each essay prompt starts and ends, only to cut it off the top of the essay */
  const ASK = [['some students have a background', 'share your story.'], ['the lessons we take from obstacles', 'learn from the experience?'], ['reflect on a time when you questioned', 'was the outcome?'], ['reflect on something that someone', 'motivate you?'], ['discuss an accomplishment', 'yourself or others.'], ['describe a topic, idea', 'to learn more?'], ['share an essay on any topic', 'own design.']];

  /* loose pieces of text -> lines made of cells */
  function lines(pages) {
    const out = [];
    pages.forEach((pg, n) => {
      const L = [];
      for (const it of pg.items.filter(i => i.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x)) {
        const l = L.find(q => Math.abs(q.y - it.y) <= Math.max(2.2, it.h * .28)); if (l) l.i.push(it); else L.push({ y: it.y, i: [it] });
      }
      L.sort((a, b) => b.y - a.y).forEach(l => {
        const cells = []; l.i.sort((a, b) => a.x - b.x).forEach(it => { const c = cells[cells.length - 1], gap = c ? it.x - c.r : 0; if (c && gap < it.h * 1.15) { c.t += (gap > it.h * .12 && !/\s$/.test(c.t) && !/^\s/.test(it.str) ? ' ' : '') + it.str; c.r = it.x + it.w; } else cells.push({ x: it.x, r: it.x + it.w, t: it.str, f: it.font, h: it.h }); });
        cells.forEach(c => c.t = clean(c.t)); const k = cells.filter(c => c.t); if (k.length) out.push({ p: n, y: l.y, H: pg.height, cells: k, t: k.map(c => c.t).join(' ') });
      });
    });
    /* headers and footers: copyright lines, page numbers, and lines repeated at the edge of most pages */
    const edge = l => l.y < l.H * .075 || l.y > l.H * .93, key = l => low(l.t).replace(/\d+/g, '#'), seen = {};
    out.forEach(l => { if (edge(l)) (seen[key(l)] ||= new Set()).add(l.p); });
    return out.filter(l => !/©.*common app/i.test(l.t) && !/property of (the )?common app/i.test(l.t) && !(edge(l) && (/^(page )?\d+( (of|\/) \d+)?$/i.test(l.t) || (pages.length > 1 && seen[key(l)].size >= Math.max(2, pages.length * .5)))));
  }

  /* lines -> paragraphs, using short last lines and wider gaps */
  function prose(L) {
    if (!L.length) return ''; const right = Math.max(...L.map(l => l.cells[l.cells.length - 1].r)), left = Math.min(...L.map(l => l.cells[0].x)), gaps = [];
    for (let i = 1; i < L.length; i++) if (L[i].p === L[i - 1].p) gaps.push(L[i - 1].y - L[i].y); gaps.sort((a, b) => a - b); const g = gaps[gaps.length >> 2] || 14; let o = L[0].t;
    for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], wide = a.p === b.p && a.y - b.y > g * 1.4, end = a.cells[a.cells.length - 1].r, first = b.t.split(' ')[0].length * (b.cells[0].h || 11) * .55, brk = wide || (/[.!?…"”’)]$/.test(a.t) && end + first < right - (right - left) * .04 && end < right - (right - left) * .1); o += brk ? '\n\n' + b.t : /[a-z]-$/.test(a.t) && /^[a-z]/.test(b.t) ? b.t : ' ' + b.t; }
    return o.trim();
  }
  function takePrompt(t) { const l = low(t); for (let i = 0; i < ASK.length; i++) if (l.startsWith(ASK[i][0])) { const flat = t.replace(/\s/g, ' '), e = flat.toLowerCase().indexOf(ASK[i][1]); if (e > -1 && e < 700) return [i, t.slice(e + ASK[i][1].length).trim()]; const p = t.indexOf('\n\n'); return [i, p > -1 ? t.slice(p).trim() : t]; } return [null, t]; }

  function activities(L) {
    const out = []; let a = null;
    for (const l of L) for (const c of l.cells) {
      const k = TYPES[low(c.t)];
      if (k) { a = { kind: k, raw: low(c.t), grades: '', hrs: '', wks: '', T: [] }; out.push(a); continue; }
      if (!a) continue; const h = c.t.match(HOURS);
      if (h) { a.hrs = h[1]; a.wks = h[2]; } else if (GRADES.test(c.t) && !a.grades) a.grades = c.t.replace(/ Year/i, ''); else if (TIMING.test(c.t) || /^(continue|yes|no)$/i.test(c.t)) { /* not kept */ } else a.T.push(c);
    }
    return out.filter(x => x.T.length || x.hrs).map(x => {
      const f = x.T[0]?.f, j = x.T.findIndex(c => c.f !== f), n = j > 0 ? j : 1, head = x.T.slice(0, n).map(c => c.t).join(' '), desc = x.T.slice(n).map(c => c.t).join(' '), p = head.split(/,\s+/);
      let role = '', org = ''; if (/^athletics/.test(x.raw) && p.length > 2) { role = p[1]; org = p.slice(2).join(', ') + ' (' + p[0] + ')'; } else if (p.length > 1) { role = p[0]; org = p.slice(1).join(', '); } else role = head;
      return { kind: x.kind, role, org, desc, grades: x.grades, hrs: x.hrs, wks: x.wks };
    }).slice(0, 10);
  }
  function honors(L) {
    const out = [], ORDER = ['School', 'State/Regional', 'National', 'International'], best = s => ORDER.slice().reverse().find(o => s.toLowerCase().split(/\s*,\s*/).includes(o.toLowerCase())) || 'School';
    for (const l of L) {
      let g = '', v = '', t = []; for (const c of l.cells) { if (GRADES.test(c.t) && !g) g = c.t; else if (LEVEL.test(c.t) && !v) v = c.t; else t.push(c.t); } let s = t.join(' ');
      if (!v) { const m = s.match(/^(.*?)\s+((?:School|State\/Regional|National|International)(?:, (?:School|State\/Regional|National|International))*)\s*((?:9|10|11|12|PG)(?:, (?:9|10|11|12|PG))*)?$/); if (m) { s = m[1]; v = m[2]; g = g || m[3] || ''; } }
      if (/^(honors?( title)?|title|level.*|grade.*)$/i.test(s) || (!s && !v)) continue;
      if (!v && !g && out.length) out[out.length - 1].title += ' ' + s; else if (s) out.push({ title: s, level: best(v || 'School'), grades: g });
    }
    return out.slice(0, 5);
  }
  const LABEL = /^(details|education progression( details)?|additional information( details)?|challenges and circumstances( details)?|progression details|no change in progression|did (not )?take a gap year.*|none of these|not applicable|n\/a|yes|no)$/i;
  function answer(L) { const K = L.map(l => ({ ...l, cells: l.cells.filter(c => !LABEL.test(c.t)) })).filter(l => l.cells.length).map(l => ({ ...l, t: l.cells.map(c => c.t).join(' ') })); let t = prose(K); const m = t.match(/^(do you|would you|please|if you|you may|share|use this)[\s\S]{0,420}?[?.](?=\s|$)/i); if (m) t = t.slice(m[0].length).trim(); return t.split(/\s+/).length < 4 ? '' : t; }
  /* a college's own questions: labels on the left, answers on the right */
  function supplements(L) {
    const xs = L.map(l => l.cells[0].x), left = Math.min(...xs), out = []; let q = '', A = [], fresh = true;
    const flush = () => { const t = prose(A); if (t.split(/\s+/).length >= 25 && q) out.push({ q: clean(q), text: t }); q = ''; A = []; };
    for (const l of L) { const onLeft = l.cells[0].x < left + 12, two = l.cells.length > 1; if (onLeft && (two || l.cells[0].r < left + 190)) { if (A.length && fresh) flush(); q += ' ' + l.cells[0].t; if (two) A.push({ ...l, cells: l.cells.slice(1), t: l.cells.slice(1).map(c => c.t).join(' ') }); fresh = !!A.length; const nx = L[L.indexOf(l) + 1]; if (two && nx && nx.cells.length > 1 && l.y - nx.y < 17) fresh = false; } else { A.push(l); fresh = true; } }
    flush(); return out;
  }

  function sort(pages) {
    const L = lines(pages), R = {}, rest = [], sup = []; let at = null, college = '', stop = false, name = '';
    for (const l of L) {
      const c0 = l.cells[0], k = low(c0.t).replace(/:$/, ''), q = c0.t.match(/^(.{3,70}?) questions$/i);
      if (q && !HEAD[k]) { college = clean(q[1]); at = 'sup'; sup.push({ name: college, L: [] }); continue; }
      const h = HEAD[k];
      if (h === 'end') stop = true; if (stop) continue;
      if (h && at !== 'sup' && !(at === 'essay' && l.cells.length === 1 && k.length < 6)) { at = h; R[at] ||= []; if (l.cells.length > 1) R[at].push({ ...l, cells: l.cells.slice(1), t: l.cells.slice(1).map(c => c.t).join(' ') }); continue; }
      if (at === 'sup') sup[sup.length - 1].L.push(l); else if (at) { R[at].push(l); if (at === 'profile' && !name && k === 'name' && l.cells[1]) { const n = l.cells[1].t.split(','); name = clean(n[1] || n[0]).split(' ')[0]; } } else rest.push(l);
    }
    const all = L.map(l => l.t).join(' '), found = ['honors', 'activities', 'essay', 'add', 'chal', 'prog'].filter(k => R[k]?.length);
    const o = { essay: '', prompt: null, activities: [], honors: [], context: { chal: '', add: '', prog: '' }, schools: [], name, other: '', chars: all.length, common: found.length > 1 };
    if (R.essay || R.writing) { const [p, t] = takePrompt(prose(R.essay?.length ? R.essay : R.writing || [])); o.prompt = p; o.essay = t; }
    if (R.activities) o.activities = activities(R.activities); if (R.honors) o.honors = honors(R.honors);
    for (const k of ['chal', 'add', 'prog']) if (R[k]) o.context[k] = answer(R[k]);
    o.schools = sup.map(s => ({ name: s.name, prompts: supplements(s.L).slice(0, 12) })).filter(s => s.name).slice(0, 20);
    if (!found.length) { let [p, t] = takePrompt(prose(L)); const m = t.match(/^([^\n]{1,60})\n\n/); if (m && !/[.!?…"”]$/.test(m[1])) t = t.slice(m[0].length); if (t.split(/\s+/).length <= 1200) { o.essay = t; o.prompt = p; } else o.other = t; }
    else if (rest.length > 3 && !R.profile) o.other = prose(rest);
    return o;
  }

  /* plain pasted text goes through the same sorting */
  const fromText = t => sort([{ height: 1e6, items: String(t).split(/\n/).map((s, i) => ({ str: s, x: 40, y: 9e5 - i * 14, w: s.length * 5.5, h: 11, font: 'a' })) }]);
  let lib = null;
  async function open(buf, onPage) {
    lib ||= await import('./pdf/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = new URL('pdf/pdf.worker.min.mjs', document.baseURI).href;
    const task = lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false, stopAtErrors: false }), doc = await task.promise, pages = [], n = Math.min(doc.numPages, 60);
    try {
      for (let i = 1; i <= n; i++) {
        const pg = await doc.getPage(i), v = pg.getViewport({ scale: 1 }), tc = await pg.getTextContent(), items = tc.items.filter(t => t.str !== undefined).map(t => ({ str: t.str, x: t.transform[4], y: t.transform[5], w: t.width, h: Math.hypot(t.transform[2], t.transform[3]) || t.height || 11, font: t.fontName }));
        pages.push({ height: v.height, items }); let canvas = null;
        if (i <= 8) try { const s = pg.getViewport({ scale: 260 / v.width }); canvas = document.createElement('canvas'); canvas.width = s.width; canvas.height = s.height; await pg.render({ canvas, viewport: s }).promise; } catch (e) { canvas = null; }
        await onPage?.(i, n, canvas); pg.cleanup();
      }
    } finally { task.destroy(); }
    return sort(pages);
  }
  return { open, sort, fromText, lines };
})();
if (typeof module !== 'undefined') module.exports = Importer;
