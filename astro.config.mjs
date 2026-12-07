// @ts-check
import { defineConfig } from "astro/config";

// Change `site` to your real domain before you deploy.
export default defineConfig({
  site: "https://noire-studio.framer.website",
  trailingSlash: "never",
  build: { format: "directory" },
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
});
