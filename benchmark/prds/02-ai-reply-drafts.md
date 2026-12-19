# AI reply drafts for support agents

## Problem
Agents spend most of each shift typing answers to questions that have been answered before.

## Users
Support agents and team leads at accounts on the Pro plan.

## Solution
An LLM reads the ticket and its last 10 messages and drafts a reply. The agent edits the draft and sends it. Agents can override any draft.

The drafts should match the agent's tone seamlessly. The model can draw on various knowledge sources.

When the model is confident, the draft is sent to the customer automatically.

## Success metrics
- Median handle time drops from 9 minutes to 6 minutes within 60 days of launch.
- CSAT stays at or above 4.5 out of 5.
- Agents feel more productive.

## Non-goals
- Drafts in languages other than English.

## Risks
- The model may include another customer's details in a draft.
- Cost per draft. We expect costs to stay low.

## Rollout
All Pro accounts on day one.

## Open questions
- Which model provider do we use? Owner: Priya, decision by 15 March.
