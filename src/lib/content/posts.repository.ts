import { jsonPostSource } from "./posts.source";
import type {
  PaginatedPosts,
  Post,
  PostQuery,
  PostSource,
  PostSummary,
  SearchPage,
  SearchQuery,
  SearchSource,
  SearchMatchField,
  SearchResult,
  TaxonomyArchive,
  TaxonomyKind,
  TaxonomyTerm,
} from "./types";

let source: PostSource = jsonPostSource;
let searchSource: SearchSource = {
  search: (query) => searchPostsInMemory(query),
};

export const DEFAULT_PAGE_SIZE = 8;

/** Swap the underlying data source (e.g. MongoDB adapter) without touching UI. */
export function setPostSource(next: PostSource): void {
  source = next;
}

/** Swap the search implementation later without changing the UI layer. */
export function setPostSearchSource(next: SearchSource): void {
  searchSource = next;
}

function byNewest(a: Post, b: Post) {
  return a.publishedAt < b.publishedAt ? 1 : -1;
}

function toSummary(post: Post): PostSummary {
  const { content: _content, ...summary } = post;
  return summary;
}

function match(post: Post, query: PostQuery): boolean {
  const status = query.status ?? "published";
  if (status !== "all" && post.status !== status) return false;
  if (query.category && post.category !== query.category) return false;
  if (query.tag && !post.tags.includes(query.tag)) return false;
  if (query.featured !== undefined && post.featured !== query.featured) return false;
  if (query.excludeSlugs?.includes(post.slug)) return false;
  return true;
}

export function getPosts(query: PostQuery = {}): PostSummary[] {
  const filtered = source
    .all()
    .filter((post) => match(post, query))
    .sort(byNewest)
    .map(toSummary);
  const offset = query.offset ?? 0;
  return query.limit === undefined
    ? filtered.slice(offset)
    : filtered.slice(offset, offset + query.limit);
}

export function getPostBySlug(
  slug: string,
  options: { status?: PostQuery["status"] } = {},
): Post | undefined {
  const status = options.status ?? "published";
  return source
    .all()
    .find((post) => post.slug === slug && (status === "all" || post.status === status));
}

export function getFeaturedPost(): PostSummary | undefined {
  return getPosts({ featured: true, limit: 1 })[0] ?? getPosts({ limit: 1 })[0];
}

export function getPostsByCategory(category: string, limit?: number): PostSummary[] {
  return getPosts(limit === undefined ? { category } : { category, limit });
}

export function getPostsByTag(tag: string, limit?: number): PostSummary[] {
  return getPosts(limit === undefined ? { tag } : { tag, limit });
}

export function getSearchPage(
  q: string = "",
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
): SearchPage {
  return searchSource.search({ q: typeof q === "string" ? q : "", page, pageSize });
}

export function getRelatedPosts(slug: string, limit = 3): PostSummary[] {
  const current = getPostBySlug(slug);
  if (!current) return getPosts({ limit });
  const sameCategory = getPosts({
    category: current.category,
    excludeSlugs: [slug],
    limit,
  });
  if (sameCategory.length >= limit) return sameCategory;
  const seen = new Set([slug, ...sameCategory.map((p) => p.slug)]);
  const fill = getPosts({ excludeSlugs: [...seen], limit: limit - sameCategory.length });
  return [...sameCategory, ...fill];
}

export function getCategories(): string[] {
  return Array.from(new Set(getPosts().map((post) => post.category)));
}

export function getTags(): string[] {
  return Array.from(new Set(getPosts().flatMap((post) => post.tags))).sort();
}

/** URL-safe slug for a taxonomy term ("Side Projects" -> "side-projects"). */
export function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const toCategorySlug = toSlug;
export const toTagSlug = toSlug;

export function getCategoryBySlug(slug: string): string | undefined {
  return getTaxonomyTerm("category", slug);
}

export function getTagBySlug(slug: string): string | undefined {
  return getTaxonomyTerm("tag", slug);
}

/** Categories/tags with post counts — handy for taxonomy listings. */
export function getCategoriesWithCounts(): TaxonomyTerm[] {
  return withCounts(getCategories(), (post) => [post.category]);
}

export function getTagsWithCounts(): TaxonomyTerm[] {
  return withCounts(getTags(), (post) => post.tags);
}

export function getTaxonomyTermsWithCounts(kind: TaxonomyKind): TaxonomyTerm[] {
  return kind === "category"
    ? getCategoriesWithCounts()
    : getTagsWithCounts();
}

export function getTaxonomyTerm(kind: TaxonomyKind, slug: string): string | undefined {
  return getTaxonomyTerms(kind).find((term) => toSlug(term) === slug);
}

export function getTaxonomyPage(
  kind: TaxonomyKind,
  slug: string,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
): TaxonomyArchive | undefined {
  const term = getTaxonomyTerm(kind, slug);
  if (!term) return undefined;

  const query = kind === "category" ? { category: term } : { tag: term };
  const { posts, total, page: currentPage, totalPages } = getPostsPage(query, page, pageSize);

  return {
    kind,
    term,
    slug,
    posts,
    total,
    page: currentPage,
    pageSize,
    totalPages,
  };
}

function withCounts(
  terms: string[],
  pick: (post: PostSummary) => string[],
): TaxonomyTerm[] {
  const posts = getPosts();
  return terms.map((name) => ({
    name,
    slug: toSlug(name),
    count: posts.filter((post) => pick(post).includes(name)).length,
  }));
}

function getTaxonomyTerms(kind: TaxonomyKind): string[] {
  return kind === "category" ? getCategories() : getTags();
}

function searchPostsInMemory(query: SearchQuery): SearchPage {
  const q = typeof query.q === "string" ? query.q.trim() : "";
  const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
  const terms = tokenizeQuery(q);
  const posts = terms.length === 0 ? [] : scoreSearchResults(source.all(), terms, query.status);
  const total = posts.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, query.page ?? 1), totalPages);

  return {
    query: q,
    posts: posts.slice((current - 1) * pageSize, current * pageSize),
    total,
    page: current,
    pageSize,
    totalPages,
  };
}

function scoreSearchResults(
  posts: Post[],
  terms: string[],
  status: SearchQuery["status"],
): SearchResult[] {
  const results = posts
    .filter((post) => {
      const postStatus = status ?? "published";
      return postStatus === "all" || post.status === postStatus;
    })
    .map((post) => {
      const searchable = createSearchablePost(post);
      const matchedFields = getMatchedFields(searchable, terms);
      if (matchedFields.length === 0) return null;

      return {
        ...toSummary(post),
        matchedFields,
        snippet: buildSnippet(searchable, terms),
        score: scorePost(searchable, terms, matchedFields),
      };
    })
    .filter((result): result is SearchResult => result !== null)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.publishedAt < b.publishedAt ? 1 : -1;
    });

  return results;
}

function createSearchablePost(post: Post) {
  return {
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    tags: post.tags.join(" "),
    content: getArticleSearchText(post),
  };
}

function getMatchedFields(
  searchable: ReturnType<typeof createSearchablePost>,
  terms: string[],
): SearchMatchField[] {
  const fields: Array<[SearchMatchField, string]> = [
    ["title", searchable.title],
    ["excerpt", searchable.excerpt],
    ["category", searchable.category],
    ["tags", searchable.tags],
    ["content", searchable.content],
  ];

  return fields
    .filter(([, value]) => {
      const lower = value.toLowerCase();
      return terms.some((term) => lower.includes(term));
    })
    .map(([field]) => field);
}

function scorePost(
  searchable: ReturnType<typeof createSearchablePost>,
  terms: string[],
  matchedFields: SearchMatchField[],
): number {
  const fieldWeights: Record<SearchMatchField, number> = {
    title: 100,
    excerpt: 70,
    category: 55,
    tags: 45,
    content: 20,
  };

  return matchedFields.reduce((total, field) => {
    const value = searchable[field];
    const lower = value.toLowerCase();
    const hits = terms.filter((term) => lower.includes(term)).length;
    return total + fieldWeights[field] * hits;
  }, 0);
}

function buildSnippet(
  searchable: ReturnType<typeof createSearchablePost>,
  terms: string[],
): string {
  const fields: Array<keyof ReturnType<typeof createSearchablePost>> = [
    "excerpt",
    "content",
    "tags",
    "category",
    "title",
  ];

  for (const field of fields) {
    const value = searchable[field];
    const matchIndex = findMatchIndex(value, terms);
    if (matchIndex === -1) continue;
    return clipSnippet(value, matchIndex, terms);
  }

  return searchable.excerpt;
}

function findMatchIndex(value: string, terms: string[]): number {
  const lower = value.toLowerCase();
  let best = -1;
  for (const term of terms) {
    const index = lower.indexOf(term);
    if (index !== -1 && (best === -1 || index < best)) {
      best = index;
    }
  }
  return best;
}

function clipSnippet(value: string, index: number, terms: string[]): string {
  const radius = 90;
  const start = Math.max(0, index - radius);
  const end = Math.min(value.length, index + radius);
  const clipped = value.slice(start, end).trim();
  const prefix = start > 0 ? "…" : "";
  const suffix = end < value.length ? "…" : "";
  return highlightQuery(clipped, terms, prefix, suffix);
}

function highlightQuery(value: string, terms: string[], prefix = "", suffix = ""): string {
  const uniqueTerms = Array.from(new Set(terms)).sort((a, b) => b.length - a.length);
  let output = value;
  for (const term of uniqueTerms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    output = output.replace(new RegExp(escaped, "gi"), (match) => `[[${match}]]`);
  }
  return `${prefix}${output}${suffix}`;
}

function tokenizeQuery(query: string): string[] {
  return query
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);
}

function stripMarkdown(value: string): string {
  return value
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_~]/g, " ")
    .replace(/[-]{3,}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getArticleSearchText(post: Post): string {
  if (post.sections.length === 0) {
    return stripMarkdown(post.content);
  }

  return post.sections
    .map((section) =>
      [
        section.heading,
        section.body,
        ...section.images.flatMap((image) => [image.alt, image.caption ?? ""]),
      ]
        .filter(Boolean)
        .join(" "),
    )
    .join("\n")
    .trim();
}

/**
 * Pagination-ready read. Returns the requested page plus the metadata a
 * paginated UI needs. A MongoDB adapter can implement the same shape.
 */
export function getPostsPage(
  query: PostQuery = {},
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
): PaginatedPosts {
  const { limit: _limit, offset: _offset, ...rest } = query;
  const all = getPosts(rest);
  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  return {
    posts: all.slice((current - 1) * pageSize, current * pageSize),
    total,
    page: current,
    pageSize,
    totalPages,
  };
}
