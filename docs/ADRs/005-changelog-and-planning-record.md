# ADR 005: Continuous Planning and Historical Record

## Date: 2026-10-24
## Status: Accepted

## Context
As the project grows into different verticals (restaurants, real estate), keeping track of what was built, why it was built, and what is pending becomes critical for both human developers and AI coding assistants.

## Decision
We will maintain a continuous historical record and living roadmap within the `project-plan-and-tasks.md` file (or a dedicated Changelog). Every major architectural shift, completed phase, or new feature plan MUST be logged there.

## Consequences
- Ensures that context is never lost.
- Allows AI agents to instantly understand the current state of the project upon reading the documentation folder.
- Enforces discipline in project management.