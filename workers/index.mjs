import { banks, nlpLabs } from "./bank.mjs";
import portal from "../functions/portal.cjs";
import { firebaseTokenVerifier, serviceIdentity } from "./firebase-auth.mjs";
import { firestore, serverTimestamp } from "./firestore.mjs";
import { d1Visits } from "./visits.mjs";
import { createWorker } from "./http.mjs";

let identity, verify;

export default createWorker((env) => {
  identity ||= serviceIdentity(env.FIREBASE_SERVICE_ACCOUNT);
  if (identity.projectId !== env.FIREBASE_PROJECT_ID) throw new Error("Service account does not match Firebase project");
  verify ||= firebaseTokenVerifier(env.FIREBASE_PROJECT_ID);
  const db = firestore(env.FIREBASE_PROJECT_ID, identity.accessToken);
  return {
    verify,
    handle: portal.createLearningPortal({
      db, banks, nlpLabs, visits: d1Visits(env.PUBLIC_VISITS),
      timestamp: serverTimestamp, createCustomToken: identity.createCustomToken,
    }),
  };
});
