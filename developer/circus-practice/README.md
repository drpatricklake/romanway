# Optional Codex practice

The 1 and 2 January 2027 owner decisions for Issue #22 §5.5 cover 123 items. Each set opens in the full Codex once its article is chiseled and its own guided notes are complete. Articles 31 and 32 each offer three optional sets alongside existing Circus links. Only those training links carry the first-submission notice.

| Set | Lesson | Codex article index | Focus | Items |
| --- | --- | --- | --- | --- |
| A | XXII | 27 | Interrogative pronouns and adjectives, including quis and quī | 11 |
| B | XXXIII | 19 | Positive adverbs, including magnopere | 10 |
| C | XXXIII | 20 | Comparative and superlative adverbs | 10 |
| D | XXXVII | 29 | Direct reflexives, intensives and possession | 10 |
| E | XL | 21 | Location, destination and source | 9 |
| F | XLI | 28 | Indefinite pronouns and adjectives | 12 |
| G | XVIII | 31 | Active voice and commands | 10 |
| H | XVIII | 32 | Perfect active system | 10 |
| I | XIX | 31 | Passive voice | 10 |
| J | XIX | 32 | Perfect passive system | 10 |
| K | XXV | 31 | Third conjugation in -iō, including caperis | 11 |
| L | XXV | 32 | Perfect stems in context | 10 |

## Content and behavior

The build reads `review.json` and omits editorial notes. Preserve item IDs when revising a set. Set C opens the same irregular adverb table as Lesson XXXIII. The indirect reflexive is introduced in XXXIX. All nine XL forms appear once, with the camp included in E08 so it works on retry.

Check uses the course macron setting except for E02 (hīc), F10 (quōque), I02–I03 (mitteris and mittēris) and L09–L10 (cecidī and cecīdī, including final ī). L05 accepts fūgērunt and fūgēre. In lenient mode it also accepts fugerunt, but excludes the infinitive fugere. F08 and F11 accept both spellings listed in the lesson. Retry includes only missed forms and preserves input with a macron error for editing.

The answers exist only in the view. These sets have no lesson tabs or Circus training records. Lesson XXXVI keeps all six runs including Drill IV (`l36F`). Existing translation exercises remain in XXXVII and XL.

## Verification

Run `python developer/build.py` and `node developer/tests/codex-practice.test.mjs` in each edition. The browser suite checks the lesson boundaries, the 71 original Circus tabs, 31 training links, all twelve optional sets, alternate spellings, strict and lenient retries, and compares the student record before and after each set.
