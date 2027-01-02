# Codex practice in the Circus

[Issue #22, §5.5](https://github.com/drpatricklake/romanway/issues/22) asks for a match by form and lesson. The full Codex has 49 grammar articles. Of the 71 training tabs across Lessons I–LVII, 29 supply 31 links in 20 articles. Two pairs of articles share a drill. The [map](../developer/codex-practice.json) lists the appendix index, lesson, original tab ID and student label for each link.

## Optional practice

Six more articles offer [62 optional practice items](../developer/circus-practice/README.md). Articles 19–21 cover adverbs and 27–29 cover pronouns. The Practice button opens an untimed set in the full Codex. These answers never count toward accuracy, lesson progress or race eligibility. This brings the total with practice to 26 of 49 articles.

## How a student reaches a training run

The full Codex stays readable throughout the course. Practice appears within a chiseled article when the student has completed the guided notes for the destination lesson. For example, finishing Lesson I opens present active practice. Lesson VIII adds passive forms and XLIII adds subjunctives. Until then, a short note names the lesson to complete. If some drills are already available, a single note identifies the next set of guided notes. The app checks the map, notes and available tabs again on activation. A missing match leaves the article readable without a shortcut. The small Codex dialog remains a reference during other work.

The button identifies the lesson, tab and scope of the whole exercise, including mixed forms. Opening it starts the standard timed training run or opens the student's result for review. An initial submission counts toward accuracy. Existing drafts, practice sets, lesson credit and scoring follow the normal Circus rules. No new exercise IDs, rewards, stakes or saved navigation fields are needed. A return link reopens the article and restores focus in the same search. Switching to another training tab ends that shortcut.

## First Declension bookmarklet

Copy the entire line in [circus-first-declension.txt](circus-first-declension.txt). In Safari, bookmark the RomanWay page, then edit the bookmark. Name it **Circus III A** and replace the address with the copied line, including `javascript:`. Save it. Use it while the home page or full Codex is open in Safari in either edition.

When the First Declension shortcut is available on the current page, the bookmarklet clicks it. Otherwise it follows the regular Spectācula and Circus menus to Lesson III and selects Drill A. It does not complete guided notes or submit answers. The normal timer and first-submission rules apply. A completed drill opens for review.

## Matched articles

| Article index | Subject | Circus lesson and drill | Scope |
|---|---|---|---|
| 10 | First declension | III A | Six cases in both numbers |
| 11 | Second declension | VI A | First and second declensions |
| 12 | Third declension | XV A, XVI A | Case forms with earlier declensions, then nouns and mixed phrases |
| 13, 14 | Fourth and fifth declensions | XXVIII A | Both declensions in one exercise |
| 16 | First- and second-declension adjectives | VII A, D | Phrase declension and agreement |
| 61 | Third-declension adjectives | XX A, B | Phrase declension and agreement |
| 17 | Comparison | XXXI B, XXXII B | Comparatives and superlatives, then irregular comparison |
| 18 | Numerals | XXXIV A, B | Writing and reading Roman numerals only |
| 22 | Demonstratives | XIII A | Demonstrative and noun together |
| 23, 24 | Identifying and intensive pronouns | XIV A | Shared phrases with īdem, ipse and iste |
| 25 | Personal pronouns | IX C | First and second person in context |
| 26 | Relative pronoun | XXI B | Relative forms only |
| 31 | Present system | I C, II drill, VIII A, XLIII A | Present active, active and passive indicative tables, present and imperfect subjunctive |
| 32 | Perfect system | XI A, XII C, XLV A | Active then both voices in six-tense synopses, perfect and pluperfect subjunctive |
| 33 | Participles | XXVI A | Present active, perfect passive and future active |
| 34 | Infinitives | XXXVIII A | Selected tenses and voices |
| 35 | Deponent verbs | XLIX C | Deponent and semi-deponent forms |
| 36 | Irregular verbs | IV A, XLVIII A | Sum and possum alongside regular verbs, later ferō and referō |

## Gaps and further work

The other 23 articles have no shortcut in this pass.

- **0–9, 15, 30** cover introductory concepts, case functions and overviews. Producing an ending alone does not test why a case is used.
- **37–44** cover syntax and verbal nouns. Conjugating a subjunctive does not test sequence of tense or choice of construction.
- **78–80** cover pronunciation. No matching Circus training tab was found.

The 42 other training tabs remain in their usual places. They include alternate or cumulative exercises (I B, III B, V C, VII B, VIII B, XI D, XII D, XIV B, XV B, XVI B, XX C, XXIII A, XXV A, XXVII A, XXVIII B–E, XXXI A, XXXII A, XLIII B, XLIV A, XLV B) and the 19 review tabs in XXXVI, XLII, XLVII and LII. The map favors a small number of direct choices per article. A student seeking only third-conjugation present forms in XVIII will find no dedicated tab there.

For review, first try a chiseled first declension, a partially chiseled present system and the shared fourth/fifth exercise. Confirm that a previous submission opens for review. For optional practice, try the Lesson XXXIII comparison table, retry E02 with a missing macron, and verify that no new attempts appear.

## Verification

Rebuild with `python developer/build.py`. Run `node developer/tests/codex-practice.test.mjs` with Playwright Chromium installed. The test uses simulated Classroom access or local Forum practice, checks every mapped article against an exercise prompt, and exercises navigation, unavailable targets, search, drafts and first submissions. Real account and device checks remain separate.
