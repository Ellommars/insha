/* EssayWing engine: pattern checks that run on the student's own device. Nothing here calls a server. */
const Engine = (() => {
  const words = t => (String(t || '').trim().match(/\S+/g) || []).length;
  const chars = t => [...String(t || '')].length;
  const plain = t => String(t || '').replace(/[‘’]/g, "'");

  const CLICHE = ['passionate about', 'ever since i was', 'from a young age', 'make a difference', 'changed my life', 'think outside the box', 'step out of my comfort zone', 'outside my comfort zone', 'out of my comfort zone', 'hard work pays off', 'never give up', "in today's society", "in today's world", 'follow my dreams', 'blessing in disguise', 'the rest is history', 'dictionary defines', 'since the dawn of', 'little did i know', 'broaden my horizons', 'give back to the community', 'give back to my community', 'a better place', 'at the end of the day', 'pushed me to my limits', 'dream come true', 'against all odds', 'sky is the limit', 'role model to'];
  const FILLER = ['very', 'really', 'truly', 'extremely', 'incredibly', 'basically', 'literally', 'in order to', 'due to the fact that', 'a lot of'];
  const WEAK = ['helped', 'attended', 'participated', 'assisted', 'was', 'were', 'responsible', 'worked', 'did', 'joined', 'member', 'involved', 'participating', 'helping', 'attending', 'got'];
  const VERBS = 'built|made|started|founded|asked|taught|learned|wrote|drew|opened|fixed|repaired|organised|organized|led|ran|designed|tested|chose|decided|borrowed|returned|gave|found|created|raised|planted|sold|cooked|carried|walked|read|studied|joined|quit|stayed|refused|argued|convinced|listened|practised|practiced|recorded|measured|counted|planned|saved|cleaned|painted|coached|trained|translated|spoke|called|visited|tried|failed|kept|rebuilt|launched';
  const THINK = /\b(understood|understand|realised|realized|because|now i|i still|i no longer|i used to|taught me|i learned|i saw|changed|matters?|mattered|means|meant|remember|believe|wonder|question)\b/gi;
  const OTHERS = /\b(we|us|our|they|them|students?|neighbours?|neighbors?|class|friends?|team|mother|father|sister|brother|uncle|aunt|grandmother|grandfather|teacher|children|people|village|school)\b/gi;
  const STOP = new Set("form term about above after again against all also always and another any are around because been before being below between both but came can cannot could did does doing done down during each even every few first for from further get gets give goes going gone good had has have having her here hers him his how i'm into its it's just keep kept know last like made make many may me might more most much must my myself never next not nothing now off once one only onto other others our out over own people same says school see she should since some something still such take than that the their them then there these they thing things this those through time too took two under until upon use used very want was way well went were what when where which while who whom whose why will with without word words work worked would year years yet you your yours student students three four five day days back first second new".split(' '));

  /* sentences with their positions, paragraph by paragraph */
  function sentences(text) {
    const out = []; let pos = 0, par = 0;
    for (const block of String(text || '').split(/(\n\s*\n)/)) {
      if (/^\n\s*\n$/.test(block)) { pos += block.length; par++; continue; }
      const re = /[^.!?…]+(?:[.!?…]+["”’')]*|$)\s*/g; let m;
      while ((m = re.exec(block))) {
        const lead = m[0].length - m[0].trimStart().length, body = m[0].trim();
        if (body) {
          const prev = out[out.length - 1];
          /* join fragments that begin in lower case, such as: “Yours,” he said */
          if (prev && prev.par === par && /^[a-z]/.test(body)) { prev.e = pos + m.index + lead + body.length; prev.t = text.slice(prev.s, prev.e); }
          else out.push({ s: pos + m.index + lead, e: pos + m.index + lead + body.length, t: body, par });
        }
        if (!m[0].length) break;
      }
      pos += block.length;
    }
    return out;
  }

  /* marks on the page: { s, e, good, note } */
  function marks(text) {
    const low = plain(text).toLowerCase(), out = [], S = sentences(text);
    const add = (s, e, note, good = false) => { if (!out.some(m => s < m.e && e > m.s)) out.push({ s, e, note, good }); };
    for (const c of CLICHE) { let i = -1; while ((i = low.indexOf(c, i + 1)) > -1) add(i, i + c.length, 'Many applicants write this. What happened that only you could describe?'); }
    if (S[0] && /^(i was born|according to|my name is|since i was|throughout my life|have you ever)/i.test(plain(S[0].t))) add(S[0].s, Math.min(S[0].e, S[0].s + 40), 'A very common first line. Try starting inside a moment.');
    for (const x of S) if (words(x.t) > 38) { const m = x.t.match(/^(\S+\s+){5}\S+/); add(x.s, x.s + (m ? m[0].length : x.t.length), `This sentence runs ${words(x.t)} words. Where could it break in two?`); }
    for (const f of FILLER) { const re = new RegExp('\\b' + f + '\\b', 'gi'); let m; while ((m = re.exec(low))) add(m.index, m.index + f.length, 'Try the sentence without this. Is anything lost?'); }
    let run = 0; S.forEach((x, i) => { if (/^["“]?I\b/.test(x.t)) { run++; if (run === 4) add(x.s, x.s + 1, 'Fourth sentence in a row starting with “I”. Begin this one with something else.'); } else run = 0; });
    if (S[0] && words(S[0].t) <= 22 && /["“\d]|\b[A-Z][a-z]+/.test(S[0].t.slice(1)) && !out.some(m => m.s < S[0].e)) add(S[0].s, S[0].e, 'A short, concrete first line. It pulls the reader in.', true);
    const sp = [...text.matchAll(/“[^”]{3,90}”|"[^"]{3,90}"/g)][0]; if (sp) add(sp.index, sp.index + sp[0].length, 'Speech puts us in the room.', true);
    const last = S[S.length - 1]; if (last && S.length > 6 && words(last.t) <= 24) add(last.s, last.e, 'A clean last line. Read it aloud and check that it still feels true.', true);
    return out.sort((a, b) => a.s - b.s);
  }

  const stem = w => w.replace(/(ies)$/, 'y').replace(/(?<=\w{4})(ing|ed|s)$/, '');
  const raw = t => (plain(t).toLowerCase().match(/[\p{L}]{4,}/gu) || []).filter(w => !STOP.has(w));
  const key = t => raw(t).map(stem);

  /* three signs for each of the five things a reader scores */
  function signs(text, activities = []) {
    const S = sentences(text), first = S.slice(0, 2).map(x => x.t).join(' '), low = plain(text).toLowerCase(), n = words(text);
    const paras = String(text).split(/\n\s*\n/).filter(p => p.trim());
    const mk = marks(text), bad = mk.filter(m => !m.good);
    const proper = new Set((text.match(/(?<![.!?…“"]\s*)(?<=\s)[A-Z][a-z]{2,}/g) || []));
    const nums = (low.match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|twenty|thirty|fifty|hundred|first|second|third|ninth)\b/g) || []).length;
    const acts = (low.match(new RegExp(`\\bi (?:\\w+ )?(?:${VERBS})\\b`, 'g')) || []).length;
    const a = new Set(key(paras[0] || '')), echo = paras.length > 1 && key(paras[paras.length - 1]).find(w => a.has(w));
    const rep = activities.some(x => shared(text, x.desc || '', 5));
    return {
      hook: [[!/^(i was born|according to|my name is|since i was|throughout my life|have you ever)/i.test(plain(first)) && !CLICHE.some(c => plain(first).toLowerCase().includes(c)), 'Avoids a common opening'], [S.length > 0 && words(S[0]?.t) <= 25, 'First sentence is 25 words or fewer'], [/["“\d]/.test(first) || /\s[A-Z][a-z]+/.test(first) || /\b(i|we|my) \w+ed\b/i.test(first) || /\b(thirteen|twelve|fourteen|fifteen|eleven|ten|nine)\b/i.test(first), 'Names something concrete in the first two sentences']],
      voice: [[!CLICHE.some(c => low.includes(c)), 'No stock phrases'], [proper.size + nums >= 5, 'At least five names or numbers'], [bad.filter(m => /without this/.test(m.note)).length <= 2, 'Few filler words']],
      agency: [[acts >= 4, `“I” followed by an action, four times or more (${acts} now)`], [(low.match(THINK) || []).length >= 3, 'Says what it meant, not only what happened'], [(low.match(OTHERS) || []).length >= 3, 'Shows an effect on other people']],
      structure: [[paras.length >= 4, `Four paragraphs or more (${paras.length} now)`], [paras.length > 0 && paras.every(p => words(p) <= 170), 'No paragraph over 170 words'], [!!echo, echo ? `The ending returns to “${echo}” from the opening` : 'The ending returns to something in the opening']],
      value: [[n >= 400, `Uses the space, 400 words or more (${n} now)`], [!rep, 'Does not copy wording from your activities'], [n <= 650 && n >= 250, 'Inside the 250 to 650 limit']]
    };
  }

  const grams = (t, k) => { const w = plain(t).toLowerCase().match(/[\p{L}\p{N}']+/gu) || [], o = new Set(); for (let i = 0; i + k <= w.length; i++) o.add(w.slice(i, i + k).join(' ')); return o; };
  function shared(a, b, k = 7) { const A = grams(a, k); for (const g of grams(b, k)) if (A.has(g)) return g; return null; }

  function activity(a) {
    const d = (a.desc || '').trim(), o = []; if (!d) return o;
    const w = d.split(/\s+/)[0], l = w.toLowerCase().replace(/\W/g, '');
    if (l === 'i') o.push([0, 'Drop the “I” and start with the verb.']);
    else if (WEAK.includes(l)) o.push([0, `“${w}” is a quiet verb. What did you actually do: run, build, teach, raise?`]);
    if (!/\d/.test(d)) o.push([0, 'No number yet. How many people, times or shillings?']);
    const h = +a.hrs, k = +a.wks; if (h > 168 || k > 52) o.push([0, 'Check the hours and weeks.']); else if (h > 45) o.push([0, 'Over 45 hours a week will raise questions. Is it right?']);
    return o.length ? o : [[1, 'Strong verb and a number. Good.']];
  }

  function short(t, max) {
    const n = words(t), o = []; if (!n) return o;
    o.push(n > max ? [0, `${n - max} words over the limit. The portal will not accept it.`] : [1, 'Length fits.']);
    const c = CLICHE.filter(x => plain(t).toLowerCase().includes(x)); if (c.length) o.push([0, `Stock phrase: “${c[0]}”.`]);
    if (max >= 100 && n < max * .5) o.push([0, 'Less than half the space is used. Is there a detail worth adding?']);
    return o;
  }

  /* words that turn up in more than one part of the application */
  function thread(parts) {
    const seen = new Map();
    const shown = new Map();
    parts.forEach(([name, t]) => { raw(t).forEach(w => { const k = stem(w); if (!shown.has(k) || w.length < shown.get(k).length) shown.set(k, w); }); new Set(key(t)).forEach(w => { if (!seen.has(w)) seen.set(w, []); seen.get(w).push(name); }); });
    return [...seen].map(([k, v]) => [shown.get(k), v]).filter(x => x[1].length > 1).sort((a, b) => b[1].length - a[1].length || b[0].length - a[0].length).slice(0, 6);
  }

  /* word level comparison of two versions */
  function diff(a, b) {
    const A = a.match(/\s+|\S+/g) || [], B = b.match(/\s+|\S+/g) || []; let p = 0; while (p < A.length && A[p] === B[p]) p++;
    let q = 0; while (q < A.length - p && q < B.length - p && A[A.length - 1 - q] === B[B.length - 1 - q]) q++;
    const X = A.slice(p, A.length - q), Y = B.slice(p, B.length - q), n = X.length, m = Y.length, out = [[0, A.slice(0, p).join('')]];
    if (n * m > 4e6) out.push([-1, X.join('')], [1, Y.join('')]);
    else {
      const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
      for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = X[i] === Y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
      let i = 0, j = 0; const push = (k, s) => { const z = out[out.length - 1]; if (z[0] === k) z[1] += s; else out.push([k, s]); };
      while (i < n || j < m) { if (i < n && j < m && X[i] === Y[j]) { push(0, X[i]); i++; j++; } else if (i < n && (j >= m || L[i + 1][j] >= L[i][j + 1])) push(-1, X[i++]); else push(1, Y[j++]); }
    }
    out.push([0, A.slice(A.length - q).join('')]); return out;
  }
  return { words, chars, sentences, marks, signs, shared, activity, short, thread, diff };
})();
if (typeof module !== 'undefined') module.exports = Engine;
