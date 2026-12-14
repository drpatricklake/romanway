# Tabernae Expansion I

Edit the source in this directory. Run `python developer/build.py` at the repository root to reproduce the checked-in application. The final transform runs after the pinned avatar and edition patches. It checks insertion points, item and asset keys, required illustrations, the number of entries and their total price.

- `market.json` contains the 15 ordinary shop records and the Latin names. Notes are plain text. Keep the edition’s existing presentation.
- `bindings.json` supplies gate types, artwork, rooms and object views. Coordinates are relative to the original room canvas. The two wearable fit tables use the 352 × 432 persona canvas. The merchant display additionally requires ownership of C29.
- `expansion.js` runs inside the avatar module. Ownership stays in `av.owned`. An item with no eligible placement or worn slot is stored in Arca. The dedicated slots are `neck` and `hand`. The existing Prop and Companion slots are independent.
- Purchases update the purse and inventory in one save. A failed local save can be retried without another purchase. A storage event reporting another tab’s changed possessions, coins or clue flag pauses saving in the outdated tab. The existing Classroom revision checks govern cloud conflicts. Browser storage does not provide a transaction across simultaneous tabs.
- The single boxed puzzle belongs to w183. Correct graded fn2 results in either w182 or w183 count, including on restore. The earned flag survives retries. Missing answer fields may resume from the older draft. On restore, recognized historical submissions are separated by stored field ID. The original submission and puzzle answers are retained in w182.priorCuisine and w182.priorCuisineAnswers. An existing w183 submission always wins. A combined form with only prefilled puzzle letters earns no separate puzzle submission. No resubmission or reward is triggered. Existing paid flags remain untouched.
- A teacher assignment takes priority. Classroom allows self-enrollment when the teacher selects Learner choice in the Circus settings. The accompanying Classroom rules change is required for saving this setting. Forum uses local enrollment. A calculated color alone does not qualify.

## Local checks

Run `node developer/tests/tabernae.test.mjs` from the repository root. To test the staged application, use the command for this edition below, install the locked developer test dependencies and run the browser test. It uses synthetic learners, intercepts browser requests locally and never signs in. Set CHROMIUM_PATH to a local Chromium executable or install Playwright Chromium. TABERNAE_SCREENSHOTS may point to an existing directory.

```sh
node scripts/build-public-practice.mjs
python scripts/verify-assets.py --deployment .vercel/output/static
cd developer/tests
npm ci
npm run test:tabernae-browser
```

Run the rest of the existing test suite with `npm test` from developer/tests, with the root dependencies and Java installed. Release review should include reopening offline, a storage quota failure and recovery in a separate browser profile.
