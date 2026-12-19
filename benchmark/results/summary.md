| | generic-llm | prd-lint |
|---|---|---|
| Planted problems found (mean per run) | 86% | 59% |
|   wording problems (28) | 88% | 93% |
|   substance problems (16) | 83% | 0% |
| Found in at least one run | 93% | 59% |
| Findings per run | 53.7 | 30 |
| Traps flagged per run (false positives) | 2 | 4 |
| Other findings judged noise per run | 0 | 0 |
| Real problems I hadn’t planted, per run | 7.3 | 0 |
| True but generic points (fit any PRD), per run | 6 | 0 |
| Precision | 96% | 87% |
| Same problems across runs (Jaccard) | 91% | 100% |
| Problems found in every run, of those found in any | 85% | 100% |
| Findings with a fix | 100% | 100% |
| Fixes that use the PRD’s own words | 83% | 10% |

Both together (PRD Lint, then the model): 93% of planted problems found per run.
