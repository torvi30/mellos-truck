# ADR 007: Mandatory Git Co-Authorship

## Date: 2026-10-24
## Status: Accepted

## Context
Development on this repository is executed in close collaboration between AI pair-programming assistants and core project maintainers. To ensure accurate contribution attribution, complete activity tracking on GitHub, and shared ownership across all development milestones, a uniform commit attribution standard is required.

## Decision
Every Git commit created in this repository MUST include `jsdnlb` as a Co-Author using the standard GitHub Git trailer:

```text
Co-authored-by: Daniel Buitrago <17171887+jsdnlb@users.noreply.github.com>
```

All human developers and AI coding agents MUST append this trailer to every commit message.

## Consequences
- **Positive:** Guarantees transparent project governance and consistent contribution recognition on GitHub.
- **Operational Requirement:** Automated scripts, Git workflows, and AI agent instructions must include this trailer without exception.
