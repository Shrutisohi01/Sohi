import { createFileRoute, Link, stripSearchParams } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate, getSearchPage } from "@/lib/content";

type SearchSearch = {
  q: string;
  page: number;
};

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): SearchSearch => ({
    q: typeof search.q === "string" ? search.q.trim() : "",
    page: Math.max(1, Number(search.page) || 1),
  }),
  search: { middlewares: [stripSearchParams({ page: 1, q: "" })] },
  loaderDeps: ({ search }) => ({ q: search.q, page: search.page }),
  loader: ({ deps }) => getSearchPage(deps.q, deps.page),
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Search" }, { name: "robots", content: "noindex, follow" }],
        links: [{ rel: "canonical", href: "/search" }],
      };
    }

    const { query, page, totalPages, total } = loaderData;
    const canonical = query
      ? `/search?q=${encodeURIComponent(query)}${page > 1 ? `&page=${page}` : ""}`
      : "/search";
    const title = query
      ? `Search results for “${query}” — Shruti Sohi`
      : "Search the Journal — Shruti Sohi";
    const description = query
      ? `Search the journal for “${query}” across titles, categories, tags and article content.`
      : "Search the journal across titles, categories, tags and article content.";
    const suffix = query && page > 1 ? ` — Page ${page} of ${totalPages}` : "";

    return {
      meta: [
        { title: `${title}${suffix}` },
        { name: "description", content: description },
        { name: "robots", content: "noindex, follow" },
        { property: "og:title", content: `${title}${suffix}` },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: canonical },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: `${title}${suffix}` },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: canonical }],
    };
  },
  component: SearchPage,
});

function SearchPage() {
  const { query, posts, total, page, totalPages } = Route.useLoaderData();
  const hasQuery = query.length > 0;
  const terms = tokenizeQuery(query);

  return (
    <div className="container-editorial py-16">
      <Link to="/blog" className="eyebrow hover:text-foreground">
        ← Journal
      </Link>

      <div className="mt-5 grid gap-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="eyebrow">Search</p>
          <h1 className="mt-4 max-w-2xl text-4xl leading-tight md:text-5xl">
            Find essays across the archive.
          </h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Search titles, excerpts, categories, tags and the full article content.
          </p>
        </div>

        <form
          action="/search"
          method="get"
          className="md:col-span-5 rounded-2xl border border-border bg-paper p-4 shadow-sm"
        >
          <label className="text-sm text-muted-foreground" htmlFor="search-query">
            Search the journal
          </label>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Input
              id="search-query"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Try “pricing” or “design systems”"
              autoComplete="off"
              className="h-11 rounded-full"
            />
            <Button type="submit" className="h-11 rounded-full px-5">
              Search
            </Button>
          </div>
        </form>
      </div>

      {hasQuery ? (
        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              {total} {total === 1 ? "result" : "results"} for “{query}”
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Matching titles, excerpts, categories, tags and article content.
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            {page > 1 ? `Page ${page} of ${totalPages}` : "Sorted by relevance"}
          </p>
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-border bg-paper p-8 text-center">
          <p className="eyebrow">Start here</p>
          <p className="mt-3 text-muted-foreground">
            Enter a search term to find posts across the whole journal.
          </p>
        </div>
      )}

      {hasQuery && posts.length > 0 && (
        <div className="mt-8 divide-y divide-border border-t border-border">
          {posts.map((post) => (
            <article key={post.slug} className="py-8">
              <Link
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="group grid gap-4 md:grid-cols-12 md:gap-6"
              >
                <div className="md:col-span-3">
                  <p className="text-sm text-accent">{post.category}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatDate(post.publishedAt)} · {post.readingTime}
                  </p>
                </div>

                <div className="md:col-span-9">
                  <h2 className="text-2xl leading-snug transition-colors group-hover:text-accent">
                    {post.title}
                  </h2>
                  <p className="mt-2 max-w-3xl leading-relaxed text-muted-foreground">
                    {post.excerpt}
                  </p>

                  <div className="mt-4 rounded-2xl border border-border bg-paper p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      Matched in
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {post.matchedFields.map((field) => (
                        <span
                          key={field}
                          className="rounded-full border border-input px-2.5 py-1 text-xs text-muted-foreground"
                        >
                          {labelField(field)}
                        </span>
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      <HighlightedSnippet text={post.snippet} terms={terms} />
                    </p>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}

      {hasQuery && posts.length === 0 && (
        <div className="mt-8 rounded-2xl border border-border bg-paper p-10 text-center">
          <p className="eyebrow">No matches</p>
          <p className="mt-3 text-muted-foreground">
            No posts matched “{query}”. Try a broader phrase or a different tag.
          </p>
        </div>
      )}

      {hasQuery && totalPages > 1 && (
        <nav
          aria-label="Search pagination"
          className="mt-10 flex items-center justify-between border-t border-border pt-6 text-sm"
        >
          <div>
            {page > 1 && (
              <Link
                to="/search"
                search={{ q: query, page: page - 1 }}
                className="text-accent"
              >
                ← Newer
              </Link>
            )}
          </div>
          <p className="text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div>
            {page < totalPages && (
              <Link
                to="/search"
                search={{ q: query, page: page + 1 }}
                className="text-accent"
              >
                Older →
              </Link>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}

function HighlightedSnippet({
  text,
  terms,
}: {
  text: string;
  terms: string[];
}) {
  const uniqueTerms = Array.from(new Set(terms)).filter(Boolean);
  if (uniqueTerms.length === 0) return <>{text}</>;

  const regex = new RegExp(
    `\\[\\[(${uniqueTerms.map(escapeRegex).join("|")})\\]\\]`,
    "gi",
  );
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, index) =>
        uniqueTerms.some((term) => part.toLowerCase() === term.toLowerCase()) ? (
          <mark
            key={`${part}-${index}`}
            className="rounded bg-accent/15 px-1 py-0.5 text-foreground"
          >
            {part}
          </mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        ),
      )}
    </>
  );
}

function labelField(field: string): string {
  switch (field) {
    case "title":
      return "Title";
    case "excerpt":
      return "Excerpt";
    case "category":
      return "Category";
    case "tags":
      return "Tags";
    case "content":
      return "Content";
    default:
      return field;
  }
}

function tokenizeQuery(value: string): string[] {
  return value
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
