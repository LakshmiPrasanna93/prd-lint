# PRD Lint

A spellchecker for product requirements. Paste a PRD and it marks vague words, untested assumptions, undecided items and goals with no number, then lists the sections you left out.

[Try it](https://lakshmiprasanna93.github.io/prd-lint/)

## What it looks for

| In the text | Example | What it asks for |
|---|---|---|
| Vague words | "seamless", "fast", "most users" | A number, a name or a list |
| Untested assumptions | "Customers want faster replies" | The evidence, or how you'll test it |
| Undecided items | "Pricing is TBD" | Who decides, and by when |
| Goals with no number | "Make agents happier" | Where it is today, where it should be, by when |

It also checks for seven sections: problem, users, success metrics, non-goals, risks, rollout and open questions. If the PRD mentions AI, it checks for two more: how you'll test the answers, and what the user sees when the AI is wrong.

## Choices I made

- **Plain rules, no AI.** The same PRD always gets the same result, it works offline, and confidential text never leaves the page.
- **Evidence clears a flag.** "Users want exports" is flagged. "Users want exports: 14 of 20 interviews raised it" isn't. "Improve activation from 40% to 55%" passes for the same reason.
- **The score is for comparing drafts.** It starts at 100 and loses points for each flag and each missing section. Use it to see if draft two beats draft one, not to grade people.

## What it can't do

It reads wording, not ideas. A PRD can score 100 and still describe the wrong product. It only knows English.

## How it compares with a general-purpose model

I ran five PRDs with 44 planted problems through PRD Lint and a general-purpose model, three times each. The model found 86% of them, PRD Lint 59%. PRD Lint found 93% of the wording problems and none of the substance ones, such as contradictions and permission gaps. It was the only one that never skipped a missing section and gave the same answer every run. [Full results, including where PRD Lint loses](BENCHMARK.md).

## Run it

Open `index.html`. There's nothing to install. For the 11 tests, with Node 18 or later:

```bash
node --test
```

`engine.js` holds the rules and has no page code in it. `index.html` is the page.

## What I'd add next

- Your team's own word list and section names
- A side-by-side score for two drafts
- Fewer false positives: a “## Users” heading should count as the users section, and “clearly” or “obviously” shouldn’t be flagged as assumptions
