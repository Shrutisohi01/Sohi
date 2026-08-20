import { z } from "zod";

/**
 * Canonical content schema. This is the contract every data source must
 * satisfy — the local JSON source today, MongoDB later.
 */
export const postAuthorSchema = z.object({
  name: z.string(),
  role: z.string().nullable().optional(),
  avatar: z.string().nullable().optional(),
});

export const postStatusSchema = z.enum(["draft", "published"]);

export const blogImageSchema = z.object({
  src: z.string(),
  alt: z.string(),
  caption: z.string().optional(),
});

export const blogSectionSchema = z.object({
  heading: z.string(),
  body: z.string(),
  images: z.array(blogImageSchema),
});

export const affiliateProductSchema = z.object({
  productName: z.string(),
  description: z.string(),
  image: z.string(),
  merchant: z.string(),
  affiliateUrl: z.string(),
  price: z.string().nullable().optional(),
  rating: z.number().min(0).max(5).nullable().optional(),
  disclosureText: z.string(),
});

export const postSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  excerpt: z.string(),
  /** Legacy Markdown source. New posts can use `sections` instead. */
  content: z.string().default(""),
  sections: z.array(blogSectionSchema).default([]),
  coverImage: z.string().nullable().default(null),
  category: z.string(),
  tags: z.array(z.string()).default([]),
  author: postAuthorSchema,
  publishedAt: z.string(),
  updatedAt: z.string().nullable().default(null),
  readingTime: z.string(),
  featured: z.boolean().default(false),
  status: postStatusSchema.default("published"),
  seoTitle: z.string().nullable().default(null),
  seoDescription: z.string().nullable().default(null),
  canonicalUrl: z.string().nullable().default(null),
  affiliateProducts: z.array(affiliateProductSchema).default([]),
});

export type PostAuthor = z.infer<typeof postAuthorSchema>;
export type PostStatus = z.infer<typeof postStatusSchema>;
export type BlogImage = z.infer<typeof blogImageSchema>;
export type BlogSection = z.infer<typeof blogSectionSchema>;
export type AffiliateProduct = z.infer<typeof affiliateProductSchema>;
export type Post = z.infer<typeof postSchema>;

export type PostSummary = Omit<Post, "content" | "sections">;

export type PostQuery = {
  category?: string;
  tag?: string;
  /** Defaults to "published". Pass "all" to include drafts. */
  status?: PostStatus | "all";
  featured?: boolean;
  limit?: number;
  offset?: number;
  excludeSlugs?: string[];
};

/** A category or tag with its URL slug and published post count. */
export type TaxonomyTerm = {
  name: string;
  slug: string;
  count: number;
};

export type TaxonomyKind = "category" | "tag";

export type SearchMatchField = "title" | "excerpt" | "category" | "tags" | "content";

export type SearchResult = PostSummary & {
  matchedFields: SearchMatchField[];
  snippet: string;
  score: number;
};

/** Shape returned by paginated reads. */
export type PaginatedPosts = {
  posts: PostSummary[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

/** Paginated archive for a single taxonomy term. */
export type TaxonomyArchive = PaginatedPosts & {
  kind: TaxonomyKind;
  term: string;
  slug: string;
};

export type SearchPage = Omit<PaginatedPosts, "posts"> & {
  query: string;
  posts: SearchResult[];
};

export type SearchQuery = {
  q: string;
  page?: number;
  pageSize?: number;
  status?: PostQuery["status"];
};

/** Minimal contract a future MongoDB adapter must implement. */
export type PostSource = {
  all(): Post[];
};

export type SearchSource = {
  search(query: SearchQuery): SearchPage;
};
