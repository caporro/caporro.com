import { defineCollection, z } from "astro:content";

const writingSchema = z.object({
	title: z.string(),
	shortTitle: z.string().trim().min(1).optional(),
	description: z.string(),
	dateFormatted: z.string(),
	topic: z.string().trim().min(1).optional(),
	readNext: z.string().trim().min(1).optional(),
	draft: z.boolean().default(false),
});

const postCollection = defineCollection({
	type: "content",
	schema: writingSchema.extend({
		image: z.string().optional(),
		tags: z.array(z.string()).optional().default([]),
	}),
});

const noteCollection = defineCollection({
	type: "content",
	schema: writingSchema.extend({
		type: z.string().optional().default("note"),
	}),
});

export const collections = {
	post: postCollection,
	note: noteCollection,
};
