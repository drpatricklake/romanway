# Classroom and Forum integration

14 December 2026 · Archived preparation notes. The subsequent approval and completed local builds are recorded in the [master catalogue](../tabernae-master-catalogue.md).

The 15 proposed IDs and English keys passed collision checks against the two current markets and companion lists. The two applications still contain **zero** Expansion I entries. No production IDs have been reserved. [Draft #45](https://github.com/drpatricklake/romanway/pull/45) remains documentation only. Keep separate implementation changes for [Classroom](https://github.com/drpatricklake/romanway/tree/245f5b9f236091d0c8a82c05289c0cd8a33cd6e7) and [Forum](https://github.com/drpatricklake/romanway/tree/7d85f1a33006d41079cfe34051e1842df1bad6b5). Both hashes matched their branch tips when checked.

## Decisions before wiring the purchases

1. **Topic gates.** Use each edition’s live completion function for XVIII (sponge, garum), XXIX (multitool), XXXII (chickens), XXXVI (tablet, strigil), XLIV (dodecahedron) and LII (cosmetic). These are recommended mappings. Confirm those topic-to-lesson choices, particularly technology in XXIX. The approved XXII mouthwash gate stands.
2. **Prior membership.** Preserve explicit teacher assignments and stored choices. Treat a calculated fallback as a display default. Offer enrollment before purchase if there is no evidence of membership. Confirm how to grandfather earlier automatic colors. Do not revoke purchases on faction change.
3. **Puzzle history.** Present the puzzle once in XVIII.2 and restore the house exercise on XVIII.1. Preserve the two saved worksheet records, grades and paid flags. Approve the proposed treatment of older ungraded responses before modifying the worksheet builder.
4. **Editorial sign-off.** Review the singular scarf labels and the retained working name *Dōdecaedrum* in the [source review](review.md). The labeled amphora is available. No new illustration is required for these 15 cards.

## What to import

- [market.json](market.json) contains the normal D.items fields and LATN dictionary. Append after CWH additions. Check the proposed identifiers and English family keys at build time against both branches. The existing five categories remain. Ten additions are Prop and five are Accessory. No new companion is sold. An empty style avoids repeating the scarf color already present in the English name.
- [bindings.json](bindings.json) supplies the separate gate and rendering data. The SH and AT entries treat each transparent PNG as a one-cell sheet in the rehearsal. The paths starting with art/ are relative to the extracted handoff. Other scene, view and wearable filenames are relative to art/. [artwork.json](artwork.json) lists all 64 SHA-256 digests. Use the packaged source art in the ZIP. The existing app supplies poses, backgrounds outside this expansion, and the donkey sprite. The packaged comp.webp is a reference copy. Reuse cp_vesta-donkey in the app.
- Both builds start from 931e0d7. Add a reproducible transformation at the end of each developer/build.py after edition-specific rewrites. In Forum, account for apply-forum-home.py and apply-forum-audit.py. Retest each build twice in a disposable checkout. Register final asset routes, hashes and dimensions through assets/manifest.json, scripts/apply-assets.py and scripts/verify-assets.py. The verifier enforces the exact existing 28-sheet set. Preserve those sheets and put the expansion in its own validated group. Check both packaging scripts and route availability after their build steps.
- Bind shop images through AT and SH with accessible descriptions beside decorative sp() output. Use the garment and pose data in the selected edition. Never copy the prototype’s sample learner, progress toggles, balance editor, membership stub, storage key or permanently owned inventory into an application.

## Required behavior

| Condition | Source and handling |
|---|---|
| General | Check ownership first. Use one eligibility function for card, lock explanation and purchase. Never derive a grant from display order. For ordinary lesson gates use done(i.n) and honor old completions. Forum retains its reading acknowledgment. |
| Arena | A recorded positive S.arena.w suffices. Ignore Circus, baseline, payout and streak. The cup and scarves use n = 1 only for ordering in the test. Suppress misleading Lesson I links. |
| Glirarium | Read w182 and w183 with missing-record guards for S.ws[id].sub.res.fn2.state equal to ok. Set a durable earned flag before retry overwrites evidence and on restore of an old correct result. The rehearsal calls retain explicitly. Wire it to submission and migration. An unrelated correct answer, submission, lesson score or raw x18z1 entry alone is insufficient. |
| Scarves | Classroom reads a verified assignment or a permitted learner choice. Forum reads a saved local choice. The pilot-core.js faction helper and __pilotFaction may infer colors. Avoid granting from those alone. Validate permitted writes against existing teacher authority. |
| Note and interaction | Keep escaped plain notes before purchase. Classroom uses inline notes. Forum uses About this item. Put optional controls outside the escaped note. LAL7 is a later XXXVIII example. Show the adapted tablet translation at once and the grammar after XLVI. A milk vessel requires both poppaeanum and vesta-donkey in S.av.owned. |
| Currency | Use the active edition’s __fc.coinsOn() and balance. Check again at confirmation. Keep the live purchase behind one transaction boundary for debit and ownership. Preserve existing av-buy evidence and the Classroom pilot listener. Keep S.forum.owned and its legacy forum-buy path separate. |

## Integration order

1. **Shared state and storage.** Add a purchase helper within the currency module that commits the debit and S.av.owned[id] together, once, under the existing persistence mechanism. The current __fc.spend persists a debit first. The rehearsal models a single save with test data. Production must also resolve competing tabs, conflicting revisions, interrupted writes and pending saves. Retry a save of the same snapshot without paying again. Do not overwrite another account or an unresolved remote version. Preserve legacy equipment and prices.
2. **Arca and display.** Extend Forum’s __householdArca in the Ātrium. Expose the equivalent possessions view in Classroom using the same ownership data. A purchase begins stored. A proposed S.av.placements map holds owned ID to eligible room only. A missing key means stored unless the ID is already equipped. Moving clears any other location. S.av.worn.neck and hand are proposed equipment slots. Preserve S.av.worn.Prop, Companion and unrelated wardrobe slots. Enforce eligibility in all actions, including direct calls and restored data. Replace generic Equip buttons for display props with placement controls. Keep items inspectable in Arca while a scene is unavailable.
3. **First vertical test.** Start with the XXII mouthwash. Complete the full purchase, placement, sparkle with reduced-motion alternative, return, restore and later sentence link in both editions. Then add sponge, garum, cup, cosmetic and strigil. Retain the existing C29 scene and XLVII goods. The merchant, Arena and travel views require separate wiring. The five illustrations cover three existing room types and two future concepts. Do not expose unavailable destinations.
4. **History and wearables.** Add the jar once the puzzle migration is safe. Follow with the tablet and four scarves. Connect neck and hand fitting to WD.items, WSLOT, WLABEL, both renderers and their layer order. The [neck](scarf-fit.json) and [hand](strigil-fit.json) studies use the 352 × 432 pose canvas. For scarves read a 420 × 597 rectangle at offset (104,14) in each 627 square, two columns. For the strigil use the lower left bath cell, pivot (156,1100) in sheet coordinates, and restore the original fingers over the handle. Check the hunter’s braid, mantles, emblems, all stages, portrait, bust, wardrobe and scene.
5. **Object views.** Keep the chickens separate from the tutēla. Show three cosmetic poses. Use the approved open dining tool and the two folding illustrations, excluding the superseded original. Offer the 24 dodecahedron views at 15-degree steps with buttons, keyboard, touch and static alternatives. Keep every effect cosmetic.

### Placement coordinates

Use the original background dimensions and render aligned overlays from the same top-left origin. Room boxes are left, top, right, bottom. For alternate positions, fit the visible source region of the 627 square icon into its destination box. The folded tablet region is [75,177,552,428] and the bottle region is [100,26,506,617]. Apply the same scale and crop to background, hit targets and layers. Thermae and Culīna remain future concepts.

## Verification and limits

Run from the extracted handoff with Node 22 or newer and two local checkouts. The [test](rehearse.mjs) pins both index files by SHA-256, writes disposable fixtures in the system temporary directory and removes those fixtures on exit. It uses each checkout’s developer/tests/harness.mjs and synthetic accounts. No credentials are required.

```sh
sha256sum -c SHA256SUMS
node rehearse.mjs /path/to/classroom /path/to/forum
```

[Rehearsal results](rehearsal.txt) cover candidate names, notes, asset paths, collision checks, market visibility across 18 calling IDs and two presentations, both graded worksheet records, simulated gates, disabled currency, insufficient funds, duplicate attempts, purchases totaling 462, one-location state, legacy prop preservation, a blocked local write followed by a retry, Classroom snapshot reapplication and Forum storage reload. The adapter simulates progress and enrollment and exercises placement state directly. It does not ship a renderer, a save migration, a membership UI or a production transaction helper. The temporary fixture’s legacy wear action is blocked for candidate items.

[Unmodified application results](baseline.txt) cover both asset checks, Classroom UI and Forum home and public-practice tests. Rerun those suites on each finished implementation. Test authenticated Classroom sign-out, account and class separation, teacher restrictions, failed cloud saves and two-device conflicts. Check Forum offline reload, supported backup and restore flows, storage protection and no learner-data requests. Verify existing scores, XP, grades and rewards remain unchanged. Test the final mobile and desktop builds, packaged files and visual layering before seeking release approval. No live account, merge, deployment or change to Bibliothēca is included.
