# Optional Codex practice

The 1 January 2027 owner decisions for Issue #22 §5.5 cover 62 items. The full Codex opens each set from its own article after the corresponding guided notes are complete.

| Set | Lesson | Codex article index | Focus | Items |
| --- | --- | --- | --- | --- |
| A | XXII | 27 | Interrogative pronouns and adjectives, including quis and quī | 11 |
| B | XXXIII | 19 | Positive adverbs, including magnopere | 10 |
| C | XXXIII | 20 | Comparative and superlative adverbs | 10 |
| D | XXXVII | 29 | Direct reflexives, intensives and possession | 10 |
| E | XL | 21 | Location, destination and source | 9 |
| F | XLI | 28 | Indefinite pronouns and adjectives | 12 |

## Content and behavior

The build reads `review.json` and omits editorial notes. Preserve item IDs when revising a set. Set C opens the same irregular adverb table as Lesson XXXIII. The indirect reflexive is introduced in XXXIX. All nine XL forms appear once, with the camp included in E08 so it works on retry.

Check uses the course macron setting except for E02 (hīc) and F10 (quōque), where vowel length changes the word. F08 and F11 accept both spellings listed in the lesson. Retry includes only missed forms and preserves input with a macron error for editing.

The answers exist only in the view. These sets have no lesson tabs or Circus training records. Lesson XXXVI keeps all six runs including Drill IV (`l36F`). Existing translation exercises remain in XXXVII and XL.

## Verification

Run `python developer/build.py` and `node developer/tests/codex-practice.test.mjs` in each edition. The browser suite checks the lesson boundaries, the 71 original Circus tabs, 31 training links, all six optional sets, alternate spellings, strict and lenient retries, and compares the student record before and after each set.
