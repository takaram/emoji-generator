import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "emoji-generator",
    compatibilityDate: "2026-12-13",
  },
});
