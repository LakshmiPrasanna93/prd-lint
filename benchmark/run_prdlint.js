// Runs PRD Lint on each sample PRD, three times, and saves the findings in the shared result format.
const fs = require('fs');
const path = require('path');
const { lint } = require('../engine.js');

const dir = __dirname;
const prds = fs.readdirSync(path.join(dir, 'prds')).filter((f) => f.endsWith('.md'));
for (let run = 1; run <= 3; run++) {
  const out = path.join(dir, 'results', 'prd-lint', `run${run}`);
  fs.mkdirSync(out, { recursive: true });
  for (const f of prds) {
    const r = lint(fs.readFileSync(path.join(dir, 'prds', f), 'utf8'));
    const issues = [
      ...r.missing.map((m) => ({ quote: '', section: m.id, problem: `Missing: ${m.name}. ${m.why}`, fix: `Add a “${m.name}” section.` })),
      ...r.findings.map((x) => ({ quote: x.found, problem: x.title, fix: x.fix })),
    ];
    fs.writeFileSync(path.join(out, f.replace('.md', '.json')), JSON.stringify({ score: r.score, issues }, null, 2) + '\n');
  }
}
console.log(`PRD Lint: ${prds.length} PRDs x 3 runs saved.`);
