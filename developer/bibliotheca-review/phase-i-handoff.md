# Bibliothēca review and regression handoff · 14 December 2026

Local integration candidate based on d4eccae (draft #44) and Issue #22. Keep the release hold. The generated learner page remains unchanged in Git. The switch below is for disposable review builds only. No student records or Firebase projects were used.

## Editorial changes

The original Phase H report is a pinned historical record. Its eight external references are resolved by the overlay in phase-i-edits.json. Item indices below start at zero. A line number links a question to its occasion in the reading. It does not prove an external fact.

| Item | Decision and evidence |
|---|---|
| gt17:8 | Ascanius. Livy 1.3 and Volume I, XI, Ara Pacis discussion. Leave his maternal lineage open. |
| gt24:8 | Tarquinius Superbus. Livy 2.9 and the introduction to the Horatius reading in XXIII. Ask about support for restoration. |
| gt24:9 | Field. Volume I, VI and Lewis and Short, ager and agricola. Identify agr- in the compound. |
| gt30:8 | A victory at ruinous cost. Plutarch, Pyrrhus 21 and lines 9–10. The remark belongs to Asculum. |
| gt30:9 | Link elephantīs to elephant. Etymonline, elephant. Reserve the Greek sense ivory for feedback. The passage supplies the Latin form. |
| gt42:9 | Sea robber. Lewis and Short, pīrāta, from πειρατής. Line 3 supplies ships and capture. No assumption of prior study of the pirate story in XLII. |
| gt45:8 | Inward and outward defenses. Caesar, Gallic War 7.72–74 and Volume II, XLIV, account of the relief force. Distinguish this from the civilian narrator’s evidence. |
| gt45:9 | Pale. Etymonline, pallid. Link the adjective to pallēre in line 11 without claiming direct derivation from the infinitive. |

Both corrected Style Review books were consulted as plain-text exports. The target list covers 168 grammar items after editing. It specifies the lesson teaching the target, not every word in the sentence. Each target must precede a Gate. For an optional scroll it can occur in the associated lesson. No prior optional scroll is a prerequisite. The original taught-lesson register groups the perfect system under XI, including pluperfect and future perfect. XI also explicitly teaches duration of time. The new XXXIV item asks about Hanno's objection to avoid repeating the final question. XLII tests the referent of sē, not the genitive of value. X tests passive movētur, not the ablative of cause taught in XVI.

The 26 revised items include the eight above. Six gloss strings were adjusted, plus the span in Priam's appeal in rs8. The V annotation for mē does not establish mihi in VII, so the help now includes Da mihi. The watchmen in LII are ordered to demolish houses. At Masada the soldiers initially *see* nobody alive. Seven survivors emerge. Repetitive questions about the toga, the Oppian law and the Tenth Legion now ask for different information.

The semantic review found and corrected specific issues. Checking the answer position and line reference does not certify that every distractor is unambiguous or that every unglossed word has been taught. No blanket author approval or exhaustive independent sign-off is recorded.

## What the switch changes

The canonical build applies the pinned E/F/G data after the NLE and edition overrides. The 54 readings share 520 lines, 5,150 positions, 1,081 non-overlapping spans, and 612 questions. This includes 10 Gates with 10 questions apiece. The original 52 readings had 604 questions. The 118 fixed questions outside the library stay separate. New IDs are rs26 and rs-manlius. New work on rs7, rs8, rs6 and rs29 uses lessons VI, VII, VIII and XXVII. Gate closure records and rendered passages share the same selection. Conditional support remains available before core completion and at Gates. Only 15 approved introductions enter this preview.

For review only, an existing answer, completion, stored translation, reading mark or paid entry selects the original set and passage. The original NLE reset is bypassed for those records. New work is tagged per reading. Retrying a legacy set keeps the original version. No existing record is bulk migrated. This tests one baseline-to-candidate transition. It is not a multi-version archive and must not be used to publish successive previews to real learners. Translation remains completion-based. No automatic translation grader was added.

## Reproduction

Use Node, Python, Java 21, Chromium, the pinned 931e0d7 Git object, and the two release commits below. Run npm ci at root and in developer/tests. Use an isolated checkout. The browser suite requires Playwright Chromium or a local executable configured for the tests.

```sh
python developer/build.py
git diff --exit-code -- index.html
cp index.html /tmp/bibliotheca-original.html
python developer/build.py --bibliotheca-review
sha256sum index.html > /tmp/bibliotheca.sha256
python developer/build.py --bibliotheca-review
sha256sum -c /tmp/bibliotheca.sha256
node scripts/build-public-practice.mjs
python scripts/verify-assets.py --deployment .vercel/output/static
node developer/tests/bibliotheca-review.test.mjs /tmp/bibliotheca-original.html
node developer/tests/bibliotheca-options.test.mjs
node developer/tests/bibliotheca-browser.test.mjs
node developer/tests/public-isolation.test.mjs
node developer/tests/public-browser.test.mjs
node developer/tests/lesson-checklist.test.mjs
npm run test:browser --prefix developer/tests
npm test --prefix developer/tests
python developer/bibliotheca-review/replay.py ../qa-classroom-new classroom
python developer/bibliotheca-review/replay.py ../qa-forum-new forum
python developer/build.py
git diff --exit-code -- index.html
```

The replay command makes detached worktrees and checks each original generated page before adding the overlay. The Classroom adapter accounts for main's earlier script entry point and instructor selector. The review branch is not a substitute for the release branches. Never merge its entire older application snapshot over either current edition.

## Release hold

Obtain the author's decisions on the 39 remaining introductions and on how a learner can start a new version of previously worked material. Retain the legacy record, completion and payment even if the author allows a new attempt. Complete the remaining contextual sign-off and rerun on exact final candidates. Hosted sign-in, cross-device cloud resume on a real test class, physical Safari and production deployment are unverified. Keep draft #44 and both production branches untouched until owner approval.

## Local test record

| Candidate | SHA-256 of review page | Result |
|---|---|---|
| Shared editorial branch d4eccae | 83fb77722ecc742a2bbf8b8ba969e390a6924ec1f472a32231fbb45213e44807 | Two equal builds. Default build subsequently matched the original page byte for byte. Full test suite, Firestore demo emulator and Chromium passed. |
| Classroom replay 245f5b9 | e6c825c6a1b880b18d68eec138b79991484fff21052a16e7128d389051f12d1a | Baseline reproduction, NLE, all 52 legacy sets, all new keys, three instructor modes, mock teacher and student browser paths, registration passed. |
| Forum replay 7d85f1a | 1d07dcd56f5a2df3c27a1bbd0e783301cdcfd61cb0829d5284ba597c93e5151d | Baseline reproduction, NLE, old saves, four modes, reward cap, static isolation and mobile browser passed. 54 same-origin GET requests in the wider browser test. |

Both editions passed 2,448 option checks each and every Gate boundary. The tests compared original question arrays and scores against synthetic completed and incomplete attempts. The Forum device test also covered translation drafts and paid flags across reload. The scroll browser test covered 390 and 1,280 px, phrase help by touch and keyboard, toggling, no overflow and retention of an answer and translation. The instructor tests use mocked identities. The emulator separately verified 42 rules checks, class isolation, private saves and resume, roster, assignment and discussion behavior. No actual account or device was migrated. Additional local tests passed for 57 lesson checklists, 218 figures, six worksheet PDFs, 216 persona stage renders and applicable footwear combinations.

The system Chromium launcher lacked its executable. Browser evidence used Chromium 141 with Playwright, including a locally installed headless binary. Negative Firestore tests intentionally elicit permission errors. The emulator script exited successfully. The release hold on the pinned H preflight is intentional. No page generated by the review switch should be pushed.
