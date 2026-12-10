/**
 * Firebase Web App Configuration for 4-Tier RBAC (Admin, Lecturer, TA/Assistant, Student)
 *
 * 4-STEP SETUP (Free Firebase Spark Tier — site stays 100% on GitHub Pages):
 *   1. Create a free Firebase project at https://console.firebase.google.com/
 *      - Enable Authentication -> Email/Password
 *      - Create Cloud Firestore database -> paste `firestore.rules` into Firestore -> Rules -> Publish
 *   2. Bootstrap your first System Administrator:
 *      - In Authentication -> Users -> Add User (admin email & password), copy its UID.
 *      - In Firestore -> Data -> Start Collection `staff_accounts` -> Document ID = <your UID> ->
 *        { email: "admin@...", name: "System Admin", role: "admin", assignedCourses: ["csc817","csc723","discrete-math","ml","nlp"], active: true, createdAt: <Timestamp>, createdBy: "bootstrap" }
 *      - Once signed in as Admin in `instructor.html`, you can create/manage all Lecturers & TAs from the UI!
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
