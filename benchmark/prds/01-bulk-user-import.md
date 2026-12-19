# Bulk user import from CSV

## Problem
Admins add new staff one at a time. 31% of onboarding tickets last quarter were about adding users (support ticket tags, Q3).

## Who it's for
Workspace admins at accounts with 50 to 20,000 seats.

## Goals
- Make onboarding easier for admins.
- Cut the time to add 100 users from about 50 minutes to under 5 minutes.

## Requirements
1. The admin uploads a CSV with name, email and role. Customers want to import from spreadsheets they already have.
2. Import should be fast.
3. Show a preview of the first 20 rows before anything is saved.
4. Duplicate emails are handled as needed.
5. The file can have up to 5,000 rows.
6. If the role column is blank, the user gets the default Member role.
7. Each imported user gets a welcome email straight away.
8. Label each column clearly in the downloadable template.

## Success metrics
- Median time to add 100 users, from upload to the last invite sent: under 5 minutes by the end of Q2.

## Non-goals
- Sync with identity providers (SCIM).
- Sending welcome emails.

## Risks
- An admin uploads the wrong file and invites hundreds of people. Mitigation: TBD.

## Rollout
Beta for 20 accounts in March, then all accounts in April.
