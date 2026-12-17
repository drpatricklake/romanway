# Bibliothēca · December 17 author review

Editorial snapshot based on 4fa79eb. The earlier phase files are evidence for the first review and remain intact. The two revised Drive copies contain the 536 lines and 1,192 annotations. Pages 74–80 in the PDF show selected assessment proposals with answer letters specific to that copy.

Use [the revised data](phase-i-editorial.json) for review. Run `node phase-i-check.mjs` from this directory. The draft does not feed either application.

- Join by reading ID. The step and reviewNumber preserve the author's references. The candidateId identifies the prior slot, even when a new question replaces its text. Never transfer student answers by slot. Version changed assessment and translation content before activation.
- Line, start and end are one-based, inclusive. Count words by runs of Unicode letters. Surface omits punctuation. Keep the complete line for display. Keep the R54 historical note separate from its translation.
- Context, On demand and Fallback retain the prior review conventions. Extra is proposed on-demand help. Revised indicates editorial change. Dictionary gives lexical help on a construction the student should interpret independently.
- The draft proposes questionOrder by earliest cited line, with background questions last. Choices and correctIndex travel together. Retain the app's option rotation and verify displayed keys before release. The source order alone remains heavily biased toward A.
- Each withhold triple names an entire gloss by line, start and end in this reading. Apply it to all ways of accessing that gloss, including the note, lookup history, accessibility labels and any open sheet. Hide parallel full-line translations during assessment. Preserve unrelated glosses. The rule includes partial quotations, direct giveaways and some repeated occurrences. Use the explicit list, not text replacement.
- For one locked response, restore its help with feedback. For the existing editable all-at-once quiz, the proposal is to combine restrictions for the open set until Check my answers. Reset on retry. Confirm this in both editions, including Gate screens. The checker exercises the policy on data only.
- Prior to integration, reconcile reference translations, source labels and version pins. Review the revised choices, explanations and sequence. Audit the shared word-forms.js generator separately. Lookup folds macrons, which does not establish correct display or grading across all exercises. Test both applications and saved attempts before release.
