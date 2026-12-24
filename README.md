# PRD Lint

A spellchecker for product requirements. Paste a PRD and it marks vague words, untested assumptions, undecided items and goals with no number, then lists the sections you left out.

[Try it](https://lakshmiprasanna93.github.io/prd-lint/)

## Contents

[Executive summary](#executive-summary) · [Problem and target user](#problem-and-target-user) · [My role](#my-role) · [Product decisions](#product-decisions) · [Evidence and results](#evidence-and-results) · [Limitations](#limitations) · [Next decision](#next-decision) · [Technical documentation](#technical-documentation)

## Executive summary

PRD Lint is a free, private, instant first pass on a PRD. It runs plain rules in the browser, so the same PRD always gets the same result and confidential text never leaves the page.

In a benchmark against a general-purpose AI model on five PRDs with 44 planted problems, the model found more overall (86% against 59%). PRD Lint found more of the wording problems (93% against 88%), never skipped a missing section and gave the same answer every run. Used together, PRD Lint first and the model second, they found 93%. [Full results, including where PRD Lint loses](BENCHMARK.md).

## Problem and target user

**Who:** PMs writing or reviewing a PRD before it goes out.

**The problem:** these gaps are easy to miss in your own draft:

| In the text | Example | What it asks for |
|---|---|---|
| Vague words | "seamless", "fast", "most users" | A number, a name or a list |
| Untested assumptions | "Customers want faster replies" | The evidence, or how you'll test it |
| Undecided items | "Pricing is TBD" | Who decides, and by when |
| Goals with no number | "Make agents happier" | Where it is today, where it should be, by when |

Whole sections go missing too: problem, users, success metrics, non-goals, risks, rollout and open questions. For AI features, two more: how you'll test the answers, and what the user sees when the AI is wrong.

## My role

| | |
|---|---|
| **My contribution** | I chose the product and asked for the benchmark: PRD Lint against a general-purpose model on completeness, false positives, consistency and actionability, with the losses published. |
| **Development** | AI-assisted, under my direction. |
| **AI in the product** | **None.** It runs plain rules in the browser. Only the benchmark calls an LLM, as the thing to compare against. |
| **Evidence and docs** | [Benchmark with raw outputs](BENCHMARK.md) · 11 tests. No PRD, and no user testing yet. |

## Product decisions

- **Plain rules, no AI.** The same PRD always gets the same result, it works offline, and confidential text never leaves the page.
- **Evidence clears a flag.** "Users want exports" is flagged. "Users want exports: 14 of 20 interviews raised it" isn't. "Improve activation from 40% to 55%" passes for the same reason.
- **The score is for comparing drafts.** It starts at 100 and loses points for each flag and each missing section. Use it to see if draft two beats draft one, not to grade people.
- **Publish where it loses.** The benchmark reports every measure, including the ones the model wins.

## Evidence and results

| | General-purpose model | PRD Lint |
|---|---|---|
| Planted problems found (mean per run) | **86%** | 59% |
| Wording problems (28) | 88% | **93%** |
| Substance problems (16) | **83%** | 0% |
| Traps flagged (false positives, per run) | **2** | 4 |
| Same problems found across runs (Jaccard) | 91% | **100%** |

- The model missed the absent Open questions section in all 3 runs. A rule never forgets to check.
- PRD Lint found none of the substance problems, such as contradictions and permission gaps. It reads wording, not meaning, so this is the ceiling of the design, not a bug to fix.

Method, all measures and raw outputs are in [BENCHMARK.md](BENCHMARK.md). All 11 unit tests pass.

## Limitations

- It reads wording, not ideas. A PRD can score 100 and still describe the wrong product.
- It only knows English.
- It has more false positives than I expected: a harmless "clearly" or "obviously", and a "## Users" heading reported as a missing users section.
- PRD Lint, the five benchmark PRDs and the answer key came from the same place, so the planted problems may suit its rules. Nobody independent has checked the scoring. Five PRDs and 44 problems is a small sample, with one model and one prompt.

## Next decision

**Fix the false positives first:** a "## Users" heading should count as the users section, and "clearly" or "obviously" shouldn't be flagged as assumptions. Its value is being the trusted first pass, and false alarms cost that trust.

After that:
- Your team's own word list and section names
- A side-by-side score for two drafts

## Technical documentation

### Run it

Open `index.html`. There's nothing to install. For the 11 tests, with Node 18 or later:

```bash
node --test
```

`engine.js` holds the rules and has no page code in it. `index.html` is the page.

### Run the benchmark again

```bash
node benchmark/run_prdlint.js
GEMINI_API_KEY=... node benchmark/run_llm.js   # FORCE=1 to redo existing runs
node benchmark/score.js
```

The benchmark also runs on GitHub Actions ([`benchmark.yml`](.github/workflows/benchmark.yml)) with a `GEMINI_API_KEY` repository secret.
