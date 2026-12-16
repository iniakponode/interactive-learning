# Student access: verification and rollout

This patch coordinates `firestore.rules` with the instructor dashboard. Non-admin
roster reads ask for one assigned course at a time; Firestore enforces that course
constraint. Admins retain the full roster. A credential shared across courses is
still readable by staff assigned to one of those courses. Firestore returns whole
documents; this patch does not turn those shared records into a field-level view.
An account-wide reset, revocation or deletion requires authority over every
affected course, in addition to the existing role permissions. No credential
migration, grade change, Cloudflare deployment or paid service is needed.

## Local checks

From the repository root, using Node 22 or newer and Java 21:

```sh
npm install --prefix tests/firestore
tests/firestore/node_modules/.bin/firebase emulators:exec --only firestore --project demo-portal-privacy "node --test tests/firestore/credential-scope.test.mjs"
node tests/firestore/instructor-scope.test.cjs
node --test workers/worker.test.mjs functions/grading.test.cjs
```

The project ID is a Firebase demo. The test exits if an emulator was not
configured. The fixtures contain no real student information. The dashboard DOM
test uses a stub; it does not replace a browser smoke test against the demo server.

## Rollout

1. Check the intended Firebase project and save its current rules version. Confirm
   the standalone dashboard comes from the same branch as these rules.
2. In a test environment, check the instructor dashboard with two dummy courses.
   A lecturer and TA should each see their own course's roster. Check an admin
   can still see both, and that an enrolled learner can access their own course.
3. In a quiet window, publish rules and dashboard together. If the two releases
   cannot be simultaneous, publish the restrictive rules first: old staff tabs may
   fail to load the roster until the updated dashboard is available and refreshed.
4. Verify the new rules revision and served dashboard, and confirm with synthetic
   staff accounts before widening access. Existing grades and exports should not
   be modified during the check.
5. If the dashboard fails, keep restrictive rules in place and pause staff roster
   use while correcting the dashboard. Don't restore the old collection-wide
   listing permission as a convenience rollback.

Separately, confirm that any Firebase service-account key previously stored as a
plain-text Worker variable is no longer enabled. Check its status in Google Cloud
IAM without copying the key. If still enabled, validate the replacement secret
and healthy Worker traffic before disabling the previous key.
