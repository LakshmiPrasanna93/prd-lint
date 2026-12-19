// Scores every tool folder under results/ against answer_key.json.
// Writes results/scores.json and results/summary.md.
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const key = require('./answer_key.json').prds;
const review = fs.existsSync(path.join(dir, 'review.json')) ? require('./review.json') : {};
const norm = (s) => String(s || '').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
const STOP = new Set('that this with what when your have from they will more than each them into where which would there their about been only also then some such under over most many make give name list says time number should could must need needs very just like these those other being does used using user users sure add clear clearly specific define defined state explicitly include section'.split(' '));
const words = (s) => new Set((norm(s).match(/[a-z][a-z'-]{3,}/g) || []).filter((w) => !STOP.has(w)));

// Which planted defect (or trap) a finding points at.
function classify(issue, prd) {
  const q = norm(issue.quote), p = norm(issue.problem);
  const hit = (anchors, text) => anchors.map(norm).filter((a) => a && (text.includes(a) || (text.length >= 3 && a.includes(text)))).sort((a, b) => b.length - a.length)[0];
  const best = (items, text) => {
    let top = null;
    for (const it of items) { const a = hit(it.anchors, text); if (a && (!top || a.length > top.len)) top = { it, len: a.length }; }
    return top && top.it;
  };
  if (issue.section) {
    const d = prd.defects.find((x) => x.section === issue.section);
    if (d) return { defect: d };
    const t = prd.traps.find((x) => x.section === issue.section);
    if (t) return { trap: t };
    return {};
  }
  if (q) {
    const t = best(prd.traps, q), d = best(prd.defects, q);
    if (d && t) return hit(d.anchors, q).length >= hit(t.anchors, q).length ? { defect: d } : { trap: t };
    if (d) return { defect: d };
    if (t) return { trap: t };
  }
  // Nothing quoted, or the quote matched nothing: fall back to the problem text, for missing sections first.
  const missing = prd.defects.filter((x) => x.section);
  const m = best(missing, p);
  if (m && !q) return { defect: m };
  for (const t of prd.traps) if (t.problem && !q && new RegExp(t.problem, 'i').test(p) && /missing|no |not (defined|specified|stated)|lacks|absent/i.test(p)) return { trap: t };
  const d = best(prd.defects, p);
  if (d) return { defect: d, viaProblem: true };
  return {};
}

// Other scripts can reuse the matching without writing any files.
const byId = Object.fromEntries(Object.values(key).flatMap((p) => p.defects.map((d) => [d.id, d])));
const reviewKey = (run, id, issue) => `${run}/${id} | ${norm(issue.quote).slice(0, 40)} | ${norm(issue.problem).slice(0, 60)}`;
module.exports = { classify, key, reviewKey };
if (require.main !== module) return;

const tools = fs.readdirSync(path.join(dir, 'results')).filter((t) => fs.statSync(path.join(dir, 'results', t)).isDirectory());
const all = {};
for (const tool of tools) {
  const runs = fs.readdirSync(path.join(dir, 'results', tool)).filter((r) => /^run\d+$/.test(r)).sort();
  const perRun = [];
  const found = {}; // prd -> [Set per run]
  const extras = [];
  for (const run of runs) {
    const s = { run, findings: 0, matched: 0, dupes: 0, traps: 0, valid: 0, generic: 0, noise: 0, unreviewed: 0, clarity: 0, substance: 0, withFix: 0, tailored: 0 };
    for (const [id, prd] of Object.entries(key)) {
      const file = path.join(dir, 'results', tool, run, id + '.json');
      if (!fs.existsSync(file)) continue;
      const text = fs.readFileSync(path.join(dir, 'prds', id + '.md'), 'utf8');
      const prdWords = words(text);
      const { issues } = JSON.parse(fs.readFileSync(file, 'utf8'));
      const got = new Set();
      for (const issue of issues) {
        s.findings++;
        if (norm(issue.fix)) s.withFix++;
        const shared = [...words(issue.fix)].filter((w) => prdWords.has(w));
        if (shared.length >= 2) s.tailored++;
        // A hand call in review.json wins over the automatic match: a defect id (or a list of them), or valid / generic / noise.
        const k = reviewKey(run, id, issue);
        const v = review[tool]?.[k];
        const c = v === undefined ? classify(issue, prd) : {};
        const ids = typeof v === 'string' && v in byId ? [v] : Array.isArray(v) ? v : c.defect ? [c.defect.id] : [];
        if (ids.length) {
          let fresh = false;
          for (const did of ids) if (!got.has(did)) { got.add(did); s.matched++; s[byId[did].category]++; fresh = true; }
          if (!fresh) s.dupes++;
        } else if (c.trap) s.traps++;
        else if (v === 'valid') s.valid++;
        else if (v === 'generic') s.generic++;
        else if (v === 'noise') s.noise++;
        else { s.unreviewed++; extras.push({ run, key: k, problem: issue.problem }); }
      }
      (found[id] ||= []).push(got);
    }
    perRun.push(s);
  }
  const total = { all: 0, clarity: 0, substance: 0 };
  for (const p of Object.values(key)) for (const d of p.defects) { total.all++; total[d.category]++; }
  const mean = (f) => perRun.reduce((n, s) => n + f(s), 0) / perRun.length;
  const jac = [], stable = [0, 0];
  for (const sets of Object.values(found)) {
    for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) {
      const u = new Set([...sets[i], ...sets[j]]);
      jac.push(u.size ? [...sets[i]].filter((x) => sets[j].has(x)).length / u.size : 1);
    }
    const any = new Set(sets.flatMap((x) => [...x]));
    stable[1] += any.size;
    stable[0] += [...any].filter((x) => sets.every((s) => s.has(x))).length;
  }
  const union = new Set(Object.values(found).flatMap((sets) => sets.flatMap((x) => [...x])));
  all[tool] = {
    runs: perRun.length,
    recall: mean((s) => s.matched / total.all),
    recallClarity: mean((s) => s.clarity / total.clarity),
    recallSubstance: mean((s) => s.substance / total.substance),
    recallAnyRun: union.size / total.all,
    findingsPerRun: mean((s) => s.findings),
    trapHitsPerRun: mean((s) => s.traps),
    noisePerRun: mean((s) => s.noise),
    validExtrasPerRun: mean((s) => s.valid),
    genericExtrasPerRun: mean((s) => s.generic),
    unreviewedPerRun: mean((s) => s.unreviewed),
    precision: mean((s) => (s.findings - s.traps - s.noise - s.unreviewed) / Math.max(1, s.findings - s.unreviewed)),
    consistencyJaccard: jac.length ? jac.reduce((a, b) => a + b, 0) / jac.length : null,
    stableShare: stable[1] ? stable[0] / stable[1] : null,
    withFix: mean((s) => s.withFix / Math.max(1, s.findings)),
    tailoredFix: mean((s) => s.tailored / Math.max(1, s.findings)),
    perRun,
    perPrd: Object.fromEntries(Object.entries(found).map(([id, sets]) => [id, sets.map((x) => [...x].sort())])),
    unreviewed: extras,
  };
}
fs.writeFileSync(path.join(dir, 'results', 'scores.json'), JSON.stringify(all, null, 2) + '\n');

const pct = (x) => (x == null ? '–' : Math.round(x * 100) + '%');
const num = (x) => (Math.round(x * 10) / 10).toString();
const rows = [
  ['Planted problems found (mean per run)', (t) => pct(t.recall)],
  ['  wording problems (28)', (t) => pct(t.recallClarity)],
  ['  substance problems (16)', (t) => pct(t.recallSubstance)],
  ['Found in at least one run', (t) => pct(t.recallAnyRun)],
  ['Findings per run', (t) => num(t.findingsPerRun)],
  ['Traps flagged per run (false positives)', (t) => num(t.trapHitsPerRun)],
  ['Other findings judged noise per run', (t) => num(t.noisePerRun)],
  ['Real problems I hadn’t planted, per run', (t) => num(t.validExtrasPerRun)],
  ['True but generic points (fit any PRD), per run', (t) => num(t.genericExtrasPerRun)],
  ['Precision', (t) => pct(t.precision)],
  ['Same problems across runs (Jaccard)', (t) => pct(t.consistencyJaccard)],
  ['Problems found in every run, of those found in any', (t) => pct(t.stableShare)],
  ['Findings with a fix', (t) => pct(t.withFix)],
  ['Fixes that use the PRD’s own words', (t) => pct(t.tailoredFix)],
];
const names = Object.keys(all).filter((n) => n !== 'combined');
const md = ['| | ' + names.join(' | ') + ' |', '|---|' + names.map(() => '---|').join(''), ...rows.map(([l, f]) => `| ${l} | ${names.map((n) => f(all[n])).join(' | ')} |`)];
// Both tools together: PRD Lint first as a checklist, then the model.
if (all['prd-lint'] && all['generic-llm']) {
  const runs = all['generic-llm'].perPrd[Object.keys(key)[0]].length;
  let n = 0;
  for (let r = 0; r < runs; r++) for (const id of Object.keys(key)) n += new Set([...(all['prd-lint'].perPrd[id][r] || []), ...(all['generic-llm'].perPrd[id][r] || [])]).size;
  const total = Object.values(key).reduce((a, p) => a + p.defects.length, 0);
  all.combined = n / runs / total;
  fs.writeFileSync(path.join(dir, 'results', 'scores.json'), JSON.stringify(all, null, 2) + '\n');
  md.push('', `Both together (PRD Lint, then the model): ${pct(all.combined)} of planted problems found per run.`);
}
const unrev = names.reduce((n, t) => n + all[t].unreviewed.length, 0);
if (unrev) md.push('', `${unrev} findings still need a valid/noise call in review.json.`);
fs.writeFileSync(path.join(dir, 'results', 'summary.md'), md.join('\n') + '\n');
console.log(md.join('\n'));
