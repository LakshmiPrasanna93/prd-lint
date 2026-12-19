// Sends each sample PRD to a general-purpose model with the generic prompt in prompt.md, three times.
// Needs GEMINI_API_KEY. Model defaults to the current Gemini Flash alias; set GEMINI_MODEL to pin one.
// Results that already exist are kept, so a re-run only fills gaps. Set FORCE=1 to redo them all.
const fs = require('fs');
const path = require('path');

const key = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
const runs = Number(process.env.RUNS || 3);
if (!key) { console.log('GEMINI_API_KEY is not set, so the baseline was not run.'); process.exit(0); }

const dir = __dirname;
const template = fs.readFileSync(path.join(dir, 'prompt.md'), 'utf8');
const prds = fs.readdirSync(path.join(dir, 'prds')).filter((f) => f.endsWith('.md'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ask(text) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      // Default temperature, as a person typing into a chat window would get. JSON mode only fixes the shape.
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text }] }], generationConfig: { responseMimeType: 'application/json' } }),
    });
    if (res.ok) return res.json();
    const body = await res.text();
    if (![429, 500, 502, 503, 504].includes(res.status) || attempt === 5) throw new Error(`${res.status}: ${body.slice(0, 300)}`);
    await sleep(2000 * 2 ** attempt);
  }
}

(async () => {
  for (let run = 1; run <= runs; run++) {
    const out = path.join(dir, 'results', 'generic-llm', `run${run}`);
    fs.mkdirSync(out, { recursive: true });
    for (const f of prds) {
      const file = path.join(out, f.replace('.md', '.json'));
      if (fs.existsSync(file) && !process.env.FORCE) continue;
      const prompt = template.replace('{{PRD}}', fs.readFileSync(path.join(dir, 'prds', f), 'utf8').trim());
      const data = await ask(prompt);
      const raw = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
      let issues = [];
      try { issues = JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g, '')).issues || []; } catch { console.log(`${f} run ${run}: reply was not JSON, saved raw.`); }
      fs.writeFileSync(file, JSON.stringify({ model: data.modelVersion || model, date: new Date().toISOString().slice(0, 10), issues, raw }, null, 2) + '\n');
      console.log(`${f} run ${run}: ${issues.length} issues (${data.modelVersion || model})`);
    }
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
