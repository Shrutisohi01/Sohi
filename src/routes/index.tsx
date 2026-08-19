import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import heroImg from "@/assets/hero.jpg";
import { AdSlot } from "@/components/ad-slot";
import { formatDate, getFeaturedPost, getPosts } from "@/lib/content";
import ebooks from "@/data/ebooks.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Shruti Sohi — Journal on Design, Code & Freelancing" },
      {
        name: "description",
        content:
          "Essays on calm product design, JavaScript engineering and building an independent freelance business. Plus ebooks and services.",
      },
      { property: "og:title", content: "Shruti Sohi — Journal on Design, Code & Freelancing" },
      {
        property: "og:description",
        content:
          "Essays on calm product design, JavaScript engineering and building an independent freelance business.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const featuredPost = getFeaturedPost()!;
  const recent = getPosts({ excludeSlugs: [featuredPost.slug], limit: 4 });

  return (
    <div>
      <section className="border-b border-border/70">
        <div className="container-editorial grid gap-12 py-16 md:grid-cols-12 md:py-24">
          <div className="md:col-span-7">
            <p className="eyebrow">Issue 12 · {formatDate(featuredPost.publishedAt)}</p>
            <h1 className="mt-5 text-4xl leading-[1.08] md:text-6xl">
              Writing about the quiet craft of building things well.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Design, engineering and the business of working for yourself — published
              twice a week, edited more than it needs to be.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/blog"
                className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground transition-opacity hover:opacity-90"
              >
                Read the journal
              </Link>
              <Link
                to="/ebooks"
                className="rounded-full border border-input px-5 py-2.5 text-sm transition-colors hover:bg-secondary"
              >
                Browse ebooks
              </Link>
            </div>
          </div>
          <div className="md:col-span-5">
            <img
              src={heroImg}
              alt="Abstract editorial cover artwork"
              width={1600}
              height={1000}
              className="w-full rounded-2xl object-cover shadow-[0_20px_60px_-30px_oklch(0.21_0.012_60/0.4)]"
            />
          </div>
        </div>
      </section>

      <section className="container-editorial py-16">
        <p className="eyebrow">Featured</p>
        <Link
          to="/blog/$slug"
          params={{ slug: featuredPost.slug }}
          className="group mt-6 grid gap-6 border-t border-border pt-8 md:grid-cols-12"
        >
          <div className="md:col-span-3">
            <p className="text-sm text-accent">{featuredPost.category}</p>
            <p className="mt-1 text-sm text-muted-foreground">{featuredPost.readingTime}</p>
          </div>
          <div className="md:col-span-9">
            <h2 className="text-3xl leading-tight md:text-4xl">
              {featuredPost.title}
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
              {featuredPost.excerpt}
            </p>
            <span className="mt-5 inline-flex items-center gap-1 text-sm">
              Read essay
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </Link>
      </section>

      <div className="container-editorial">
        <AdSlot />
      </div>

      <section className="container-editorial py-16">
        <div className="flex items-baseline justify-between">
          <p className="eyebrow">Latest</p>
          <Link to="/blog" className="text-sm text-muted-foreground hover:text-foreground">
            All essays
          </Link>
        </div>
        <div className="mt-6 divide-y divide-border border-t border-border">
          {recent.map((post) => (
            <Link
              key={post.slug}
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="group grid gap-2 py-7 md:grid-cols-12 md:gap-6"
            >
              <p className="text-sm text-muted-foreground md:col-span-3">
                {formatDate(post.publishedAt)}
              </p>
              <div className="md:col-span-9">
                <h3 className="text-xl leading-snug transition-colors group-hover:text-accent md:text-2xl">
                  {post.title}
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {post.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-border/70 bg-paper">
        <div className="container-editorial py-16">
          <p className="eyebrow">Ebooks</p>
          <h2 className="mt-4 text-3xl md:text-4xl">Long-form, self-published guides</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {ebooks.map((book) => (
              <Link
                key={book.id}
                to="/ebooks"
                className="rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-[0_16px_40px_-28px_oklch(0.21_0.012_60/0.5)]"
              >
                <p className="text-sm text-accent">{book.price}</p>
                <h3 className="mt-3 text-xl">{book.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {book.subtitle}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-editorial py-16">
        <div className="grid gap-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8">
            <p className="eyebrow">Freelance</p>
            <h2 className="mt-4 text-3xl md:text-4xl">
              Available for a small number of projects each quarter.
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">
              React and Node builds, design systems and editorial content strategy for
              teams who care about the details.
            </p>
          </div>
          <div className="md:col-span-4 md:text-right">
            <Link
              to="/services"
              className="inline-flex rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground"
            >
              See services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
