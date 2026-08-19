import postsData from "@/data/posts.json";
import { postSchema, type Post, type PostSource } from "./types";

/**
 * Local JSON data source. Swap this module for a MongoDB-backed source later;
 * nothing outside the content layer imports posts.json.
 */
const parsed: Post[] = postSchema.array().parse(postsData);

export const jsonPostSource: PostSource = {
  all: () => parsed,
};
