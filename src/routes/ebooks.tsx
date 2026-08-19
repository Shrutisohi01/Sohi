import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import ebookImg from "@/assets/ebook.jpg";
import ebooks from "@/data/ebooks.json";

export const Route = createFileRoute("/ebooks")({
  head: () => ({
    meta: [
      { title: "Ebooks — Practical Guides on Design, Freelancing & Shipping" },
      {
        name: "description",
        content:
          "Self-published ebooks on calm interface design, freelance pricing and shipping side projects in two weeks.",
      },
      { property: "og:title", content: "Ebooks — Practical Guides for Independent Makers" },
      {
        property: "og:description",
        content: "Guides on calm design, freelance pricing and shipping side projects.",
      },
    ],
  }),
  component: EbooksPage,
});

function EbooksPage() {
  return (
    <div className="py-16">
      <div className="container-editorial grid gap-12 md:grid-cols-12 md:items-center">
        <div className="md:col-span-7">
          <p className="eyebrow">Library</p>
          <h1 className="mt-4 text-4xl leading-tight md:text-5xl">
            Books written the way I wish they existed.
          </h1>
          <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">
            No filler chapters, no recycled blog posts. Each guide is a complete method
            with worksheets, templates and real numbers.
          </p>
        </div>
        <div className="md:col-span-5">
          <img
            src={ebookImg}
            alt="An open book on a warm backdrop"
            width={1200}
            height={900}
            loading="lazy"
            className="w-full rounded-2xl object-cover"
          />
        </div>
      </div>

      <div className="container-editorial mt-16 grid gap-6 md:grid-cols-3">
        {ebooks.map((book) => (
          <div
            key={book.id}
            className="flex flex-col rounded-2xl border border-border bg-card p-7"
          >
            <h2 className="text-2xl">{book.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {book.subtitle}
            </p>
            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {book.highlights.map((h) => (
                <li key={h} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                  <span className="text-muted-foreground">{h}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex items-center justify-between border-t border-border pt-5">
              <div>
                <p className="font-serif text-2xl">{book.price}</p>
                <p className="text-xs text-muted-foreground">{book.pages} pages · PDF + EPUB</p>
              </div>
              <button className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground transition-opacity hover:opacity-90">
                Buy
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="container-editorial mt-16 rounded-2xl border border-border bg-paper p-8 text-center">
        <h2 className="text-2xl">Bundle all three</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Get every guide plus future updates for $69 — about a quarter off buying them
          separately.
        </p>
        <button className="mt-6 rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground">
          Get the bundle
        </button>
      </div>
    </div>
  );
}
