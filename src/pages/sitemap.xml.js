import projects from "../collections/projects.json";
import { getWriting, tagSlug } from "../lib/writing";

export async function GET(context) {
	const siteUrl = context.site ?? new URL("https://caporro.com");
	const writing = await getWriting();
	const tags = new Set(writing.flatMap(({ tags }) => tags.map(tagSlug)));

	const pages = [
		{ url: "/", priority: "1.0", changefreq: "weekly" },
		...["/topics/", "/posts/", "/notes/"].map((url) => ({
			url,
			priority: "0.8",
			changefreq: "weekly",
		})),
		...[
			"/about/",
			"/speaking/",
			"/projects/",
			"/projects/readit-md/",
			...projects.map(({ slug }) => `/projects/${slug}/`),
			...[...tags].sort().map((slug) => `/tag/${slug}/`),
		].map((url) => ({ url, priority: "0.5", changefreq: "monthly" })),
		...writing.map(({ entry, href }) => ({
			url: href,
			priority: entry.collection === "post" ? "0.9" : "0.6",
			changefreq: "monthly",
		})),
	];

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
	.map(
		(page) => `  <url>
    <loc>${new URL(page.url, siteUrl).href.replaceAll("&", "&amp;")}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`,
	)
	.join("\n")}
</urlset>`;

	return new Response(xml, {
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
		},
	});
}
