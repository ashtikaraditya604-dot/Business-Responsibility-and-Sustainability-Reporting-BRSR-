# BRSR email OTP login setup

The login page supports both Google sign-in and email one-time codes. OTPs are generated and verified by the separate Node service in `otp-server`; successful verification creates a Firebase custom token. The browser then uses the existing Firebase authentication and tenant authorization flow.

## Run locally

1. Copy `otp-server/.env.example` to `otp-server/.env` and fill in the server-only settings.
2. Install and start the OTP service:

   ```powershell
   cd otp-server
   npm install
   npm start
   ```

3. Set `VITE_OTP_API_URL=http://localhost:5001` in the BRSR app's ignored `.env` file, then restart Vite so it reloads the environment. The app also defaults to this URL in development.
4. Run the BRSR app on its usual Vite port. Add its exact origin to `ALLOWED_ORIGINS` if it differs from the examples.

## Required service configuration

- `OTP_PEPPER`: a unique random value with at least 32 characters. The server stores only HMAC hashes of codes.
- OTP request throttling can be tuned with `OTP_MAX_SENDS_PER_WINDOW` (default 5 per 30 minutes), `OTP_SEND_WINDOW_MINUTES` (default 30), `OTP_RESEND_COOLDOWN_SECONDS` (default 60), and `OTP_EXTENDED_COOLDOWN_MINUTES` (default 5). Keep conservative settings in production; the local `otp-server/.env` can set a higher send limit while debugging.
- `RECAPTCHA_SECRET_KEY`: server-side secret matching the `REACT_APP_SITE_KEY` set for that instance. The Google reCAPTCHA response is checked before sending a code.
- ZeptoMail: set the API URL, send token, and a sender address on a verified domain. The colleague's Aalay sender configuration belongs to their product; use the verified sender for BRSR.
- Firebase Admin: point `GOOGLE_APPLICATION_CREDENTIALS` at the supplied BRSR service-account JSON for local use, or set `FIREBASE_SERVICE_ACCOUNT_BASE64` in the backend hosting environment. Never put service-account JSON or ZeptoMail credentials in the frontend `.env`, source files, or git.
- `BRSR_SUPERADMIN_EMAILS`: comma-separated list matching `VITE_BRSR_ADMIN_EMAIL1`, `VITE_BRSR_ADMIN_EMAIL2`, and `VITE_BRSR_ADMIN_EMAIL3`.
- `ALLOWED_ORIGINS`: exact frontend origins, comma-separated. Update this for the actual deployed BRSR domain.

The Firebase service account must belong to the same Firebase project as the frontend and have permission to read Firestore and create Firebase Auth custom tokens (including the Service Account Token Creator permission needed for token signing). OTP access is restricted server-side to configured super admins or active BRSR tenant members. `AuthContext` repeats the normal role and tenant validation after Firebase sign-in.

## Production notes

Deploy `otp-server` as a Node service with the variables above. One public HTTPS OTP service can serve both `brsr-1.web.app` and `brsr-5.web.app` when it has a Firebase Admin service account for each project. Keep the existing `FIREBASE_SERVICE_ACCOUNT_BASE64` for `brsr-1`, add `FIREBASE_SERVICE_ACCOUNT_BASE64_BRSR_5` using a service account JSON from project `brsr-5`, and configure `FIREBASE_PROJECT_BY_ORIGIN` plus `ALLOWED_ORIGINS` for both sites. The frontend sends its Firebase project ID with OTP requests; the server accepts only configured projects and uses the same project for OTP storage, access checks, and custom token creation. Origin mapping remains the fallback for older clients. Each account must have Firestore access and permission to create custom Firebase Auth tokens in its own project. Set `VITE_OTP_API_URL` to the OTP service's public HTTPS URL in each frontend's production build environment, then rebuild and redeploy both sites. Production builds do not fall back to `localhost:5001`. The OTP throttle store is in memory, so run one backend instance; use shared storage such as Redis before scaling to multiple instances. Console code delivery only works when `OTP_LOG_TO_CONSOLE=true` outside production and must not be used for real accounts.

## Firebase Google sign-in domains

Deploy Hosting with `firebase deploy --only hosting --project brsr-1` or `firebase deploy --only hosting --project brsr-5`. The Hosting predeploy build reads the selected project's web config from Firebase Hosting. Local development and Render builds still get their Firebase settings from Vite environment variables.

For `auth/unauthorized-domain`, confirm the deployed frontend uses the intended Firebase project. In that project, open **Authentication → Settings → Authorized domains** and confirm the site's hostname is listed. Under **Authentication → Sign-in method**, confirm the Google provider is enabled.

The email OTP service needs a publicly reachable URL. If the deployed login page reports that OTP sign-in is unconfigured, set `VITE_OTP_API_URL` to the service's public HTTPS URL and redeploy Hosting. A localhost URL works for local development.

For `auth/custom-token-mismatch`, confirm that every Firebase frontend setting (`apiKey`, `projectId`, `authDomain`, `appId`, storage bucket, and sender ID) comes from the same Firebase web app as the OTP server's Admin service account. Instance 1 must use the `brsr-1` web app config and instance 5 the `brsr-5` config; do not reuse one instance's API key with the other instance's project settings. The OTP service chooses the Firebase project from the requesting origin and scopes each OTP to that project. After changing Vite or OTP service environment variables, rebuild the frontend or restart the OTP service as appropriate.

## Tenant purge on Firebase Hosting

Run the BRSR Node server with `npm run build:render` and `npm start`. For `brsr-5`, build the server with the `brsr-5` Firebase web configuration and the `VITE_BRSR_ADMIN_EMAIL*` settings used by the site. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the server's runtime environment.

Without `VITE_TENANT_PURGE_API_URL`, the `brsr-1` and `brsr-5` Hosting builds remove tenant records from Firestore and leave uploaded files in Cloudinary. To enable file cleanup, set `VITE_TENANT_PURGE_API_URL` to the server's full HTTPS `/api/brsr/tenant-purge` URL before deploying Hosting. Verify the endpoint by sending a POST with no authorization header. It should return a JSON `401` response without accessing tenant data. The server allows the matching project's default Firebase Hosting domains. Add authorized custom frontend origins to the server's comma-separated `BRSR_TENANT_PURGE_ORIGINS` setting.

If Hosting has a same-origin backend rewrite, set `VITE_TENANT_PURGE_API_URL=/api/brsr/tenant-purge` and place the backend rewrite ahead of the SPA catch-all in `firebase.json`.
