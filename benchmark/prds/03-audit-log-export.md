# Audit log export

## Background
Security teams at enterprise customers ask for audit logs during vendor reviews. 9 of the 12 enterprise deals lost in H1 named the missing audit export in the loss notes.

## Target users
Security and compliance admins on the Enterprise plan.

## Requirements
- Admins can export audit events for any date range as CSV or JSON.
- Each event records who did what, when, and from which IP address.
- Events cover logins, role changes, exports, etc.
- Exports are available in real-time.
- Audit events are kept for 30 days.
- Any admin can export the log.
- The export job must be robust.
- Large exports obviously need to run in the background, with an email when the file is ready.
- Admins can send events to their SIEM tool over a webhook.

## Success metrics
- Fewer security review escalations.
- 80% of Enterprise accounts export at least once in the first 90 days.

## Non-goals
- Streaming events to SIEM tools.
- Editing or deleting audit events.

## Risks
- Exports contain IP addresses, which count as personal data in some regions. Mitigation: legal review before beta, owner Sam.

## Rollout
Beta behind a feature flag for 10 Enterprise accounts, then general release.

## Open questions
- The file format for very large ranges will be decided later.
