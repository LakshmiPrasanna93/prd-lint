# PRD Lint vs a general-purpose AI model

I ran the same five PRDs through PRD Lint and through a general-purpose model with a plain review prompt, three times each, and scored both against an answer key. PRD Lint loses on most measures. This page shows where, and where it still earns its place.

## The result

| | General-purpose model | PRD Lint |
|---|---|---|
| Planted problems found (mean per run) | **86%** | 59% |
| Wording problems (28) | 88% | **93%** |
| Substance problems (16) | **83%** | 0% |
| Found in at least one of 3 runs | **93%** | 59% |
| Findings per PRD | 10.7 | 6 |
| Traps flagged (false positives, per run) | **2** | 4 |
| Precision | **96%** | 87% |
| Same problems found across runs (Jaccard) | 91% | **100%** |
| Problems found in every run, of those found in any | 85% | **100%** |
| Fixes that use the PRD's own words | **83%** | 10% |

Using both, PRD Lint first and the model second, finds 93% of planted problems per run.

## What this means

- **The model wins on substance, and PRD Lint can't compete there.** PRD Lint found none of the 16 substance problems: a non-goal that contradicts a requirement, admins who can grant more access than they have, an AI feature that auto-sends replies the PRD says agents approve, a big-bang rollout for an AI feature. It reads wording, not meaning, so this is the ceiling of the design, not a bug to fix.
- **The model wins on fixes.** For "Import should be fast", PRD Lint says *Give a time, such as "under 2 seconds for 95% of requests"*. The model says *Parse and validate 5,000 rows within 10 seconds; complete background account creation within 3 minutes at p95*. One is a template; the other is a draft you can edit.
- **PRD Lint wins on the checklist.** The model missed the absent Open questions section in all 3 runs, and the missing AI evaluation plan in 2 of 3. It also missed "Customers want to import from spreadsheets they already have" (an untested assumption) in every run. A rule never forgets to check.
- **PRD Lint wins on consistency.** It gives the same answer every time. The model found 15% of its problems in only some runs, so a PM who runs it once can't tell what it skipped.
- **PRD Lint has more false positives than I expected.** It flagged a harmless "clearly" and "obviously", and twice reported a "## Users" heading as a missing "who it's for" section. The model flagged "obviously" in all 3 runs and, in 3 of 6 chances, treated an open question that already had an owner and a date as a problem.
- **The model adds value I didn't plant.** Per run it raised about 7 real problems outside the answer key, such as seat limits on bulk import or multi-metric usage plans, and about 6 points that are true of almost any PRD, such as "add beta exit criteria".

**What I'd do with this:** keep PRD Lint as the free, private, instant first pass that never skips the checklist, and send PRDs that pass it to a model for the substance review. Next for PRD Lint: fix the "## Users" false positive and stop flagging "clearly" and "obviously" as assumptions.

## How I ran it

- **PRDs:** five short, fictional B2B SaaS PRDs in [`benchmark/prds`](benchmark/prds): bulk user import, AI reply drafts, audit log export, usage alerts and custom roles.
- **Answer key:** [`benchmark/answer_key.json`](benchmark/answer_key.json) holds 44 planted problems (28 wording, 16 substance) and 15 traps: sentences that are fine as written, such as a claim backed by "23 of 40 admins we interviewed". It was committed before any run.
- **Model:** `gemini-3.8-flash` through the Gemini API, at its default temperature, on 19 Dec 2026. The prompt in [`benchmark/prompt.md`](benchmark/prompt.md) is what a PM might type into a chat window, plus a JSON shape so the answers can be scored.
- **Runs:** three per PRD for each tool, 30 in all, on GitHub Actions ([`benchmark.yml`](.github/workflows/benchmark.yml)). Raw outputs are in [`benchmark/results`](benchmark/results).
- **Scoring:** [`benchmark/score.js`](benchmark/score.js) matches each finding to a planted problem by the text it quotes. Every model finding was then checked one by one in an AI-assisted review. Where the automatic match was wrong, or the finding was outside the key, the call is in [`benchmark/review.json`](benchmark/review.json) as a problem id, *valid*, *generic* or *noise*. A finding that hits a trap is a false positive. A second finding on a problem already found counts as neither right nor wrong.
- **Fix quality:** a fix counts as using the PRD's own words if it repeats at least two of its specific words. It's a rough proxy for "written for this PRD, not any PRD".

## Limits

- PRD Lint, the five PRDs and the answer key were made together, so the planted problems may suit PRD Lint's rules. Nobody independent has checked the scoring. Splitting the score into wording and substance makes that visible: PRD Lint's 93% is on the half it was built for.
- Five PRDs and 44 problems is a small sample. One problem is about 2 points.
- One model, one prompt. A stronger model or a better prompt would likely do better; a PM pasting a PRD without asking for missing sections might do worse.
- Matching by quote is strict. Every model finding was reviewed, but not every PRD Lint finding, because its output is short and fixed.

## Run it again

```bash
node benchmark/run_prdlint.js
GEMINI_API_KEY=... node benchmark/run_llm.js   # FORCE=1 to redo existing runs
node benchmark/score.js
```
