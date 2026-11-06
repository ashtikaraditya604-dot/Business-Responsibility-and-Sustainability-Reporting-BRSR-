const {
  initializeApp,
  cert,
  getApps,
} = require("firebase-admin/app");

const { getAuth } = require("firebase-admin/auth");

const { getFirestore } = require("firebase-admin/firestore");

const serviceAccount = require("../serviceAccount.json");

const app =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: cert(serviceAccount),
        projectId: serviceAccount.project_id,
      });

const auth = getAuth(app);
const db = getFirestore(app);

module.exports = {
  app,
  auth,
  db,
};