import tailwind from "@astrojs/tailwind";
import { defineConfig } from "astro/config";
import publicImages from "./src/lib/public-images.js";

// https://astro.build/config
export default defineConfig({
	site: "https://caporro.com",
	integrations: [tailwind()],
	markdown: {
		shikiConfig: { theme: "github-dark-default" },
		rehypePlugins: [publicImages],
	},
});
