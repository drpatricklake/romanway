# Tabernae Expansion I · Release review

14 December 2026 · Release review

## Release outcome

[Forum #47](https://github.com/drpatricklake/romanway/pull/47) shipped first at `610a99a`. Commit `3d24674` updated two tests for the Tabernae manifest and image loading without changing the reviewed runtime. [Classroom #46](https://github.com/drpatricklake/romanway/pull/46) followed at `fd6e770` after the owner verified Google sign-in. Both deployments succeeded. The owner confirmed the [device and Safari checks](../tabernae-master-catalogue.md#verification).

## Original pre-release decision

Proceed to separate pull request reviews for Classroom and Forum. Keep production on hold until the hosted checks and release authorization are complete. The earlier implementation packages at 6b99538 and 63a1f42 are superseded.

| Candidate | Target at review | Local commit |
|---|---|---|
| Classroom | main · 245f5b9 | 14de862 |
| Forum | public-practice · 7d85f1a | e0a73f3 |

Both targets matched GitHub at review. The catalogue is a separate update to draft [#45](https://github.com/drpatricklake/romanway/pull/45), based on db91055. Keep the 54-reading editorial work in [#44](https://github.com/drpatricklake/romanway/pull/44) separate. The release implements the 15 approved entries in [#22](https://github.com/drpatricklake/romanway/issues/22).

## Corrected during review

Historical cuisine submissions shared an identifier with the house worksheet. With two correct cuisine answers and no house answers, Classroom displayed 2/15 under the house and Forum displayed 2/33. Both incorrectly marked the house submitted. The earlier Glirarium check preserved access but missed this reporting error.

Following the owner’s decision, the revised applications separate the recorded results by field, keep the source submission in w182.priorCuisine and retain the old puzzle values in w182.priorCuisineAnswers. House work stays under XVIII.1. An existing XVIII.2 submission takes precedence. A correct historical clue continues to unlock Glirarium even if the retained XVIII.2 grade is lower. The conversion does not submit another attempt, award currency or change identity. The instructor view normalizes its own copy. There is no bulk rewrite of learner records.

The same upgrade example now shows an unstarted house and a 2/15 puzzle in each edition. The regression suite covers combined work, incomplete records, prefilled cells, grade precedence, repeat restores and the teacher view. Unknown or incomplete historical result formats are left intact for individual review. Review a disputed assignment against the archived submission before changing credit.

## Release order and conflicts

1. Keep [#43](https://github.com/drpatricklake/romanway/pull/43) and Classroom coordinated. Both touch developer/build.py and index.html. A local trial at fa3b3c5 ran the reading and Tablīnum changes first, then Tabernae last. Regenerate index.html from the combined sources. Keep both sets of UI tests. Recheck the actual merge result when the first change lands.
2. Review Forum independently against public-practice. Run the ordinary public build with the classroom pilot variable absent. Confirm that the package has no functions and blocks network connections. Check saved progress in the same browser profile and origin as the previous build.
3. Review Classroom against main. Its only rules change adds choice to the permitted Circus assignment values. The GitHub workflow for main can publish Firestore rules automatically after a qualifying push. Coordinate the app and rules release. Verify the rules before enabling learner choice. Existing individual assignments take priority.
4. Before authorizing production, check hosted Google sign-in, sign-out and resume with nonproduction teacher and learner accounts. Verify the migrated submissions, one payment, a scarf and a room transfer on a second physical device. Confirm actual target browsers, including mobile Safari, retain the correct inventory. Confirm the project’s artwork permissions for distribution. Local emulation cannot establish those results.

## Recovery

If a balance changes twice, another account sees work, the house grade is misattributed or the app fails to restore, pause rollout. Keep the affected save and revision metadata private. Restore each edition’s previous application and assets together. Keep the compatible Classroom rules until classes using choice have a supported setting. Earlier clients cannot display these purchases or reliably interpret the separated worksheets. An application rollback cannot undo saved data changes. Preserve the archived originals and reconcile affected records individually.
