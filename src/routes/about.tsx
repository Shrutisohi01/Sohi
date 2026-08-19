import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Shruti Sohi — Writer, Designer, Engineer" },
      {
        name: "description",
        content:
          "About Shruti Sohi: an independent designer and engineer writing about calm software, freelancing and the craft of building well.",
      },
      { property: "og:title", content: "About Shruti Sohi" },
      {
        property: "og:description",
        content: "Independent designer and engineer writing about calm software and freelancing.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="container-editorial max-w-3xl py-16">
      <p className="eyebrow">About</p>
      <h1 className="mt-4 text-4xl leading-tight md:text-5xl">
        I build careful software and write about the process.
      </h1>

      <div className="prose-editorial mt-8">
        <p>
          I'm Shruti — a designer and engineer working independently. For the past several
          years I've split my time between client work, self-published writing and small
          products, and this journal is where all three meet.
        </p>
        <h2>What I write about</h2>
        <p>
          Interface design with an editorial sensibility, durable JavaScript patterns, and
          the unglamorous business mechanics of freelancing: pricing, proposals, scope and
          saying no.
        </p>
        <h2>How this site earns</h2>
        <p>
          Through ebooks, freelance engagements, a small number of affiliate
          recommendations for tools I actually pay for, and unobtrusive display
          advertising. Nothing here is written to satisfy a sponsor.
        </p>
        <h2>Get in touch</h2>
        <p>
          The fastest way to reach me is the enquiry form on the services page. I read
          everything and reply within two working days.
        </p>
      </div>

      <Link
        to="/services"
        className="mt-8 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground"
      >
        Work with me
      </Link>
    </div>
  );
}
