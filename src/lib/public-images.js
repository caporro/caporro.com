import { readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { imageMetadata } from "astro/assets/utils";

// Markdown references in public/ bypass Astro's automatic image sizing.
export default function publicImages() {
	const root = resolve("public/assets/images");
	return async (tree) => {
		let first = true;
		async function visit(node) {
			if (node.tagName === "img") {
				const props = node.properties;
				if (!props.src?.startsWith("/assets/images/")) return;
				const path = resolve("public", props.src.slice(1));
				if (!path.startsWith(root + sep)) return;
				props.loading ??= first ? "eager" : "lazy";
				props.decoding ??= "async";
				first = false;
				if (!props.width && !props.height) {
					const { width, height } = await imageMetadata(await readFile(path));
					Object.assign(props, { width, height });
				}
			}
			for (const child of node.children ?? []) await visit(child);
		}
		await visit(tree);
	};
}
