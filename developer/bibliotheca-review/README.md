# Bibliothēca B1–B2: 55-reading editorial staging

**Not release-ready.** This branch contains editorial data and a structural validator, not an activated application change. Follow [Issue #22](../../issues/22). It is based on `fix/restore-forum-assets`. The canonical build remains unchanged; do not merge or deploy this work to production.

The [current 55-reading order](phase-h-chronology.md) adds [Regulus](phase-h-regulus.json) to the earlier 54-reading snapshot. Use `node phase-h-preflight.mjs` here for the combined draft. Earlier phase counts describe their original evidence.

## Latest author review · Phase I

Start with the [December 17 handoff](phase-i-editorial.md) and [revised stories, questions, answer keys and glosses](phase-i-editorial.json). Use this snapshot for the 55 readings, 536 Latin lines, 622 questions and 1,192 glosses. Earlier phase files remain available for provenance. Run `node phase-i-check.mjs` here before importing. Use the [integration report](phase-i-integration-results.md) and [browser tests](phase-i-browser.mjs) to reproduce the pre-integration baseline. The tests use synthetic students. Keep the earlier papers for historical work.

## Source and approved decisions

- English titles; scholarly introductions in the author's voice; preserve literary diction when a useful expression warrants a gloss. Prefer vocabulary assigned by the unlock lesson or already encountered in annotated textbook readings.
- Homeric order: Hector VI (rs7), Achilles VII (rs8), Ulysses VIII (rs6).
- Replace rs21 with The Poppy Heads at Gabii and rs25 with Cloelia and the Etruscan King. Add Cincinnatus (XXVI, rs26) and Titus Manlius Torquatus (XXIX, proposed stable ID rs-manlius). Move rs29 (Gauls and Geese) to XXVII; retain Marcus Curtius at XXVIII.
- Preserve the user-approved Faustulus conclusion verbatim; Numa uses multa verba habēbat; retain rapere in Shield; annotate noceō + dative in Gabii; retain vestem suam super corpus rēgis posuit in Darius; preserve Sī edere nōlunt, bibant! in Sacred Chickens. Gate I identifies Allecto and uses the author-approved introduction including the linked Vergilian wordplay, with “unwittingly steals the intended bride of another man.”
- The source workbook is https://docs.google.com/spreadsheets/d/1WjdY2a_GWgqAG-8GlrJDQcj7HTExWzUNCXZQpgIUF2U/edit (both tabs). The machine form inventory is macron-insensitive, uses possible candidates rather than contextual determinations, and does not yet include all Volume I prior annotated encounters.

## Current deliverables

- `working-corpus.json`: all 54 draft narratives, identifiers, proposed unlocks, and source labels; no claim that every reading is philologically approved.
- `token-audit.csv`: one row per occurrence, candidate morphology and formal vocabulary status. Unresolved candidates include proper names, contracted genitives (fīlius), irregular forms and dictionary limitations. They are not automatically glosses.
- `contextual-assessment-drafts.json`: eight line-anchored contextual annotation and assessment drafts, 80 questions total.
- `assessment-status.json`: coverage tracker.
- `validate.mjs`: validate count, IDs, chronology, token rows and linked question evidence. `node developer/bibliotheca-review/validate.mjs --release` deliberately rejects incomplete editorial data.

## Canonical implementation / acceptance criteria

1. Complete manual token disambiguation, grammar prerequisites, macrons, source fidelity, and glossary pruning against both volume lists and previously annotated core readings. Verify proper names and morphology in context; never use suffix resemblance as the graded key.
2. Assemble author-approved introductions, token-keyed glosses (compatible with readingCard/glossFor) and lineGloss, q arrays, source records (AUTHORS/WORKS attribution), passage data and source labels for all 54. Keep existing questions whenever valid; replace affected keys, distractors and line references; test translations against the new passage. No generated candidate enters the assessment key without contextual adjudication.
3. Build through `developer/build.py`, not the generated HTML. Add a source transformation after the audited NLE layer or explicitly reconcile its preconditions. Keep LADDER, READINGS, NLESETS and the Gate definitions synchronized. The Gate records are captured inside their own closure; updating LADDER alone is insufficient. Preserve the Gate narrative perspective, Via requirements, and rewards. Keep both Classroom and Forum modes.
4. Use approved Bibliothēca-specific reset or version migration only for changed assessment/translation content; preserve accounts, personas, wallet, purchases, other curricular progress and already earned reward bookkeeping. Test legacy saved state, no duplicate payout, exact unlock after core work, all four Forum modes and all three Classroom instructor modes. Verify same-lesson gate and optional reading do not deadlock each other.
5. Require reproducible build, asset and Classroom pilot workflows, Forum mobile/browser checks, assessment consistency and owner approval before any merge or production deployment.

No application activation or regression claim is made in this staging branch.
