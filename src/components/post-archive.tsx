import { Link } from "@tanstack/react-router";
import { AdSlot } from "@/components/ad-slot";
import { formatDate, type PostSummary } from "@/lib/content";

type PaginationLink = { page: number };

export function PostArchive({
  posts,
  page,
  totalPages,
  buildPageLink,
  emptyMessage = "No essays here yet. New writing lands most weeks.",
}: {
  posts: PostSummary[];
  page: number;
  totalPages: number;
  /** Renders a link to another page of this archive. */
  buildPageLink: (target: PaginationLink) => React.ReactNode;
  emptyMessage?: string;
}) {
  if (posts.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-border bg-paper p-10 text-center">
        <p className="eyebrow">Nothing here</p>
        <p className="mt-3 text-muted-foreground">{emptyMessage}</p>
        <Link to="/blog" className="mt-6 inline-block text-sm text-accent">
          Browse the full journal
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mt-10 divide-y divide-border border-t border-border">
        {posts.map((post, i) => (
          <div key={post.slug}>
            <Link
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="group grid gap-2 py-8 md:grid-cols-12 md:gap-6"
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
                <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">
                  {post.excerpt}
                </p>
              </div>
            </Link>
            {i === 2 && <AdSlot className="mb-8" />}
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-10 flex items-center justify-between text-sm"
        >
          <div>{page > 1 && buildPageLink({ page: page - 1 })}</div>
          <p className="text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div>{page < totalPages && buildPageLink({ page: page + 1 })}</div>
        </nav>
      )}
    </>
  );
}
