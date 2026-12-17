# Bibliothēca · Classroom and Forum integration tests

**Release decision — hold PR #44.** The trial used synthetic records only. No deployed edition, repository branch, database, teacher assignment, or learner account changed.

## What ran

- Classroom main `c499c5b` and Forum public-practice `610a99a` each rebuilt from source with no tracked diff. Both passed asset verification, static staging, the local JavaScript regressions and Chromium browser suites. The Classroom Firestore suite passed on an isolated rerun. An earlier run failed on the Circus scoreboard list permission at rule 188. The later pass does not establish the cause. Browser and route tests were rerun with the required local Chromium path, server dependencies and static bundles available.
- Editorial source base `4fa79eb` plus the local [Phase I data](phase-i-editorial.json). The Phase H structural check and Phase I checks passed. Phase H still records earlier editorial and release holds. Its counts and approval notes reflect its own pinned inputs. The revised Phase I gloss total below comes from the later author review.
- [Browser fixture](phase-i-browser.mjs) runs the generated pages in Chromium 156 with synthetic logins, Classroom snapshot and restore hooks, and Forum device storage. External requests are blocked. The fixture loads 55 readings in memory, binds the ten Gate definitions and exercises the app's real reading cards, quiz rotation, scoring, lesson progress, assignments and rewards. It provides its own positional help, hides lookup history and model controls, and loads introductions as draft text. The fixture is separate from the shipping build. It does not establish that every help route, fallback condition, history view, flashcard, source attribution or introduction is ready for students.

## Results

| Check | Classroom | Forum |
| --- | --- | --- |
| Scroll mode renderings | 165 of 165 | 220 of 220 |
| Assigned reading access using simulated settings | 55 readings in all three modes | Four learner-selected modes |
| Revised Latin lines | 536 | 536 |
| Keys after option rotation | 622 of 622 | 622 of 622 |
| Gate thresholds | Ten failures at 6/10 and ten passes at 7/10 | Same |
| Glosses after submission | 1,192 | 1,192 |
| Fresh save and resume | Simulated cloud snapshot | Browser local storage |

All 28 examples of answer leakage were mapped. The 111 affected questions reference 128 gloss spans including repeats, yielding 125 distinct spans withheld across the quizzes. All returned on submission. The interactive sample checked help toggling, keyboard lookup, touch input, editable choices, feedback, retry and translation length. The two-scroll daily cap was simulated. Reading-only completion earned nothing. Repeating a paid quiz did not earn another reward. Fresh saves retained a draft, completion, task choice where applicable, purchases, avatar and unrelated notes. The rotated keys were A 146, B 164, C 148 and D 164. Structural key checks do not validate every Latin answer.

## Release blockers

1. **Unprotected upgrade.** All 52 existing readings have different questions, and six change length. With 52 completed, revision-stamped papers, the old quiz refresh archived all 52, cleared their active completion flags and reopened all ten passed Gates. With no stamps, it reset 17, retained 35 against different papers and reopened five Gates. A submitted Ides translation satisfied the translation flag for Porcia under the reused ID. Keep all original papers, answers, attempts, translation text, submission evidence and earned credit by version. Never infer a match from a position or regrade an unknown revision.
2. **Lesson progress.** The existing completion check temporarily fabricates completed quizzes without their revisions. The quiz refresh archives these temporary entries, filling the 100-entry archive even in a fresh fixture. Optional reading completion moved the progress measure for 34 lessons covering 47 revised entries. Classroom relies on that measure to open readings. Forum also checks core parts. The fixture made the temporary quizzes revision-aware. That removed the dependency and spurious archive entries in both editions. A pure core-progress calculation is preferable for release.
3. **Assignment reporting.** The existing teacher panel displayed “started” for a historical assignment when given only the current record and “completed” when given its original record. An empty quiz object alone can look started. Bind assignments to the assigned paper and task. Keep past completion and the new paper's status distinct. A submitted Gate quiz and a passed Gate are separate facts.
4. **Reward history.** A deliberately incomplete save with historical passes but missing Gate payments and monuments triggered 240 denarii in each edition. The trial held unverified payments through two synchronization attempts in both editions. The balance changed by zero and no Gate payment records were invented. This risk was reproduced only on synthetic saves. Retain Gate and reading ledgers, daily totals, monuments and coins together. Hold uncertain payments for reconciliation.
5. **Forum phone layout.** The task selector stretched to 394 pixels on 320- and 390-pixel screens across all 55 readings in the MC view. A fixture-only wrapping rule removed overflow on both widths. Classroom fit without that change.

## Preservation trial

A separate projection matched saved quizzes to their original revisions. It retained all 52 completed records and ten Gate passes in the complete case. A mixed case retained 51 submissions and a partial draft, with nine passes and one unsuccessful Gate. Two runs gave identical results. After reload, the prior submissions and the draft were recoverable, the failed Gate stayed open, and the old Ides text remained separate from Porcia. Payments stayed unchanged with a complete payment history. The test held all 52 unstamped papers for review without assuming a score. This trial uses the original papers in the fixture. A release needs a durable source for them and access to earlier work in both interfaces.

## Reproduction

Run each edition from its own checkout at the commits above. Install its pinned test dependencies and build with `python developer/build.py`. In this directory run `node phase-i-check.mjs`, then `node phase-i-browser.mjs /path/to/edition` and `PROBE_FIX=1 node phase-i-browser.mjs /path/to/edition`. Use `CHROMIUM_PATH` for the installed Chromium executable. A passing reproduction run means the expected failures were observed. Both runs separately test the preservation and payment safeguards. The second run also checks the trial progress and layout adjustments. Neither command writes to an edition checkout.

## Recommended next steps

Before release, implement and retest versioned assignments, migration, reward reconciliation and the reader in the canonical builds. Recheck moves between classes and devices, cloud conflicts, interrupted migrations, the previous-release client, and actual Safari and phone use. Complete the pending editorial checks and author approvals separately.
