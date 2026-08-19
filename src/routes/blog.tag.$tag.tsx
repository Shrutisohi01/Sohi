import {
  createFileRoute,
  Link,
  notFound,
  stripSearchParams,
} from "@tanstack/react-router";
import { PostArchive } from "@/components/post-archive";
import { getTaxonomyPage, toTagSlug } from "@/lib/content";

type TagSearch = { page: number };

export const Route = createFileRoute("/blog/tag/$tag")({
  validateSearch: (search: Record<string, unknown>): TagSearch => ({
    page: Math.max(1, Number(search["page"]) || 1),
  }),
  search: { middlewares: [stripSearchParams({ page: 1 })] },
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ params, deps }) => {
    const archive = getTaxonomyPage("tag", params.tag, deps.page);
    if (!archive) throw notFound();
    return archive;
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Tag not found" }, { name: "robots", content: "noindex" }],
      };
    }
    const { term: tag, total, page, totalPages } = loaderData;
    const pageQuery = page > 1 ? `?page=${page}` : "";
    const url = `/blog/tag/${params.tag}${pageQuery}`;
    const suffix = page > 1 ? ` — Page ${page} of ${totalPages}` : "";
    const title = `#${tag} Essays — Shruti Sohi${suffix}`;
    const description = `${total} ${total === 1 ? "essay" : "essays"} tagged ${tag} — writing on design, engineering and independent work.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  notFoundComponent: () => (
    <div className="container-editorial py-24 text-center">
      <h1 className="text-3xl">This tag doesn't exist</h1>
      <Link to="/blog" className="mt-6 inline-block text-sm text-accent">
        Back to the journal
      </Link>
    </div>
  ),
  component: TagPage,
});

function TagPage() {
  const { term: tag, posts, total, page, totalPages } = Route.useLoaderData();

  return (
    <div className="container-editorial py-16">
      <Link to="/blog" className="eyebrow hover:text-foreground">
        ← Journal
      </Link>
      <h1 className="mt-4 max-w-2xl text-4xl leading-tight md:text-5xl">
        Essays tagged “{tag}”
      </h1>
      <p className="mt-4 text-muted-foreground">
        {total} {total === 1 ? "essay" : "essays"} with this tag.
      </p>

      <PostArchive
        posts={posts}
        page={page}
        totalPages={totalPages}
        emptyMessage={`Nothing tagged “${tag}” yet.`}
        buildPageLink={({ page: target }) => (
          <Link
            to="/blog/tag/$tag"
            params={{ tag: toTagSlug(tag) }}
            search={{ page: target }}
            className="text-accent"
          >
            {target < page ? "← Newer" : "Older →"}
          </Link>
        )}
      />
    </div>
  );
}
