# Custom roles

## Problem
Admins can only choose between Owner, Admin and Member. 23 of 40 enterprise admins we interviewed said Admin gives too much access.

## Who it's for
IT admins at accounts with more than 200 seats.

## Requirements
- Admins create a role by picking permissions from a list of 60.
- Roles can be copied from the built-in roles. We believe most admins will start from a built-in role.
- Admins can edit a custom role at any time. Changes apply at each user's next login.
- Admins can create a role with more permissions than their own.
- The permission list must be user-friendly.
- Deleting a role that is still assigned to users is handled somehow.
- Role changes are not logged in v1.

## Success metrics
- 30% of accounts over 200 seats create a custom role within 90 days.
- Reduce over-permissioned users.

## Non-goals
- Roles scoped to a single project.

## Risks
- Admins lock themselves out by removing their own admin permission.

## Rollout
Enterprise plan only, behind a feature flag.

## Open questions
- Pricing for custom roles is TBD.
