# Phase H: canonical integration and regression handoff

Status: editorial candidate package staged; structural preflight passed against repository blobs. **Not release-ready.** No application build, activation, migration, browser test, merge, or deployment performed.

## Reading order at steps 25–29

Use the integration manifest and introduction register for the editorial sequence. Join earlier evidence by stable ID, since the pinned Phase E and F files retain their original order. The lesson numbers below are the existing unlocks.

| Step | Reading | Historical setting | Lesson |
|---|---|---|---|
| 25 | The Rings of Cannae (`rs34`) | 216 BC and its aftermath | XXXIV |
| 26 | The Women and the Oppian Law (`rs37`) | Enacted in 215 BC, debated and repealed in 195 BC (Livy 34.1–8) | XXXVII |
| 27 | Hannibal and Scipio at Ephesus (`rs36`) | Reported meeting around 193 BC (Livy 35.14) | XXXVI |
| 28 | Cato and the Fig (`rs35`) | Shortly before the Third Punic War (Pliny, Natural History 15.74–75) | XXXV |
| 29 | Carthage Falls, as a Mother Tells It (`gt36`) | 146 BC | XXXVI |

Before activation, decide whether to align unlocks with reading order. Moving the Oppian Law to XXXV requires a fresh vocabulary, grammar and assessment review. Moving the Gate to XXXVII would also require approval of changes to Via progression. Preserve earned access and use stable IDs for saved work.

## Inputs and procedure

1. Read Issue #22, this directory's README, the Phase E corpus, F consolidated validation, G assessment inventory and five reviewed candidate files, translation audit, and H integration manifest. The manifest resolves every reading ID to its current lesson, text, source label, introduction, positional annotations, and question set.
2. Run `node developer/bibliotheca-review/phase-h-preflight.mjs` from the checkout. The read-only validator verifies Git blob pins and structural consistency. `--release` must currently fail. The Node wrapper passed structural checks and blocked release as expected.
3. Before activation: obtain approval of the author revisions for steps 16–19 and the 35 remaining drafts, reconcile eight flagged historical/etymology items, independently adjudicate every retained/revised assessment's key, distractors, explanation and grammar prerequisite against the actual textbook evidence, including Phase D residuals and same-lesson Gate exclusions. Review every annotation semantically. Do not convert first-pass candidate labels into final approvals.
4. Translation currently records learner completion, not semantic grading. Preserve that behavior. The 16 changed-line references are editorial only. The other 504 reference translations have not been written; a full reference bank or automatic grading requires explicit scope and separate validation.

## Implementation specification (Codex)

- Add a canonical transformation invoked by `developer/build.py` after the audited NLE layer, coordinating the Bibliothēca options transformation and later Forum overrides. Never hand-edit generated index.html. Assert the expected source anchors and reject schema drift or incomplete approvals. Build from the pinned baseline; require a clean second build and diff equality.
- Synchronize LADDER, READINGS, NLESETS, the Gate definitions within their closure, source records and title/lesson/unlock metadata. Use the approved Phase E lines verbatim. Keep all 54 IDs and chronology (including rs26 and rs-manlius), 10 Gates, 10 items each, and 7/10 threshold; verify existing gate identifiers, Via requirements and rewards unchanged. Do not replace unrelated core-text readings.
- Convert positional gloss spans to safe escaped rendered data. Extend readingCard/glossFor if necessary to distinguish identical spellings by occurrence. Phrase help should be available for its entire span; conditional fallback must not be mistaken for ordinary visible gloss. Verify punctuation, macrons, enclitics, repeated forms, phrase ranges, keyboard focus, help toggling and mobile touch. Display approved intro and correct source attribution; no draft intro in released learner mode.
- Map MC candidate data to canonical q format and existing deterministic answer shuffle only after adjudication. Keep evidence line anchors and explanatory feedback; do not let gloss availability authorize morphology testing. Gate prerequisite is prior lessons, not optional scroll or same-lesson core work. Ensure MC feedback cannot expose unrelated keys. Preserve existing score and completion records.
- Design explicit versioned old-attempt handling per reading: original answers and earned credit remain interpretable in the old version; no silent reinterpretation of index-based answers. New attempt uses the new version only after owner-approved policy. Do not alter persona, inventory, currency, purchased items, unrelated lesson/module progress, submitted translation, saved task settings, or paid/earned reward ledger. No broad reset. Preserve Classroom roles and cloud isolation, Forum local saves and absence of Classroom access. Migration must be idempotent and reversible or leave original data immutable.

## Regression acceptance matrix — all pending
| Test | Required outcome |
|---|---|
| Canonical build twice | Deterministic generated output; no unapproved files or data mutation |
| Corpus audit | 54 readings, 520 lines, 5150 token occurrences, all source labels and approved introductions; 1081 candidate annotation spans reviewed |
| Assessment audit | 612 candidate items reconciled; each four distinct options, one correct key, valid passage anchor and eligible curricular target; all 100 Gate questions and 7/10 pass boundary |
| Lesson access | Previous/core work requirements respected; optional reading and Gate cannot deadlock; moved readings at correct lessons; legacy completed items remain accessible |
| Forum modes | Reading-only, translation, MC, both; task choice persists; reading-only no new reward; no accidental cloud requests |
| Classroom modes | Instructor assigns translation, MC or both; students cannot override role; existing submitted work and completion preserved |
| Annotation UI | Correct occurrence and phrase help, conditional rules, punctuation/macrons; no visible duplicate notes; mobile/keyboard support |
| Legacy state | Fresh and returning accounts/devices; old question order/count changes; unfinished/finished translations; old MC answers remain interpretable; no automatic regrade |
| Rewards | Gate pass/fail, first completion, daily limit, mode switching, reload and repeat migration; no duplicate credits, no loss of already earned credit |
| Wider app | Run existing asset, Classroom pilot, registration, persona/inventory and Forum regressions; test mobile and desktop; no unrelated changes |
| Release | Record command output, build commit and screenshots/test evidence, resolve failures and obtain author approval before merging/deploying |

No browser result or release-readiness claim may be inferred from the structural preflight. Keep draft PR #44 unmerged.
