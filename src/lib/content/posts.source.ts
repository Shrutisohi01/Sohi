import { postSchema, type Post, type PostSource } from "./types";

/**
 * Local JSON data source. Each post now lives in its own JSON file under
 * `src/data/posts/`, and Vite bundles them statically at build time.
 */
const postModules = import.meta.glob("../../data/posts/*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

const parsed: Post[] = Object.values(postModules).map((post) => postSchema.parse(post));

export const jsonPostSource: PostSource = {
  all: () => parsed,
};
