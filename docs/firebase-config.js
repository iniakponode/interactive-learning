/**
 * Firebase Web App Configuration for Per-Student Credentials & First-Device Lock
 *
 * 4-STEP SETUP (Free Firebase Spark Tier — site stays 100% on GitHub Pages):
 *   1. Create a free Firebase project at https://console.firebase.google.com/
 *      - Enable Authentication -> Email/Password
 *      - Create Cloud Firestore database -> paste `firestore.rules` into Firestore -> Rules -> Publish
 *   2. Add your Instructor account:
 *      - In Authentication -> Users -> Add User (your instructor email & password), copy its UID.
 *      - In Firestore -> Data -> Start Collection `instructors` -> Document ID = <your UID> -> { email, name }.
 *   3. Project Settings -> Your Apps -> Web App -> copy `firebaseConfig` below and set `enabled: true`.
 *   4. Commit & push `docs/firebase-config.js` to GitHub Pages.
 */
window.CS_FIREBASE_CONFIG = {
  enabled: false,
  firebaseConfig: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: "",
  },
};
