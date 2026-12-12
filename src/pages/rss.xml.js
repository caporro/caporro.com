import rss from "@astrojs/rss";
import { getWriting } from "../lib/writing";

export async function GET(context) {
	const posts = (await getWriting()).filter(
		({ entry }) => entry.collection === "post",
	);

	return rss({
		title: "Claudio Caporro",
		description:
			"Engineering Manager at TeamSystem. I write about software development, AI, team leadership, and the art of surviving legacy code.",
		site: context.site,
		items: posts.map(({ entry, href, date }) => ({
			title: entry.data.title,
			description: entry.data.description,
			pubDate: date,
			link: href,
		})),
		customData: "<language>en-us</language>",
	});
}
