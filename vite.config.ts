// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
// import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// export default defineConfig({
//   tanstackStart: {
//     // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
//     // nitro/vite builds from this
//     server: { entry: "server" },
//   },
// });


// import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// export default defineConfig({
//   nitro: {
//     preset: "node-server",
//   },

//   tanstackStart: {
//     spa: {
//       enabled: true,
//       prerender: {
//         outputPath: "/index.html",
//       },
//     },
//     server: { entry: "server" },
//   },

//   vite: {
//     resolve: {
//       tsconfigPaths: true,
//     },
//     build: {
//       outDir: "dist",
//       emptyOutDir: true,
//     },
//   },
// });

import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv, type ConfigEnv } from "vite";

const appConfig = defineConfig({
  nitro: {
    preset: "node-server",
  },

  tanstackStart: {
  spa: {
    enabled: false,
  },
  prerender: {
    enabled: false,
  },
  server: {
    entry: "server",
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

export default async (env: ConfigEnv) => {
  const config = await appConfig(env);
  const siteKey = loadEnv(env.mode, process.cwd(), "REACT_APP_SITE_KEY")["REACT_APP_SITE_KEY"];
  return {
    ...config,
    define: {
      ...config.define,
      "import.meta.env.REACT_APP_SITE_KEY": JSON.stringify(siteKey ?? ""),
    },
  };
};
