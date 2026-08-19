import {
  createFileRoute,
  Link,
  notFound,
  stripSearchParams,
} from "@tanstack/react-router";
import { PostArchive } from "@/components/post-archive";
import { getTaxonomyPage, toCategorySlug } from "@/lib/content";

type CategorySearch = { page: number };

export const Route = createFileRoute("/blog/category/$category")({
  validateSearch: (search: Record<string, unknown>): CategorySearch => ({
    page: Math.max(1, Number(search["page"]) || 1),
  }),
  search: { middlewares: [stripSearchParams({ page: 1 })] },
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ params, deps }) => {
    const archive = getTaxonomyPage("category", params.category, deps.page);
    if (!archive) throw notFound();
    return archive;
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Category not found" }, { name: "robots", content: "noindex" }],
      };
    }
    const { term: category, total, page, totalPages } = loaderData;
    const pageQuery = page > 1 ? `?page=${page}` : "";
    const url = `/blog/category/${params.category}${pageQuery}`;
    const suffix = page > 1 ? ` — Page ${page} of ${totalPages}` : "";
    const title = `${category} Essays — Shruti Sohi${suffix}`;
    const description = `${total} ${total === 1 ? "essay" : "essays"} on ${category.toLowerCase()} — writing on design, engineering and independent work.`;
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
      <h1 className="text-3xl">This category doesn't exist</h1>
      <Link to="/blog" className="mt-6 inline-block text-sm text-accent">
        Back to the journal
      </Link>
    </div>
  ),
  component: CategoryPage,
});

function CategoryPage() {
  const { term: category, posts, total, page, totalPages } = Route.useLoaderData();

  return (
    <div className="container-editorial py-16">
      <Link to="/blog" className="eyebrow hover:text-foreground">
        ← Journal
      </Link>
      <h1 className="mt-4 max-w-2xl text-4xl leading-tight md:text-5xl">
        {category} essays
      </h1>
      <p className="mt-4 text-muted-foreground">
        {total} {total === 1 ? "essay" : "essays"} in this category.
      </p>

      <PostArchive
        posts={posts}
        page={page}
        totalPages={totalPages}
        emptyMessage={`No published essays in ${category} yet.`}
        buildPageLink={({ page: target }) => (
          <Link
            to="/blog/category/$category"
            params={{ category: toCategorySlug(category) }}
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
