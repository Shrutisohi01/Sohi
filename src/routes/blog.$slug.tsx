import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AffiliateProductGrid } from "@/components/affiliate";
import { AdSlot } from "@/components/ad-slot";
import { Markdown } from "@/components/markdown";
import { SectionImageGallery } from "@/components/section-image-gallery";
import { formatDate, getPostBySlug, getRelatedPosts } from "@/lib/content";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPostBySlug(params.slug, { status: "all" });
    if (!post) throw notFound();
    return { post };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Essay not found" }, { name: "robots", content: "noindex" }],
      };
    }
    const { post } = loaderData;
    const url = post.canonicalUrl ?? `/blog/${params.slug}`;
    const title = post.seoTitle ?? `${post.title} — Shruti Sohi`;
    const description = post.seoDescription ?? post.excerpt;
    const isDraft = post.status !== "published";

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "author", content: post.author.name },
        ...(isDraft ? [{ name: "robots", content: "noindex, nofollow" }] : []),
        { property: "og:title", content: post.seoTitle ?? post.title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { property: "article:author", content: post.author.name },
        { property: "article:section", content: post.category },
        { property: "article:published_time", content: post.publishedAt },
        ...(post.updatedAt
          ? [{ property: "article:modified_time", content: post.updatedAt }]
          : []),
        ...post.tags.map((tag) => ({ property: "article:tag", content: tag })),
        {
          name: "twitter:card",
          content: post.coverImage ? "summary_large_image" : "summary",
        },
        { name: "twitter:title", content: post.seoTitle ?? post.title },
        { name: "twitter:description", content: description },
        ...(post.coverImage
          ? [
              { property: "og:image", content: post.coverImage },
              { name: "twitter:image", content: post.coverImage },
            ]
          : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description,
            articleSection: post.category,
            keywords: post.tags.join(", "),
            datePublished: post.publishedAt,
            dateModified: post.updatedAt ?? post.publishedAt,
            author: { "@type": "Person", name: post.author.name },
            publisher: { "@type": "Person", name: "Shruti Sohi" },
            mainEntityOfPage: { "@type": "WebPage", "@id": url },
            ...(post.coverImage ? { image: post.coverImage } : {}),
          }),
        },
      ],
    };
  },
  notFoundComponent: PostNotFound,
  component: PostPage,
});


function PostNotFound() {
  return (
    <div className="container-editorial py-24 text-center">
      <h1 className="text-3xl">This essay doesn't exist</h1>
      <Link to="/blog" className="mt-6 inline-block text-sm text-accent">
        Back to the journal
      </Link>
    </div>
  );
}

function PostPage() {
  const { post } = Route.useLoaderData();
  const more = getRelatedPosts(post.slug, 3);

  return (
    <article className="py-16">
      <header className="container-editorial max-w-3xl">
        <Link to="/blog" className="eyebrow hover:text-foreground">
          ← Journal
        </Link>
        <h1 className="mt-6 text-4xl leading-[1.12] md:text-5xl">{post.title}</h1>
        <p className="mt-6 text-sm text-muted-foreground">
          {post.author.name} · {formatDate(post.publishedAt)} · {post.readingTime} ·{" "}
          <span className="text-accent">{post.category}</span>
        </p>
      </header>

      {post.coverImage && (
        <div className="container-editorial mt-12 max-w-4xl">
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full rounded-3xl border border-border object-cover shadow-[0_18px_48px_-32px_oklch(0.21_0.012_60/0.45)]"
          />
        </div>
      )}

      {post.sections.length > 0 ? (
        <div className="container-editorial mt-12 max-w-3xl space-y-14">
          {post.sections.map((section, index) => (
            <section key={`${section.heading}-${index}`}>
              <h2 className="text-2xl leading-snug md:text-[2rem]">{section.heading}</h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">{section.body}</p>
              {section.images.length > 0 && (
                <SectionImageGallery images={section.images} className="mt-6" />
              )}
            </section>
          ))}
        </div>
      ) : (
        <div className="container-editorial mt-12 max-w-3xl">
          <Markdown content={post.content} />
        </div>
      )}

      {post.tags.length > 0 && (
        <div className="container-editorial mt-10 flex max-w-3xl flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-input px-3 py-1 text-xs text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {post.affiliateProducts.length > 0 && (
        <section className="container-editorial mt-14 max-w-3xl">
          <p className="eyebrow">Recommended tools</p>
          <h2 className="mt-3 text-2xl">Products mentioned in this essay</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            A small set of tools mentioned in the essay, gathered here for readers who
            want the specifics.
          </p>
          <div className="mt-6">
            <AffiliateProductGrid
              products={post.affiliateProducts}
              disclosureText={post.affiliateProducts[0]?.disclosureText}
            />
          </div>
        </section>
      )}

      <div className="container-editorial mt-14 max-w-3xl">
        <AdSlot label="Sponsored" />
      </div>

      <div className="container-editorial mt-14 max-w-3xl rounded-2xl border border-border bg-paper p-8">
        <p className="eyebrow">Go deeper</p>
        <h2 className="mt-3 text-2xl">Ebooks that expand on this essay</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Self-published guides on calm design, freelance pricing and shipping side
          projects.
        </p>
        <Link
          to="/ebooks"
          className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground"
        >
          View the library
        </Link>
      </div>

      <section className="container-editorial mt-20">
        <p className="eyebrow">Keep reading</p>
        <div className="mt-6 grid gap-6 border-t border-border pt-8 md:grid-cols-3">
          {more.map((p) => (
            <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className="group">
              <p className="text-sm text-accent">{p.category}</p>
              <h3 className="mt-2 text-lg leading-snug transition-colors group-hover:text-accent">
                {p.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {formatDate(p.publishedAt)}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
