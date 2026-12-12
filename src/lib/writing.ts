import { getCollection } from "astro:content";

// Older entries give only a month and year. Keep the feed's noon UTC convention.
function publicationDate(value: string) {
	const day = value.trim().replace(/^([a-z]+)\s+(\d{4})$/i, "$1 1, $2");
	const date = new Date(`${day} 12:00:00 UTC`);
	if (Number.isNaN(date.getTime())) {
		throw new Error(`Invalid dateFormatted: ${value}`);
	}
	return date;
}

export function formatDate(date: Date, style: "short" | "long" = "short") {
	return date.toLocaleDateString("en-US", {
		timeZone: "UTC",
		month: "short",
		day: "numeric",
		year: style === "long" ? "numeric" : undefined,
	});
}

export function tagSlug(tag: string) {
	return tag.trim().toLowerCase().replace(/\s+/g, "-");
}

export const topicSlug = tagSlug;

export async function getWriting() {
	const [posts, notes] = await Promise.all([
		getCollection("post"),
		getCollection("note"),
	]);

	return [...posts, ...notes]
		.filter((entry) => !entry.data.draft)
		.map((entry) => {
			const words = entry.body.split(/\s+/).filter(Boolean).length;
			const section = entry.collection === "post" ? "post" : "notes";
			return {
				entry,
				title: entry.data.shortTitle ?? entry.data.title,
				href: `/${section}/${entry.slug}/`,
				date: publicationDate(entry.data.dateFormatted),
				tags: entry.collection === "post" ? entry.data.tags : [],
				minutes: Math.max(1, Math.ceil(words / 200)),
				topic: entry.data.topic ?? "Other writing",
			};
		})
		.sort((a, b) => b.date.getTime() - a.date.getTime());
}

export type Writing = Awaited<ReturnType<typeof getWriting>>[number];

export async function writingPaths(collection: Writing["entry"]["collection"]) {
	const writing = await getWriting();
	return writing
		.filter(({ entry }) => entry.collection === collection)
		.map((item) => ({
			params: { slug: item.entry.slug },
			props: {
				item,
				next: writing.find(
					({ entry }) => entry.slug === item.entry.data.readNext,
				),
				previous: writing.filter(
					({ entry }) => entry.data.readNext === item.entry.slug,
				),
			},
		}));
}
