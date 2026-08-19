import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AdSlot } from "@/components/ad-slot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatDate,
  getCategories,
  getPosts,
  getPostsByCategory,
  getTagsWithCounts,
  toCategorySlug,
} from "@/lib/content";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Journal — Essays on Design, Code & Freelancing" },
      {
        name: "description",
        content:
          "Every essay: calm product design, durable JavaScript patterns, pricing and the business of independent work.",
      },
      { property: "og:title", content: "Journal — Essays on Design, Code & Freelancing" },
      {
        property: "og:description",
        content: "Every essay on design, engineering and independent work.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/blog" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/blog" }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const [active, setActive] = useState<string>("All");
  const categories = getCategories();
  const tags = getTagsWithCounts();
  const filtered = active === "All" ? getPosts() : getPostsByCategory(active);

  return (
    <div className="container-editorial py-16">
      <p className="eyebrow">The Journal</p>
      <h1 className="mt-4 max-w-2xl text-4xl leading-tight md:text-5xl">
        Essays on design, engineering and independent work.
      </h1>

      <div className="mt-10 flex flex-wrap gap-2">
        <div className="flex flex-1 flex-wrap gap-2">
          {["All", ...categories].map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                active === cat
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input text-muted-foreground hover:bg-secondary"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <form action="/search" method="get" className="flex w-full gap-2 md:w-auto md:min-w-96">
          <Input
            name="q"
            type="search"
            placeholder="Search titles, tags, content"
            aria-label="Search the journal"
            className="h-10 rounded-full"
          />
          <Button type="submit" variant="outline" className="rounded-full px-5">
            Search
          </Button>
        </form>
      </div>

      {active !== "All" && (
        <p className="mt-4 text-sm text-muted-foreground">
          <Link
            to="/blog/category/$category"
            params={{ category: toCategorySlug(active) }}
            search={{ page: 1 }}
            className="text-accent"
          >
            Open the {active} category page →
          </Link>
        </p>
      )}

      <div className="mt-10 divide-y divide-border border-t border-border">
        {filtered.map((post, i) => (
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
        {filtered.length === 0 && (
          <p className="py-10 text-muted-foreground">
            No essays in this category yet.
          </p>
        )}
      </div>

      <section className="mt-16 border-t border-border pt-8">
        <p className="eyebrow">Browse by tag</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Link
              key={tag.slug}
              to="/blog/tag/$tag"
              params={{ tag: tag.slug }}
              search={{ page: 1 }}
              className="rounded-full border border-input px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-secondary"
            >
              {tag.name} · {tag.count}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
