import { defineConfig as defineLovableConfig } from "@lovable.dev/vite-tanstack-config";
import { defineConfig, loadEnv } from "vite";

const firebaseBuild = defineLovableConfig({
  nitro: false,

  tanstackStart: {
    spa: {
      enabled: true,
      prerender: {
        outputPath: "/index.html",
      },
    },
  },

  vite: {
    resolve: {
      tsconfigPaths: true,
    },
    build: {
      outDir: "dist",
      emptyOutDir: true,
    },
  },
});

export default defineConfig(async (env) => {
  const projectId = process.env.GCLOUD_PROJECT;
  const envFile = loadEnv(env.mode, process.cwd(), [
    "REACT_APP_SITE_KEY",
    "VITE_FIREBASE_PROJECT_ID",
    "VITE_TENANT_PURGE_API_URL",
  ]);
  const hostingProject = projectId || envFile["VITE_FIREBASE_PROJECT_ID"];
  const supportsFirestoreOnlyPurge = hostingProject === "brsr-1" || hostingProject === "brsr-5";
  const purgeEndpoint = envFile["VITE_TENANT_PURGE_API_URL"]?.trim() ?? "";

  if (env.command === "build" && projectId) {
    if (supportsFirestoreOnlyPurge && purgeEndpoint) {
      const purgeUrl = URL.canParse(purgeEndpoint) ? new URL(purgeEndpoint) : null;
      const usesHttps = purgeUrl?.protocol === "https:" && !purgeUrl.username && !purgeUrl.password;
      const usesHostingRewrite = purgeEndpoint === "/api/brsr/tenant-purge";
      if (!usesHostingRewrite && !usesHttps) {
        throw new Error(
          `Set VITE_TENANT_PURGE_API_URL to the HTTPS tenant purge endpoint before deploying ${hostingProject}. ` +
            "Use /api/brsr/tenant-purge only when Firebase Hosting rewrites that path to a backend.",
        );
      }
    }

    // Firebase CLI supplies the project selected for this Hosting deploy.
    const response = await fetch(`https://${projectId}.firebaseapp.com/__/firebase/init.json`, {
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      throw new Error(
        `Could not load Firebase Hosting config for ${projectId} (${response.status}).`,
      );
    }

    const config = await response.json();
    if (config.projectId !== projectId || !config.apiKey || !config.authDomain || !config.appId) {
      throw new Error(`Firebase Hosting returned invalid web config for ${projectId}.`);
    }

    // Vite gives process environment variables precedence over .env files.
    Object.assign(process.env, {
      VITE_FIREBASE_API_KEY: config.apiKey,
      VITE_FIREBASE_AUTH_DOMAIN: config.authDomain,
      VITE_FIREBASE_PROJECT_ID: config.projectId,
      VITE_FIREBASE_STORAGE_BUCKET: config.storageBucket ?? "",
      VITE_FIREBASE_MESSAGING_SENDER_ID: config.messagingSenderId ?? "",
      VITE_FIREBASE_APP_ID: config.appId,
    });
  }

  const buildConfig = await firebaseBuild(env);
  return {
    ...buildConfig,
    define: {
      ...buildConfig.define,
      "import.meta.env.REACT_APP_SITE_KEY": JSON.stringify(envFile["REACT_APP_SITE_KEY"] ?? ""),
      "import.meta.env.VITE_TENANT_PURGE_FIRESTORE_ONLY": JSON.stringify(
        supportsFirestoreOnlyPurge && !purgeEndpoint,
      ),
    },
  };
});
