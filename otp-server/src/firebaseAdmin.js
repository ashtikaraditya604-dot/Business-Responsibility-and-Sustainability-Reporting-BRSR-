const fs = require('node:fs');
const { applicationDefault, cert, getApps, initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');

const appNames = new Map();

function envSuffix(projectId) {
  return projectId.toUpperCase().replace(/[^A-Z0-9]/g, '_');
}

function readServiceAccount(projectId, scoped) {
  const suffix = envSuffix(projectId);
  const encoded = process.env[`FIREBASE_SERVICE_ACCOUNT_BASE64_${suffix}`]
    || (!scoped ? process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 : '');
  if (encoded) return JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));

  const credentialPath = process.env[`GOOGLE_APPLICATION_CREDENTIALS_${suffix}`]
    || (!scoped ? process.env.GOOGLE_APPLICATION_CREDENTIALS : '');
  if (credentialPath) return JSON.parse(fs.readFileSync(credentialPath, 'utf8'));

  return null;
}

function getDefaultProjectId() {
  if (process.env.FIREBASE_PROJECT_ID) return process.env.FIREBASE_PROJECT_ID;
  try {
    const defaultAccount = readServiceAccount('', false);
    if (defaultAccount?.project_id) return defaultAccount.project_id;
  } catch (error) {
    console.error(`[OTP server] Could not read default Firebase credentials: ${error.message}`);
  }
  return process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT || '';
}

function initialize(projectId) {
  if (!projectId) throw new Error('Firebase project ID is not configured for this origin.');
  const existing = appNames.get(projectId)
    || getApps().find((app) => app.name === `otp-${projectId}`);
  if (existing) return existing;

  const scoped = Boolean(
    process.env[`FIREBASE_SERVICE_ACCOUNT_BASE64_${envSuffix(projectId)}`]
    || process.env[`GOOGLE_APPLICATION_CREDENTIALS_${envSuffix(projectId)}`],
  );
  const serviceAccount = readServiceAccount(projectId, scoped);
  let app;

  if (serviceAccount) {
    if (serviceAccount.project_id !== projectId) {
      throw new Error(`Firebase Admin credentials belong to ${serviceAccount.project_id}, not ${projectId}.`);
    }
    app = initializeApp({ credential: cert(serviceAccount), projectId }, `otp-${projectId}`);
  } else if (!scoped && !process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    app = initializeApp({ credential: applicationDefault(), projectId }, `otp-${projectId}`);
  } else {
    throw new Error(`Firebase Admin credentials for ${projectId} are not configured.`);
  }

  appNames.set(projectId, app);
  return app;
}

function getServices(projectId = getDefaultProjectId()) {
  const app = initialize(projectId);
  return { auth: getAuth(app), db: getFirestore(app) };
}

function isConfigured(projectId = getDefaultProjectId()) {
  try {
    getServices(projectId);
    return true;
  } catch {
    return false;
  }
}

module.exports = { getServices, getDefaultProjectId, isConfigured };
