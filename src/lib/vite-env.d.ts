/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN: string;
  readonly VITE_FIREBASE_PROJECT_ID: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string;
  readonly VITE_FIREBASE_APP_ID: string;
  readonly VITE_OTP_API_URL?: string;
  readonly VITE_TENANT_PURGE_API_URL?: string;
  readonly VITE_TENANT_PURGE_FIRESTORE_ONLY?: boolean;
  readonly REACT_APP_SITE_KEY: string;

  // BRSR SuperAdmin emails
  readonly VITE_BRSR_ADMIN_EMAIL1: string;
  readonly VITE_BRSR_ADMIN_EMAIL2: string;
  readonly VITE_BRSR_ADMIN_EMAIL3: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
