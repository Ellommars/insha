/* Insha app. Everything runs and stays in the browser. */
{
const E = Engine, W = E.words, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o)), uid = () => Math.random().toString(36).slice(2, 9);
const stamp = () => new Date().toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const li = a => a.length ? `<ul class="list">${a.map(x => `<li class="${x[0] ? '' : 'bad'}">${esc(x[1])}</li>`).join('')}</ul>` : '';
const ICON = { desk: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', essay: 'M5 3h10l4 4v14H5zM8 11h8M8 15h8', activities: 'M4 6h3M4 12h3M4 18h3M10 6h10M10 12h10M10 18h10', honors: 'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12M8.500 14 7 21l5-3 5 3-1.500-7', context: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 11v5M12 8v.01', schools: 'M3 10l9-5 9 5-9 5zM7 12v5c3 2 7 2 10 0v-5', check: 'M4 7c5-5 7 5 12 0M4 17c5-5 11 5 16-2M16 7l4 4', examples: 'M4 5h7v15H4zM13 5h7v15h-7z', settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', more: 'M5 12h.01M12 12h.01M19 12h.01' };
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`, TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M4 13l5 5L20 5"/></svg>';
const VIEWS = [['desk', 'Desk'], ['essay', 'Essay'], ['activities', 'Activities'], ['honors', 'Honors'], ['context', 'Context'], ['schools', 'Schools'], ['check', 'Whole check'], ['examples', 'Examples'], ['settings', 'Settings']];
const ORDER = [...VIEWS.map(v => v[0]), 'more', 'read'];

/* ---------- saved work ---------- */
const KEY = 'insha-v2';
const blank = () => ({ profile: { name: '', school: '', country: 'Kenya', curr: '', major: '', gap: false }, essay: { prompt: 0, text: '', ideas: {}, versions: [], notes: [], review: null }, activities: [], honors: [], context: { chal: '', add: '', prog: '' }, schools: [], suggestions: [] });
/* accept only the shape we expect, so an old or damaged backup cannot break the page */
const str = (v, n = 20000) => typeof v === 'string' ? v.slice(0, n) : typeof v === 'number' ? String(v) : '', arr = (v, n) => Array.isArray(v) ? v.slice(0, n) : [], obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
function tidy(x) {
  x = obj(x); const b = blank(), p = obj(x.profile), e = obj(x.essay), c = obj(x.context);
  for (const k of ['name', 'school', 'country', 'curr', 'major']) b.profile[k] = k in p ? str(p[k], 120) : b.profile[k]; b.profile.gap = p.gap === true;
  b.essay.prompt = Math.min(6, Math.max(0, +e.prompt || 0)); b.essay.text = str(e.text, 60000);
  for (const k in obj(e.ideas)) if (+k in IDEAS) b.essay.ideas[+k] = str(e.ideas[k], 3000);
  b.essay.versions = arr(e.versions, 15).map(v => ({ at: str(obj(v).at, 60), text: str(obj(v).text, 60000) })); b.essay.notes = arr(e.notes, 20).map(note).filter(Boolean);
  b.activities = arr(x.activities, 10).map(a => { a = obj(a); return { id: uid(), kind: KINDS.includes(a.kind) ? a.kind : 'Other', role: str(a.role, 300), org: str(a.org, 400), desc: str(a.desc, 1000), grades: str(a.grades, 40), hrs: str(a.hrs, 6), wks: str(a.wks, 6) }; });
  b.honors = arr(x.honors, 5).map(h => { h = obj(h); return { id: uid(), title: str(h.title, 500), level: LEVELS.includes(h.level) ? h.level : 'School', grades: str(h.grades, 40) }; });
  for (const k in b.context) b.context[k] = str(c[k]);
  b.schools = arr(x.schools, 25).map(s => { s = obj(s); const d = {}; TODO.forEach(t => d[t[0]] = obj(s.done)[t[0]] === true); return { id: uid(), name: str(s.name, 160), round: ROUNDS.includes(s.round) ? s.round : ROUNDS[0], date: /^\d{4}-\d\d-\d\d$/.test(s.date) ? s.date : '', done: d, prompts: arr(s.prompts, 15).map(q => { q = obj(q); return { id: uid(), q: str(q.q, 2000), limit: Math.max(1, Math.min(5000, +q.limit || 250)), text: str(q.text, 40000) }; }) }; });
  b.suggestions = arr(x.suggestions, 60).map(s => ({ at: str(obj(s).at, 60), where: str(obj(s).where, 60), text: str(obj(s).text, 2000) }));
  return b;
}
const note = n => { n = obj(n); const t = str(n.text, 60000); return t ? { from: str(n.from, 60) || 'A reader', at: str(n.at, 60), all: str(n.all, 3000), text: t, items: arr(n.items, 200).map(i => ({ i: +obj(i).i | 0, n: str(obj(i).n, 1500) })).filter(i => i.n) } : null; };

let S = blank(), demo = null, timer, canSave = true;
const D = () => demo || S;
const status = t => { const s = $('#status'); if (s.textContent !== t) s.textContent = t; };
function load() { try { const v = localStorage.getItem(KEY); if (v) S = tidy(JSON.parse(v)); } catch (e) { canSave = false; } }
function save() { clearTimeout(timer); timer = null; try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; if (!demo) status('Saved on this device'); } catch (e) { canSave = false; status('This browser is not letting the site save. Download a backup in Settings.'); } }
function touch() { if (demo) return; status('Saving…'); clearTimeout(timer); timer = setTimeout(save, 500); }
addEventListener('pagehide', () => timer && save()); addEventListener('visibilitychange', () => document.hidden && timer && save());
addEventListener('storage', e => { if (e.key === KEY && e.newValue && !timer && !demo) { try { S = tidy(JSON.parse(e.newValue)); if (view !== 'home') draw(); } catch (_) {} } });

/* ---------- small pieces ---------- */
const fid = p => 'f-' + p.replace(/\./g, '-'), get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o), put = (o, p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((a, x) => a[x], o)[l] = v; };
const cnt = (p, max, unit, v) => { const n = unit === 'w' ? W(v) : E.chars(v); return `<div class="count ${n > max ? 'over' : ''}" data-c="${p}" data-m="${max}" data-u="${unit}"><span><b>${n}</b> of ${max} ${unit === 'w' ? 'words' : 'characters'}</span><span>${n > max ? n - max + ' over' : max - n + ' left'}</span></div>`; };
const inp = (p, l, o = {}) => `<div><label for="${fid(p)}">${l}</label><input id="${fid(p)}" data-b="${p}" type="${o.type || 'text'}" ${o.type === 'number' ? 'min="0" inputmode="numeric"' : ''} placeholder="${esc(o.ph || '')}" value="${esc(get(D(), p))}">${o.max ? cnt(p, o.max, 'c', get(D(), p)) : ''}</div>`;
const sel = (p, l, opts, idx) => `<div><label for="${fid(p)}">${l}</label><select id="${fid(p)}" data-b="${p}" ${idx ? 'data-n' : ''}>${opts.map((x, i) => { const v = idx ? i : x; return `<option value="${esc(v)}" ${String(get(D(), p)) === String(v) ? 'selected' : ''}>${esc(x || 'Choose')}</option>`; }).join('')}</select></div>`;
const sheet = (p, l, max, sm) => `<label for="${fid(p)}">${esc(l)}</label><textarea class="sheet ${sm ? 'sm' : ''}" id="${fid(p)}" data-b="${p}" spellcheck="true">${esc(get(D(), p))}</textarea>${cnt(p, max, 'w', get(D(), p))}`;
const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 3 + 'px'; };
const days = d => { if (!d) return null; const [y, m, a] = d.split('-').map(Number), n = new Date(); return Math.round((Date.UTC(y, m - 1, a) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };
const nice = d => { const [y, m, a] = d.split('-').map(Number); return new Date(y, m - 1, a).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
const mv = (k, i, n) => `<button class="t" data-do="up" data-k="${k}" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Move up">↑</button><button class="t" data-do="down" data-k="${k}" data-i="${i}" ${i < n - 1 ? '' : 'disabled'} aria-label="Move down">↓</button><button class="t" data-do="del" data-k="${k}" data-i="${i}">Remove</button>`;
const parts = d => [['Essay', d.essay.text], ['Activities', d.activities.map(a => a.desc + ' ' + a.org).join('. ')], ['Honors', d.honors.map(h => h.title).join('. ')], ['Context', CTX.map(c => d.context[c[0]]).join('. ')], ['Supplements', d.schools.flatMap(s => s.prompts.map(p => p.text)).join('. ')]];
const honorNote = h => { const r = h.filter(x => x.title.trim()).map(x => LEVELS.indexOf(x.level)); return r.some((v, i) => i && v > r[i - 1]) ? [[0, 'A higher recognition sits below a lower one. Move your strongest to the top.']] : r.length ? [[1, 'Strongest recognition comes first.']] : []; };
const marked = (text, M, on) => { let o = '', p = 0; M.forEach((m, i) => { o += esc(text.slice(p, m.s)) + `<mark class="${m.good ? 'g' : ''} ${on === i ? 'on' : ''}" style="--i:${i}" data-do="mark" data-i="${i}" tabindex="0" role="button">${esc(text.slice(m.s, m.e))}</mark>${on === i ? `<span class="in ${m.good ? 'g' : ''}">${esc(m.note)}</span>` : ''}`; p = m.e; }); return o + esc(text.slice(p)); };
const pips = (n, of) => `<span class="pips" aria-label="${n} of ${of}">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}" style="--i:${i}"></i>`).join('')}</span>`;

/* ---------- views ---------- */
let view = 'home', ui = { mode: 'write', tab: 'signs', mark: -1, note: 0, cmp: -1, ex: {} }, reading = null, incoming = null;
const V = {
  desk(d) {
    const n = W(d.essay.text), sup = d.schools.flatMap(s => s.prompts), used = CTX.filter(c => d.context[c[0]].trim()).length, up = d.schools.filter(s => s.date).sort((a, b) => a.date < b.date ? -1 : 1);
    const rows = [['essay', 'Essay', n ? n + ' words' : 'Not started', n > 650 ? 'Over the limit' : n >= 250 ? 'Inside 250 to 650' : 'Aim for 250 to 650 words', n >= 250 && n <= 650], ['activities', 'Activities', d.activities.length + ' of 10', 'Family duties and paid work count', d.activities.length > 0 && d.activities.every(a => a.desc.trim())], ['honors', 'Honors', d.honors.length + ' of 5', 'Strongest recognition first', d.honors.length > 0], ['context', 'Context', used + ' of 3', 'Optional. Explain what a stranger would not know', used > 0], ['schools', 'Schools', String(d.schools.length), sup.length ? `${sup.filter(p => W(p.text)).length} of ${sup.length} answers started` : 'Add each deadline and prompt', sup.length > 0 && sup.every(p => W(p.text))], ['check', 'Whole check', '', 'Reads everything together, last', false]];
    return `<h1>${d.profile.name ? esc(d.profile.name) + '’s desk' : 'Your desk'}</h1><div class="two"><div>${!n && !d.activities.length ? '<p class="lede" style="margin:0 0 18px">Start with activities. Listing what you did reminds you what to write about.</p>' : ''}${rows.map((r, i) => `<a class="deskrow ${r[4] ? 'ok' : ''}" style="--i:${i}" href="#${r[0]}">${TICK}<b>${r[1]}</b><em>${r[2]}</em><span>${r[3]}</span></a>`).join('')}
    <div class="gap"><h3>Deadlines</h3>${up.length ? `<div class="dl">${up.map(s => { const l = days(s.date), dn = TODO.filter(t => s.done[t[0]]).length; return `<div class="${l <= 14 ? 'soon' : ''}"><strong>${l < 0 ? '–' : l}</strong><p><b>${esc(s.name || 'Unnamed school')}</b><br><span class="s">${l < 0 ? 'Passed on' : l === 0 ? 'Today,' : l === 1 ? 'day left,' : 'days left,'} ${nice(s.date)}. ${dn} of ${TODO.length} steps done.</span></p></div>`; }).join('')}</div><button class="q gap" data-do="ics">Add deadlines to my calendar</button>` : '<p class="s" style="margin-top:8px">Add a school and its deadline shows here.</p>'}</div></div>
    <div><div class="mybook"><span class="ctitle" style="font-size:44px">Exercise book</span><div class="lab">${[['name', 'Name'], ['school', 'School'], ['major', 'Subject'], ['country', 'Country']].map(f => `<label for="${fid('profile.' + f[0])}">${f[1]}<input id="${fid('profile.' + f[0])}" data-b="profile.${f[0]}" value="${esc(d.profile[f[0]])}" placeholder="${{ name: 'Your name', school: 'Your school', major: 'What you want to study', country: '' }[f[0]]}"></label>`).join('')}<label for="f-profile-curr">System<select id="f-profile-curr" data-b="profile.curr">${CURRICULA.map(c => `<option value="${c}" ${c === d.profile.curr ? 'selected' : ''}>${c || 'Choose'}</option>`).join('')}</select></label></div><label class="check"><input type="checkbox" id="f-gap" data-b="profile.gap" style="accent-color:#d3162f" ${d.profile.gap ? 'checked' : ''}>I took or am taking a gap year</label></div></div></div>`;
  },
  essay(d) {
    const e = d.essay, n = W(e.text), M = ui.mode === 'marked' ? E.marks(e.text) : [];
    const T = { signs: 'Marks', notes: 'Readers' + (e.notes.length ? ' ' + e.notes.length : ''), versions: 'Versions', ideas: 'Ideas' };
    return `<div class="row" style="justify-content:space-between"><h2>Personal essay</h2><div class="seg noprint" role="group" aria-label="View"><button data-do="mode" data-m="write" aria-pressed="${ui.mode === 'write'}">Write</button><button data-do="mode" data-m="marked" aria-pressed="${ui.mode === 'marked'}">Marked</button></div></div>
    <div class="two"><div>${ui.mode === 'marked' ? (n ? `<div class="marked">${marked(e.text, M, ui.mark)}</div><p class="s">${M.length ? 'Tap an underlined part to read its note. Red needs a look, blue is working.' : 'Nothing stands out. Ask a person to read it next.'}</p>` : '<p class="lede">Write something first, then come back to see it marked.</p>') : `<div class="aside" style="margin-bottom:16px">${sel('essay.prompt', 'Prompt, in short', PROMPTS.map((p, i) => i + 1 + '. ' + p), 1)}</div>${sheet('essay.text', 'Your draft', 650)}`}
    <div class="row noprint" style="margin-top:14px"><button data-do="ask">Send to a reader</button><button class="q" data-do="copy" data-p="essay.text">Copy</button><button class="q" data-do="speak" id="speakb">Read aloud</button><button class="q" data-do="focus" id="focusb">${document.body.classList.contains('focus') ? 'Leave focus' : 'Focus'}</button><button class="q aside" data-do="print">Print</button></div></div>
    <div class="aside"><div class="seg" role="group" aria-label="Side panel" style="display:flex">${Object.entries(T).map(t => `<button style="flex:1;padding-inline:4px" data-do="tab" data-t="${t[0]}" aria-pressed="${ui.tab === t[0]}">${t[1]}</button>`).join('')}</div><div id="pane" class="gap">${P[ui.tab](d)}</div></div></div>`;
  },
  activities(d) {
    const a = d.activities, h = a.reduce((s, x) => s + (+x.hrs || 0) * (+x.wks || 0), 0);
    return `<h2>Activities</h2><p class="lede">Up to ten, most important first. Spaces count.</p><div class="two"><div>${a.map((x, i) => `<div class="item ${x.id === ui.fresh ? 'enter' : ''}"><div class="row"><h3 style="margin-right:auto">${i + 1}. <span data-t="activities.${i}.role">${esc(x.role || 'New activity')}</span></h3>${mv('activities', i, a.length)}</div>${sel(`activities.${i}.kind`, 'Type', KINDS)}<div class="cols">${inp(`activities.${i}.role`, 'Position (optional)', { max: 50 })}${inp(`activities.${i}.org`, 'Organization', { max: 100 })}</div><div><label for="${fid(`activities.${i}.desc`)}">What you did</label><textarea id="${fid(`activities.${i}.desc`)}" data-b="activities.${i}.desc">${esc(x.desc)}</textarea>${cnt(`activities.${i}.desc`, 150, 'c', x.desc)}<div data-live="act.${i}">${li(E.activity(x))}</div></div><div class="cols n">${inp(`activities.${i}.grades`, 'Grades', { ph: '9, 10, 11, 12, PG' })}${inp(`activities.${i}.hrs`, 'Hours a week', { type: 'number' })}${inp(`activities.${i}.wks`, 'Weeks a year', { type: 'number' })}</div></div>`).join('')}${a.length < 10 ? `<button data-do="add" data-k="activities">Add an activity</button>` : '<p class="s">All ten places are used.</p>'}</div>
    <div><div class="panel"><h3>Verbs that carry weight</h3>${VERBBANK.map(v => `<p style="margin-top:10px"><b>${v[0]}.</b> ${v[1]}</p>`).join('')}</div>${h ? `<div class="panel"><h3>${h.toLocaleString()} hours a year</h3><p style="margin-top:8px">That is what your list adds up to, about ${Math.round(h / 52)} hours every week. Is it believable next to school?</p></div>` : ''}<div class="panel"><h3>Easy to forget</h3><p style="margin-top:8px">Cooking and childcare, farm work, a family shop, translating for relatives, church or mosque roles, teaching yourself something, and paid jobs.</p></div></div></div>`;
  },
  honors(d) {
    const h = d.honors;
    return `<h2>Honors</h2><p class="lede">Up to five academic honors, 100 characters each.</p><div class="two"><div>${h.map((x, i) => `<div class="item ${x.id === ui.fresh ? 'enter' : ''}"><div class="row"><h3 style="margin-right:auto">Honor ${i + 1}</h3>${mv('honors', i, h.length)}</div>${inp(`honors.${i}.title`, 'Title', { max: 100 })}<div class="cols">${sel(`honors.${i}.level`, 'Level of recognition', LEVELS)}${inp(`honors.${i}.grades`, 'Grades', { ph: '11, 12' })}</div></div>`).join('')}${h.length < 5 ? '<button data-do="add" data-k="honors">Add an honor</button>' : '<p class="s">All five places are used.</p>'}<div data-live="honors">${li(honorNote(h))}</div></div><div class="panel"><h3>Say how hard it was</h3><p style="margin-top:8px">“Ranked 3rd of 412” means something anywhere in the world. “Best student” does not. Add how many entered, or what share won.</p></div></div>`;
  },
  context(d) {
    return `<h2>Context</h2><p class="lede">All three are optional. Use one only when it tells the reader something new.</p>${CTX.map(c => `<div class="two" style="border-top:2.5px solid var(--ink);padding-top:20px"><div>${sheet('context.' + c[0], c[1], c[2], 1)}<button class="q" style="margin-top:12px" data-do="copy" data-p="context.${c[0]}">Copy</button></div><div><p>${c[3]}</p>${c[0] === 'prog' && d.profile.gap && !d.context.prog.trim() ? '<p class="pen" style="margin-top:12px">You said you took a gap year, so this one needs an answer.</p>' : ''}<div data-live="ctx.${c[0]}">${li(E.short(d.context[c[0]], c[2]))}</div></div></div>`).join('')}<div class="gap"><h3>What to explain about your school system</h3>${SCHOOLING.map(s => `<details ${s[0] === d.profile.curr ? 'open' : ''}><summary>${s[0]}</summary><p>${s[1]}</p></details>`).join('')}</div>`;
  },
  schools(d) {
    return `<h2>Schools</h2><p class="lede">Copy each deadline and prompt from the school’s own page, since they change every year.</p><div class="gap">${d.schools.map((s, i) => `<div class="item ${s.id === ui.fresh ? 'enter' : ''}"><div class="row"><h3 style="margin-right:auto" data-t="schools.${i}.name">${esc(s.name || 'New school')}</h3><button class="t" data-do="del" data-k="schools" data-i="${i}">Remove</button></div><div class="cols n">${inp(`schools.${i}.name`, 'School')}${sel(`schools.${i}.round`, 'Round', ROUNDS)}${inp(`schools.${i}.date`, 'Deadline', { type: 'date' })}</div><div class="cols n" style="gap:2px 14px;grid-template-columns:repeat(auto-fill,minmax(210px,1fr))">${TODO.map(t => `<label class="check"><input type="checkbox" id="f-${s.id}-${t[0]}" data-b="schools.${i}.done.${t[0]}" ${s.done[t[0]] ? 'checked' : ''}>${t[1]}</label>`).join('')}</div>
    ${s.prompts.map((p, j) => { const b = `schools.${i}.prompts.${j}`, m = +p.limit || 250; return `<div class="two" style="margin-top:4px;border-top:1.5px solid var(--rule);padding-top:18px"><div><div class="stack">${inp(b + '.q', 'Prompt')}<div style="max-width:150px">${inp(b + '.limit', 'Word limit', { type: 'number' })}</div></div><div style="margin-top:14px">${sheet(b + '.text', 'Your answer', m, 1)}</div><div class="row" style="margin-top:12px"><button class="q" data-do="copy" data-p="${b}.text">Copy</button><button class="t" data-do="delp" data-i="${i}" data-j="${j}">Remove prompt</button></div></div><div data-live="sup.${i}.${j}">${supp(p, m)}</div></div>`; }).join('')}<div><button class="q" data-do="addp" data-i="${i}">Add a prompt</button></div></div>`).join('')}<button data-do="add" data-k="schools">Add a school</button></div>`;
  },
  check(d) {
    const P = parts(d), T = E.thread(P), src = [['Essay', d.essay.text], ...d.activities.map((a, i) => ['Activity ' + (i + 1), a.desc]), ...CTX.map(c => [c[1], d.context[c[0]]]), ...d.schools.flatMap(s => s.prompts.map(p => [(s.name || 'A school') + ' answer', p.text]))].filter(x => W(x[1]) > 5), rep = [];
    for (let i = 0; i < src.length; i++) for (let j = i + 1; j < src.length; j++) { const h = E.shared(src[i][1], src[j][1], 6); if (h) rep.push([0, `${src[i][0]} and ${src[j][0]} both say “${h}…”`]); }
    const n = W(d.essay.text), over = [], ok = (c, y, x) => over.push([c ? 1 : 0, c ? y : x]);
    ok(n >= 250 && n <= 650, 'Essay is inside the limit.', n ? `Essay is ${n} words. It must be 250 to 650.` : 'There is no essay yet.');
    ok(d.activities.length && d.activities.every(a => a.desc.trim() && E.chars(a.desc) <= 150 && E.chars(a.role) <= 50 && E.chars(a.org) <= 100), 'Every activity fits its boxes.', d.activities.length ? 'An activity is empty or over a limit.' : 'There are no activities yet.');
    ok(d.honors.every(h => E.chars(h.title) <= 100) && !honorNote(d.honors).some(x => !x[0]), 'Honors fit and are in order.', 'An honor is too long or out of order.');
    ok(CTX.every(c => W(d.context[c[0]]) <= c[2]), 'Context answers are inside their limits.', 'A context answer is over its limit.');
    if (d.profile.gap) ok(d.context.prog.trim(), 'Your gap year is explained.', 'You took a gap year but have not explained it.');
    const sp = d.schools.flatMap(s => s.prompts); if (sp.length) ok(sp.every(p => W(p.text) && W(p.text) <= p.limit), 'All supplements are written and fit.', `${sp.filter(p => !W(p.text) || W(p.text) > p.limit).length} of ${sp.length} supplements are empty or too long.`);
    return `<h2>Whole check</h2><p class="lede">Everything together, the way a reader meets it.</p><div class="two"><div><h3>Your thread</h3><p class="s" style="margin-top:6px">Words that appear in more than one part. A strong application has two or three that sound like you.</p>${T.length ? `<div class="webline">${T.map(t => `<div class="web"><b>${esc(t[0])}</b><span>${t[1].map(x => `<span>${x}</span>`).join('')}</span></div>`).join('')}</div>` : '<p class="gap">No shared words yet. Fill in more than one part first.</p>'}</div><div><div class="panel"><h3>Ready to paste?</h3>${li(over)}</div><div class="panel"><h3>Told twice</h3>${rep.length ? li(rep.slice(0, 8)) : '<p style="margin-top:8px">No repeated wording found.</p>'}</div><div class="panel"><h3>Take it with you</h3><div class="row" style="margin-top:12px"><button data-do="copyall">Copy everything</button><button class="q" data-do="aiask">Copy an AI review request</button></div><p class="s" style="margin-top:12px">The AI review is not built into this preview. This copies your whole application with instructions, to paste into an AI assistant you already use. That company will then see your work.</p></div></div></div>`;
  },
  examples() {
    return `<h2>Examples</h2><p class="lede">Every line here is invented. Learn the move, then use your own facts.</p><div class="gap">${EXAMPLES.map((x, i) => { const b = ui.ex[i]; return `<div class="ex"><div class="row"><h3>${x.t}</h3><div class="seg" role="group" aria-label="${x.t}"><button data-do="ex" data-i="${i}" data-v="" aria-pressed="${!b}">Before</button><button data-do="ex" data-i="${i}" data-v="1" aria-pressed="${!!b}">After</button></div></div><blockquote class="${ui.exn === i ? 'swap' : ''}">${b ? `<span class="qt">${x.b}</span>` : x.a}</blockquote>${b ? `<p class="s">${x.n}</p>` : ''}</div>`; }).join('')}</div><h3 class="gap">Words you will meet</h3><dl class="gl">${GLOSSARY.map(g => `<div><dt>${g[0]}</dt><dd>${g[1]}</dd></div>`).join('')}</dl>`;
  },
  settings() {
    const t = document.documentElement.dataset.theme || 'auto';
    return `<h2>Settings</h2><div class="two"><div class="stack" style="gap:30px"><div><h3>Look</h3><div class="seg" style="margin-top:10px" role="group" aria-label="Look">${[['auto', 'Match my phone'], ['light', 'Light'], ['dark', 'Dark']].map(x => `<button data-do="theme" data-t="${x[0]}" aria-pressed="${t === x[0]}">${x[1]}</button>`).join('')}</div></div>
    <div><h3>Backup</h3><p style="margin:8px 0 12px">Your work lives only in this browser. Clearing browser data erases it, so download a copy now and then. You can also open that copy on another device.</p><div class="row"><button data-do="backup">Download a backup</button><button class="q" data-do="pick">Open a backup</button><input type="file" id="file" accept="application/json,.json" hidden></div></div>
    <div><h3>Install</h3><p style="margin:8px 0 12px">Add Insha to your home screen. It then opens like an app and works without internet.</p><button data-do="install" ${prompter ? '' : 'hidden'}>Install Insha</button><p class="s" ${prompter ? 'hidden' : ''}>On iPhone, open the Share menu in Safari and choose Add to Home Screen. On Android, open the browser menu and choose Install or Add to Home screen.</p></div>
    <div><h3>Delete</h3><p style="margin:8px 0 12px">Removes your essay, lists and notes from this device.</p><button class="q" data-do="wipe">Delete everything</button></div></div>
    <div class="panel"><h3>Suggestions collected here</h3>${S.suggestions.length ? `<ol style="padding-left:20px;margin:12px 0">${S.suggestions.map(s => `<li style="margin-bottom:8px"><b>${esc(s.where)}.</b> ${esc(s.text)}</li>`).join('')}</ol><div class="row"><a class="btn" id="wa" target="_blank" rel="noopener" href="${esc(waLink(sugText()))}">Send on WhatsApp</a><button class="q" data-do="copysug">Copy</button><button class="t" data-do="clearsug">Clear</button></div>` : '<p style="margin-top:8px">Press “Suggest a change” on any page. Your notes gather here, then you send them all at once.</p>'}</div></div>`;
  },
  more() { return `<h2>More</h2><div class="more">${[['honors', 'Honors', 'Up to five, strongest first'], ['context', 'Context', 'Explain your school, a hard season or a gap year'], ['check', 'Whole check', 'Limits, repeats and your thread'], ['examples', 'Examples', 'Before and after, plus words you will meet'], ['settings', 'Settings', 'Backup, install, look and suggestions'], ['home', 'About Insha', 'How it marks, passes and questions']].map(x => `<a href="#${x[0]}">${x[1]}<span>${x[2]}</span></a>`).join('')}</div>`; },
  read() {
    const r = reading; if (!r) return '<h2>This reading link did not open</h2><p class="lede">It may have been cut short when it was sent. Ask for it again, and copy the whole link.</p>';
    const Q = E.sentences(r.text); let o = '', p = 0; Q.forEach((q, i) => { const n = r.items[i]; o += esc(r.text.slice(p, q.s)) + `<button class="sent ${n ? 'has' : ''}" data-do="sent" data-i="${i}">${esc(q.t)}</button>${n ? `<span class="in">${esc(n)}</span>` : ''}`; p = q.e; });
    const k = Object.keys(r.items).length;
    return `<h2>${esc(r.from)} asked you to read this</h2><p class="lede">Tap any sentence to leave a note. Point out what works as well as what does not, and please do not rewrite it for them.</p><div class="two"><div><div class="marked">${o}</div><p class="s">${W(r.text)} words. Prompt: ${esc(PROMPTS[r.prompt] || PROMPTS[6])}.</p></div><div class="panel stack"><h3>${k ? k + (k === 1 ? ' note' : ' notes') + ' so far' : 'No notes yet'}</h3><div><label for="r-all">One thing to say overall</label><textarea id="r-all" rows="4">${esc(r.all)}</textarea></div><div><label for="r-by">Your name</label><input id="r-by" value="${esc(r.by)}"></div><button data-do="sendback">Send notes back</button><p class="s">Your notes travel inside a link. Nothing is stored online.</p></div></div>`;
  }
};
const supp = (p, m) => li(E.short(p.text, m)) + (/room ?mate/i.test(p.q) ? '<p class="s" style="margin-top:12px">Roommate prompts reward warmth, humour and small true habits.</p>' : /^why|why (this|us|do you want)/i.test(p.q) ? '<p class="s" style="margin-top:12px">Name a course, lab, club or place there. If another school’s name would fit, it is too general.</p>' : '');
const P = {
  signs(d) {
    if (W(d.essay.text) < 40) return '<p>Marks appear after about 40 words.</p>';
    const g = E.signs(d.essay.text, d.activities), r = demo && d.essay.review;
    return `${r ? `<div class="panel" style="margin-bottom:22px"><div class="row" style="flex-wrap:nowrap;gap:16px"><span class="big">${DIM.reduce((s, x) => s + r.scores[x[0]][0] * x[2] / 100, 0).toFixed(1)}</span><p>out of 5<br><span class="s">Written by hand, to show what a full review will look like</span></p></div>${r.fixes.map((f, i) => `<div class="fix"><b>${i + 1}. ${f[0]}</b><p>${f[1]}</p><p class="pen">${f[2]}</p></div>`).join('')}</div>` : ''}<h3>Signs a reader looks for</h3><p class="s" style="margin:6px 0 10px">Simple pattern checks. They cannot tell whether a story is good, so ask a person too.</p>${DIM.map(x => { const k = g[x[0]], n = k.filter(y => y[0]).length; return `<div class="sg"><h3>${x[1]}${pips(n, 3)}</h3>${li(k.map(y => [y[0] ? 1 : 0, y[1]]))}</div>`; }).join('')}`;
  },
  notes(d) {
    const N = d.essay.notes; if (!N.length) return `<h3>Ask someone you trust</h3><p style="margin:8px 0 14px">Send a link to a teacher, mentor or friend. They tap your sentences, leave notes, and send a link back. No account needed.</p><button data-do="ask">Send to a reader</button>`;
    const n = N[Math.min(ui.note, N.length - 1)], Q = E.sentences(n.text);
    return `${N.length > 1 ? `<div class="row" style="margin-bottom:14px">${N.map((x, i) => `<button class="${i === ui.note ? '' : 'q'}" data-do="pickn" data-i="${i}">${esc(x.from)}</button>`).join('')}</div>` : ''}<h3>${esc(n.from)}</h3><p class="s">${esc(n.at)}${n.text !== d.essay.text ? '. You have changed the essay since.' : ''}</p>${n.all ? `<p style="margin-top:10px">${esc(n.all)}</p>` : ''}<div class="stack" style="margin-top:16px">${n.items.map(x => `<div><span class="qt">${esc(Q[x.i]?.t || '')}</span><p class="pen" style="margin-top:4px">${esc(x.n)}</p></div>`).join('')}</div><button class="t gap" data-do="deln" data-i="${Math.min(ui.note, N.length - 1)}">Remove these notes</button>`;
  },
  versions(d) {
    const v = d.essay.versions, c = v[ui.cmp];
    return `<button data-do="version">Save this version</button><p class="s" style="margin:10px 0">Keeps up to 15. Save one before every big change.</p>${v.map((x, i) => `<div class="sg row"><span style="margin-right:auto"><b>${esc(x.at)}</b><br><span class="s">${W(x.text)} words</span></span><button class="t" data-do="cmp" data-i="${i}">${ui.cmp === i ? 'Hide' : 'Compare'}</button><button class="t" data-do="restore" data-i="${i}">Restore</button></div>${c && ui.cmp === i ? `<div class="panel" style="white-space:pre-wrap;font-family:var(--serif)">${E.diff(c.text, d.essay.text).map(z => z[0] ? `<${z[0] > 0 ? 'ins' : 'del'}>${esc(z[1])}</${z[0] > 0 ? 'ins' : 'del'}>` : esc(z[1])).join('')}</div>` : ''}`).join('')}`;
  },
  ideas(d) { return `<h3>Before you write</h3><p class="s" style="margin:6px 0 14px">Answer two or three in rough notes. Your story is usually hiding in one.</p><div class="stack">${IDEAS.map((q, i) => `<div><label for="f-essay-ideas-${i}">${q}</label><textarea id="f-essay-ideas-${i}" data-b="essay.ideas.${i}" rows="2">${esc(d.essay.ideas[i] || '')}</textarea></div>`).join('')}</div>`; }
};

/* ---------- drawing and page turns ---------- */
const TABS = [['desk', 'Desk'], ['essay', 'Essay'], ['activities', 'Activities'], ['schools', 'Schools'], ['more', 'More']];
function draw() {
  const y = scrollY, a = document.activeElement, f = a?.id && $('#view').contains(a) ? a.id : null, p = f && a.selectionStart, app = view !== 'home', d = D();
  $('#home').hidden = app; $('#app').hidden = !app; $('#tabs').hidden = !app || view === 'read'; document.body.classList.toggle('inapp', app && view !== 'read'); $('#suggest').hidden = view === 'read';
  $('#deskbtn').hidden = app; $('#topnav').hidden = app; $('#side').hidden = view === 'read';
  if (!app) return;
  const c = { activities: d.activities.length || '', honors: d.honors.length || '', schools: d.schools.length || '' };
  $('#side').innerHTML = view === 'read' ? '' : VIEWS.map(v => `<a href="#${v[0]}" ${v[0] === view ? 'aria-current="page"' : ''}>${svg(v[0])}${v[1]}<b>${c[v[0]] || ''}</b></a>`).join('');
  const tab = TABS.some(t => t[0] === view) ? view : 'more';
  $('#tabs').innerHTML = TABS.map(v => `<a href="#${v[0]}" ${v[0] === tab ? 'aria-current="page"' : ''}>${svg(v[0])}${v[1]}</a>`).join('');
  $('#bar').hidden = view === 'read';
  $('#barx').innerHTML = demo ? '<button data-do="mine">Start my own</button>' : '<button class="q" data-do="sample">See a sample</button>';
  status(demo ? 'Invented sample. Not saved.' : canSave ? (timer ? 'Saving…' : 'Saved on this device') : 'This browser is not letting the site save. Download a backup in Settings.');
  $('#view').innerHTML = V[view](d); $$('.sheet').forEach(grow); if (y !== scrollY) scrollTo({ top: y, behavior: 'instant' });
  const e = f && document.getElementById(f); if (e) { e.focus({ preventScroll: true }); try { e.setSelectionRange(p, p); } catch (_) {} }
  ui.fresh = null; ui.exn = null;
}
let turning = null;
function go(next, id) {
  const from = view, back = ORDER.indexOf(next) < ORDER.indexOf(from), R = document.documentElement; hush(); document.body.classList.remove('focus'); ui.mark = -1;
  const run = () => { view = next; draw(); if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' }); };
  if (from === next) { if (id) document.getElementById(id)?.scrollIntoView(); else draw(); return; }
  if (!document.startViewTransition || calm.matches || from === 'home' || next === 'home' || document.hidden) { run(); return; }
  R.style.setProperty('--oy', -scrollY + 'px'); R.classList.toggle('back', back);
  try { turning?.skipTransition(); const t = turning = document.startViewTransition(run); t.finished.catch(() => {}).finally(() => { if (turning === t) { turning = null; R.classList.remove('back'); } }); t.ready.catch(() => {}); } catch (e) { run(); }
}
async function route() {
  const h = location.hash.slice(1);
  if (h.startsWith('read=')) { const r = obj(await unpack(h.slice(5))), t = str(r.t, 60000); reading = t ? { from: str(r.f, 60) || 'A student', prompt: +r.p | 0, text: t, items: {}, all: '', by: '' } : null; go('read'); return; }
  if (h.startsWith('notes=')) { const n = note(await unpack(h.slice(6))); history.replaceState(null, '', '#essay'); if (n) { n.at = n.at || stamp(); demo = null; const i = S.essay.notes.findIndex(x => x.from === n.from && JSON.stringify(x.items) === JSON.stringify(n.items) && x.all === n.all); if (i < 0) { S.essay.notes.unshift(n); S.essay.notes = S.essay.notes.slice(0, 20); ui.note = 0; touch(); } else ui.note = i; ui.tab = 'notes'; } go('essay'); toast(n ? `Notes from ${n.from} are on your essay` : 'That link was cut short. Ask for it again.'); return; }
  if (V[h] && h !== 'read') go(h); else go('home', ['how', 'passes', 'questions'].includes(h) ? h : null);
}
addEventListener('hashchange', route);
document.fonts?.ready.then(() => $$('.sheet').forEach(grow)); let rw = innerWidth; addEventListener('resize', () => { if (rw !== innerWidth) { rw = innerWidth; $$('.sheet').forEach(grow); } });

/* ---------- typing ---------- */
let lateSigns;
$('#view').addEventListener('input', e => {
  const t = e.target; if (t.id === 'r-all') { reading.all = t.value; return; } if (t.id === 'r-by') { reading.by = t.value; return; }
  const p = t.dataset.b; if (!p) return; const d = D(); put(d, p, t.type === 'checkbox' ? t.checked : 'n' in t.dataset ? +t.value : t.value);
  if (t.classList.contains('sheet')) grow(t);
  $$('[data-c]').forEach(c => { if (c.dataset.c === p) c.outerHTML = cnt(p, +c.dataset.m, c.dataset.u, t.value); });
  $$('[data-t]').forEach(c => { if (c.dataset.t === p) c.textContent = t.value || 'Untitled'; });
  $$('[data-live]').forEach(l => { const k = l.dataset.live.split('.'); l.innerHTML = k[0] === 'act' ? li(E.activity(d.activities[k[1]])) : k[0] === 'honors' ? li(honorNote(d.honors)) : k[0] === 'ctx' ? li(E.short(d.context[k[1]], CTX.find(c => c[0] === k[1])[2])) : supp(d.schools[k[1]].prompts[k[2]], +d.schools[k[1]].prompts[k[2]].limit || 250); });
  if (p === 'essay.text' && ui.tab === 'signs') { if (demo) d.essay.review = null; clearTimeout(lateSigns); lateSigns = setTimeout(() => { if (view === 'essay' && ui.tab === 'signs' && $('#pane')) $('#pane').innerHTML = P.signs(D()); }, 450); }
  touch();
});
$('#view').addEventListener('change', e => { if (e.target.id === 'file') return openBackup(e.target.files[0]); if (/\.limit$/.test(e.target.dataset.b || '')) draw(); });
$('#view').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('mark')) { e.preventDefault(); e.target.click(); } });

/* ---------- links that carry an essay inside them ---------- */
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
async function pack(o) { const u = new TextEncoder().encode(JSON.stringify(o)); try { const z = new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'))); return 'z' + b64(new Uint8Array(await z.arrayBuffer())); } catch (e) { return 'p' + b64(u); } }
async function unpack(s) {
  try { const u = Uint8Array.from(atob(s.slice(1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); if (s[0] === 'p') return JSON.parse(new TextDecoder().decode(u));
    const r = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), out = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > 4e5) throw 0; out.push(value); }
    return JSON.parse(await new Blob(out).text()); } catch (e) { return null; }
}
const base = () => location.href.split('#')[0], waLink = t => 'https://wa.me/?text=' + encodeURIComponent(t);
function sharebox(title, text, msg, link) {
  dialog(`<h2 id="dlgt">${title}</h2><div class="stack"><p>${text}</p><div class="row"><a class="btn" target="_blank" rel="noopener" href="${esc(waLink(msg + ' ' + link))}">Send on WhatsApp</a><button class="q" id="cpl">Copy link</button>${navigator.share ? '<button class="q" id="shl">Other apps</button>' : ''}</div><label for="lnk" class="s" style="margin:0">The link</label><input id="lnk" readonly value="${esc(link)}"><button class="t" data-do="close">Close</button></div>`);
  $('#cpl').onclick = () => copy(link); if ($('#shl')) $('#shl').onclick = () => navigator.share({ text: msg, url: link }).catch(() => {});
}

/* ---------- actions ---------- */
let tt, undo = null; const toast = (m, b, f) => { const t = $('#toast'); t.hidden = true; t.firstElementChild.textContent = m; t.lastElementChild.textContent = b || ''; t.lastElementChild.hidden = !b; undo = f; t.offsetWidth; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, b ? 8000 : 3200); };
$('#toast button').onclick = () => { $('#toast').hidden = true; undo && undo(); };
const dlg = $('#dlg'), dialog = h => { dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); }; dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Copied'); } catch (e) { dialog(`<h2 id="dlgt">Copy this</h2><div class="stack"><textarea rows="10" readonly id="cptxt">${esc(t)}</textarea><button data-do="close">Close</button></div>`); $('#cptxt').select(); } };
const download = (name, type, text) => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([text], { type })); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
const everything = d => [`PERSONAL ESSAY\n${d.essay.text}`, 'ACTIVITIES\n' + d.activities.map((a, i) => `${i + 1}. [${a.kind}] ${a.role}, ${a.org}\n${a.desc}\nGrades ${a.grades}; ${a.hrs} hr/wk, ${a.wks} wk/yr`).join('\n\n'), 'HONORS\n' + d.honors.map((h, i) => `${i + 1}. ${h.title} (${h.level}, grades ${h.grades})`).join('\n'), ...CTX.map(c => c[1].toUpperCase() + '\n' + (d.context[c[0]] || '(empty)')), ...d.schools.flatMap(s => s.prompts.map(p => `SUPPLEMENT, ${s.name}\nPrompt: ${p.q} (${p.limit} words)\n${p.text}`))].join('\n\n---\n\n');
const aiText = d => `Act as an experienced holistic college admissions reader who knows East African schools (8-4-4, CBC, KCSE, IGCSE, A-Level).\n\nReview the application below. Rules:\n1. Do not write or rewrite any sentence for me. Point, question and explain only.\n2. Quote short phrases from my draft when you praise or criticise.\n3. Score the essay 0 to 5 on: ${DIM.map(x => `${x[1]} (${x[2]}%)`).join(', ')}. Then give the weighted total.\n4. List my 3 strongest points and the 3 changes that would help most, in order.\n5. Check whether a reader outside my country would understand my school system and circumstances.\n6. Say what thread connects the parts, and point out anything I told twice.\n7. Do not predict admission.\n\nAbout me: ${d.profile.country || 'country not given'}, ${d.profile.curr || 'curriculum not given'}, wants to study ${d.profile.major || 'undecided'}${d.profile.gap ? ', took a gap year' : ''}.\n\n${everything(d)}`;
const sugText = () => 'Suggestions for Insha:\n' + S.suggestions.map((s, i) => `${i + 1}. ${s.where}: ${s.text}`).join('\n');
function hush() { try { speechSynthesis.cancel(); } catch (e) {} const b = $('#speakb'); if (b) b.textContent = 'Read aloud'; }
function openBackup(f) { if (!f) return; f.text().then(t => { const j = JSON.parse(t); if (!j || !j.essay || !j.profile) throw 0; const old = S; S = tidy(j); demo = null; save(); draw(); toast('Backup opened', 'Undo', () => { S = old; save(); draw(); }); }).catch(() => toast('That file is not an Insha backup.')); }
const make = { activities: () => ({ id: uid(), kind: 'Academic', role: '', org: '', desc: '', grades: '', hrs: '', wks: '' }), honors: () => ({ id: uid(), title: '', level: 'School', grades: '' }), schools: () => ({ id: uid(), name: '', round: ROUNDS[0], date: '', done: {}, prompts: [] }) };
let prompter = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompter = e; if (view === 'settings') draw(); });
let armed = 0;
const A = {
  sample(b) { demo = SAMPLE(); ui.tab = 'signs'; ui.mode = 'write'; const to = b.dataset.to || (view === 'home' ? 'desk' : view); location.hash === '#' + to ? draw() : location.hash = to; },
  mine() { demo = null; ui.cmp = -1; location.hash === '#desk' ? draw() : location.hash = 'desk'; },
  add(b) { const k = b.dataset.k, x = make[k](); D()[k].push(x); ui.fresh = x.id; touch(); draw(); const f = $$('.item'); f[f.length - 1]?.querySelector('input:not([type=checkbox]),select')?.focus({ preventScroll: false }); },
  del(b) { const k = b.dataset.k, i = +b.dataset.i, L = D()[k], [x] = L.splice(i, 1); touch(); draw(); toast('Removed', 'Undo', () => { L.splice(i, 0, x); touch(); draw(); }); },
  up(b) { A.move(b, -1); }, down(b) { A.move(b, 1); }, move(b, s) { const k = b.dataset.k, i = +b.dataset.i, L = D()[k]; [L[i], L[i + s]] = [L[i + s], L[i]]; touch(); draw(); },
  addp(b) { D().schools[b.dataset.i].prompts.push({ id: uid(), q: '', limit: 250, text: '' }); touch(); draw(); },
  delp(b) { const L = D().schools[b.dataset.i].prompts, j = +b.dataset.j, [x] = L.splice(j, 1); touch(); draw(); toast('Prompt removed', 'Undo', () => { L.splice(j, 0, x); touch(); draw(); }); },
  mode(b) { ui.mode = b.dataset.m; ui.mark = -1; draw(); }, tab(b) { ui.tab = b.dataset.t; draw(); }, mark(b) { const i = +b.dataset.i; ui.mark = ui.mark === i ? -1 : i; draw(); $$('.marked mark').forEach(m => m.style.animation = 'none'); },
  version() { const e = D().essay; if (!e.text.trim()) return toast('Nothing to save yet'); e.versions.unshift({ at: stamp(), text: e.text }); e.versions = e.versions.slice(0, 15); ui.cmp = -1; touch(); draw(); toast('Version saved'); },
  cmp(b) { ui.cmp = ui.cmp === +b.dataset.i ? -1 : +b.dataset.i; draw(); },
  restore(b) { const e = D().essay, old = e.text; e.text = e.versions[b.dataset.i].text; ui.cmp = -1; ui.mode = 'write'; touch(); draw(); toast('Version restored', 'Undo', () => { e.text = old; touch(); draw(); }); },
  pickn(b) { ui.note = +b.dataset.i; draw(); }, deln(b) { const N = D().essay.notes, i = +b.dataset.i, [x] = N.splice(i, 1); ui.note = 0; touch(); draw(); toast('Notes removed', 'Undo', () => { N.splice(i, 0, x); touch(); draw(); }); },
  copy(b) { copy(get(D(), b.dataset.p) || ''); }, copyall() { copy(everything(D())); }, aiask() { copy(aiText(D())); },
  speak() { const b = $('#speakb'); if (!('speechSynthesis' in window)) return toast('This browser cannot read aloud.'); if (speechSynthesis.speaking) return hush(); const t = D().essay.text; if (!t.trim()) return toast('Nothing to read yet'); E.sentences(t).forEach((s, i, a) => { const u = new SpeechSynthesisUtterance(s.t); u.lang = 'en-GB'; if (i === a.length - 1) u.onend = hush; speechSynthesis.speak(u); }); b.textContent = 'Stop reading'; },
  focus() { const on = document.body.classList.toggle('focus'); $('#focusb').textContent = on ? 'Leave focus' : 'Focus'; $$('.sheet').forEach(grow); }, print() { print(); },
  async ask() { const d = D(); if (W(d.essay.text) < 40) return toast('Write at least 40 words first'); const link = base() + '#read=' + await pack({ f: d.profile.name || 'A student', p: d.essay.prompt, t: d.essay.text }); sharebox('Send to a reader', 'Your essay travels inside the link and is not stored online. Anyone who has the link can read it, so send it only to someone you trust.', 'Please read my college essay and leave notes. Tap any sentence to comment:', link); },
  sent(b) { const i = +b.dataset.i, q = E.sentences(reading.text)[i]; dialog(`<h2 id="dlgt">Your note</h2><div class="stack"><p><span class="qt">${esc(q.t)}</span></p><textarea id="nt" rows="4" aria-label="Your note">${esc(reading.items[i] || '')}</textarea><div class="row"><button id="nts">Save note</button>${reading.items[i] ? '<button class="q" id="ntd">Remove</button>' : ''}<button class="t" data-do="close">Cancel</button></div></div>`); $('#nt').focus(); const end = () => { dlg.close(); draw(); }; $('#nts').onclick = () => { const v = $('#nt').value.trim(); if (v) reading.items[i] = v; else delete reading.items[i]; end(); }; if ($('#ntd')) $('#ntd').onclick = () => { delete reading.items[i]; end(); }; },
  async sendback() { const r = reading, items = Object.entries(r.items).map(([i, n]) => ({ i: +i, n })); if (!items.length && !r.all.trim()) return toast('Leave at least one note first'); const link = base() + '#notes=' + await pack({ from: r.by.trim() || 'A reader', at: stamp(), all: r.all.trim(), text: r.text, items }); sharebox('Send your notes back', `When ${esc(r.from)} opens this link on the device they write on, your notes appear beside the essay.`, 'I have read your essay. Open this to see my notes:', link); },
  ex(b) { ui.ex[b.dataset.i] = !!b.dataset.v; ui.exn = +b.dataset.i; draw(); },
  theme(b) { const t = b.dataset.t, R = document.documentElement; if (t === 'auto') delete R.dataset.theme; else R.dataset.theme = t; try { t === 'auto' ? localStorage.removeItem('insha-theme') : localStorage.setItem('insha-theme', t); } catch (e) {} draw(); },
  backup() { download('insha-backup.json', 'application/json', JSON.stringify(D(), null, 1)); }, pick() { $('#file').click(); },
  ics() { const z = s => String(s).replace(/\D/g, ''), t = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\n/g, ' '), now = new Date().toISOString().replace(/[-:]|\.\d+/g, ''); const L = D().schools.filter(s => s.date); download('insha-deadlines.ics', 'text/calendar', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Insha//EN', ...L.flatMap(s => ['BEGIN:VEVENT', `UID:${s.id}@insha`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${z(s.date)}`, `SUMMARY:${t(s.name || 'College')} deadline (${t(s.round)})`, ...['P7D', 'P1D'].flatMap(k => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Application deadline', `TRIGGER:-${k}`, 'END:VALARM']), 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n')); toast('Calendar file downloaded. Open it to add the dates.'); },
  async install() { if (!prompter) return; prompter.prompt(); await prompter.userChoice; prompter = null; draw(); },
  wipe(b) { if (Date.now() - armed > 5000) { armed = Date.now(); b.textContent = 'Press again to delete it all'; return; } armed = 0; const old = S; S = blank(); S.suggestions = old.suggestions; demo = null; save(); draw(); toast('Everything deleted', 'Undo', () => { S = old; save(); draw(); }); },
  suggest() { const w = view === 'home' ? 'Front page' : (VIEWS.find(v => v[0] === view) || [0, 'More'])[1]; dialog(`<h2 id="dlgt">Suggest a change</h2><div class="stack"><p>What should be different on “${w}”?</p><textarea id="sg" rows="4" aria-label="Your suggestion"></textarea><div class="row"><button id="sgs">Add suggestion</button><button class="t" data-do="close">Cancel</button></div>${S.suggestions.length ? `<p class="s">${S.suggestions.length} waiting in Settings. Send them together when you are done.</p>` : ''}</div>`); $('#sg').focus(); $('#sgs').onclick = () => { const t = $('#sg').value.trim(); if (!t) return; S.suggestions.push({ at: stamp(), where: w, text: t }); save(); dlg.close(); if (view === 'settings') draw(); toast('Suggestion added', 'See all', () => location.hash = 'settings'); }; },
  copysug() { copy(sugText()); }, clearsug() { const old = S.suggestions; S.suggestions = []; save(); draw(); toast('Cleared', 'Undo', () => { S.suggestions = old; save(); draw(); }); },
  close() { dlg.close(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) A[b.dataset.do]?.(b); });

/* ---------- front page ---------- */
const TRY = [['Quiet', 'I helped people at the school library and was responsible for many books.'], ['Strong', 'Catalogued 1,400 donated books by hand; opened library 2 evenings a week; trained 6 Form 2 students to run it after me.'], ['Too long', 'Catalogued 1,400 donated books by hand over two holidays; opened the school library 2 evenings a week for all forms; trained 6 Form 2 students so that they could run it after me.']];
$('#trychips').innerHTML = TRY.map((t, i) => `<button class="q" data-i="${i}">${t[0]}</button>`).join('');
function tryOut() { const v = $('#tryin').value, n = E.chars(v), o = n > 150; $('#trybar').style.transform = `scaleX(${Math.min(1, n / 150)})`; $('.meter').classList.toggle('over', o); $('#trycount').className = 'count' + (o ? ' over' : ''); $('#trycount').innerHTML = `<span><b>${n}</b> of 150 characters</span><span>${o ? n - 150 + ' over' : 150 - n + ' left'}</span>`; $('#tryout').innerHTML = li(E.activity({ desc: v })); }
let typing; function typeIn(t) { clearInterval(typing); const f = $('#tryin'); if (calm.matches) { f.value = t; tryOut(); return; } let i = 0; f.value = ''; typing = setInterval(() => { i += 2; f.value = t.slice(0, i); tryOut(); if (i >= t.length) clearInterval(typing); }, 16); }
$('#trychips').onclick = e => { const b = e.target.closest('button'); if (b) typeIn(TRY[b.dataset.i][1]); }; $('#tryin').addEventListener('input', () => { clearInterval(typing); tryOut(); }); $('#tryin').value = TRY[0][1]; tryOut();

const HOW = [['hook', 'I was thirteen and I owned one screwdriver.', 'One line and I know who you are.'], ['voice', 'fish scales off the concrete', 'Only someone who stood there would write this.'], ['agency', 'I went to find the edge of it', 'You chose this. Nobody sent you.'], ['structure', 'I still have that first screwdriver', 'Back to where we began. It lands.'], ['value', 'whoever brings a broken thing must hold the screwdriver', 'No grade could have told me this.']];
$('#howpaper').innerHTML = '<p>Around us Kibuye market was closing. Someone was hosing fish scales off the concrete. I was thirteen and I owned one screwdriver.</p><p>So I went to find the edge of it. I started a repair table at school, with one rule: whoever brings a broken thing must hold the screwdriver.</p><p>I still have that first screwdriver, and I still draw everything before I touch it.</p>'.replace(/<p>.*?<\/p>/g, p => HOW.reduce((s, h) => s.replace(h[1], `<mark data-k="${h[0]}">${h[1]}</mark>`), p)) + '<p class="hn"></p>';
$('#howsteps').innerHTML = DIM.map(d => `<div data-k="${d[0]}"><span class="pc">${d[2]}%</span><h3>${d[1]}</h3><p>${d[3]}</p></div>`).join('');
function how(k) { const P = $('#howpaper'); if (P.dataset.now === k) return; P.dataset.now = k; $$('#howpaper mark').forEach(m => m.classList.toggle('on', m.dataset.k === k)); $$('#howsteps>div').forEach(m => m.classList.toggle('on', m.dataset.k === k)); const n = $('.hn'); n.textContent = HOW.find(h => h[0] === k)[2]; n.classList.remove('w'); n.offsetWidth; n.classList.add('w'); }
const stepWatch = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && how(e.target.dataset.k)), { rootMargin: '-45% 0px -45% 0px' }), swipeWatch = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && how(e.target.dataset.k)), { root: $('#howsteps'), threshold: .75 });
const wide = matchMedia('(min-width:901px)'), watch = () => { stepWatch.disconnect(); swipeWatch.disconnect(); $$('#howsteps>div').forEach(d => (wide.matches ? stepWatch : swipeWatch).observe(d)); }; how('hook'); watch(); wide.addEventListener('change', watch);
$('#howsteps').addEventListener('click', e => { const d = e.target.closest('[data-k]'); if (d) { how(d.dataset.k); if (!wide.matches) d.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); } });

$('#threadol').innerHTML = [['Essay', 'I started a <em>repair</em> table at school on Fridays.'], ['Activity', 'Logged 85 <em>repairs</em> in a county hospital workshop.'], ['Context', 'No physics teacher for two terms, so six of us taught ourselves.'], ['Supplement', 'I <em>repair</em> things at night because the house is quiet.']].map(x => `<li><b>${x[0]}</b>${x[1]}</li>`).join('');
const sch = i => { $('#schtabs').innerHTML = SCHOOLING.map((s, j) => `<button role="tab" aria-selected="${i === j}" data-i="${j}">${s[0]}</button>`).join(''); const o = $('#schout'); o.textContent = SCHOOLING[i][1]; o.classList.remove('swap'); o.offsetWidth; o.classList.add('swap'); }; sch(0); $('#schtabs').onclick = e => { const b = e.target.closest('button'); if (b) { sch(+b.dataset.i); $$('#schtabs button')[b.dataset.i].focus(); } };
$('#months').oninput = e => { const m = +e.target.value, a = m * 1000, b = m <= 5 ? 3500 : 3500 + (m - 5) * 1000, c = b < a, k = n => 'KES ' + n.toLocaleString('en-KE'); $('#monthsout').textContent = m; $('#pm').classList.toggle('pick', !c || m > 5); $('#pc').classList.toggle('pick', c); $('#passadvice').textContent = !c ? `Pay monthly. ${m} ${m === 1 ? 'month costs' : 'months cost'} ${k(a)}.` : m > 5 ? `Full cycle, then ${m - 5} monthly. ${k(b)} in total, instead of ${k(a)}.` : `Take the full cycle. ${k(b)} instead of ${k(a)}.`; }; $('#months').oninput({ target: $('#months') });
$('#faq').innerHTML = FAQ.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('');
const book = $('#book');
if (!calm.matches) {
  book.classList.add('still', 'shut'); book.offsetWidth;
  /* open once at least half of it is on screen */
  const seen = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; seen.disconnect(); setTimeout(() => { book.classList.remove('still'); book.offsetWidth; book.classList.remove('shut'); book.classList.add('go'); }, 700); }, { threshold: .5 });
  seen.observe(book);
}
book.onclick = () => { const s = book.classList.toggle('shut'); book.classList.remove('go'); if (!s) { book.offsetWidth; book.classList.add('go'); } };

load(); route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
