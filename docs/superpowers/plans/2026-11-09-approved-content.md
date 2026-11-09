# Approved Radar content update Implementation Plan

> Execute inline; approved scope is the Google review sheet and the user's final approval in this chat.

**Goal:** Publish U1–U5 with final U2.6/U4/U5 wording and document the approval process.
**Architecture:** Patch source data while preserving local changes. Apply the same narrow changes to the current public release; keep unrelated local work out of deployment.
**Tech Stack:** Static JS/CSS and GitHub Pages.
**Spec:** reviews/2026-11-09.html plus the final cards in this chat; Google sheet 1oa-QubX3hyzqpLXZiq3uiNLHn35OBPaO5c-piu8AQlo.

## Constraints
Only U1–U5 approved; U6 stays research-only, A2/R1 have no separate approval. No comparison route or Kontur categories in public output. Preserve all prior reviews. Preserve existing event content.

## Tasks
- [x] Fix signed growth rendering: reproduce negative-width failure, render positive and negative values from a common zero, verify positive/negative/zero fixtures.
- [x] Update src/data/kontur.js and src/data/competitors.js: nine-month metrics and approved text, two new events, references and content dates. Document process in docs/UPDATE_REVIEW_PROCESS.md and link from AGENTS.md and both page methods. Record approval snapshot.
- [x] Run build:pages, syntax and focused regression checks. Build public release from the current public tree plus only these edits. Verify changed files, publish atomically, wait for Pages success, check rendered content.

## Review focus
Negative growth stays visible; no mixing H1 and 9 months; full approved text is used; old events and user local changes survive; only ready public artifacts are published.

Validation: build:pages passed; 27 tests passed; prepared-release browser checks passed; three live pages returned HTTP 200 with approved content; independent release review found no actionable issues. Public commit e6226bb; Pages run 42609906722 succeeded.
