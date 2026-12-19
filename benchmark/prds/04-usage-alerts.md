# Usage alerts before overage charges

## Problem
Customers on usage-based plans get surprise invoices, and billing disputes cost us refunds every month.

## Users
Account owners and billing admins.

## Proposal
- Email the billing admin at 80% and 100% of the plan's included usage.
- Admins can set their own thresholds. Customers will set thresholds if we prompt them.
- Alerts are sent quickly after usage crosses a threshold.
- Usage is calculated once a day in a nightly batch job.
- Show a banner to all users in the account when usage is over 100%.
- The settings page should be intuitive.

## Success metrics
- Billing disputes about overages fall from 42 a month to under 15 a month by Q3.
- Alert email open rate.

## Risks
- Alert fatigue if thresholds are set too low. Mitigation: at most one alert per threshold per billing cycle.

## Rollout
Phased: 10% of accounts, then 50%, then all, over three weeks.

## Open questions
- Should alerts also go to Slack? Owner: Ravi, decision by 1 April.
