import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import services from "@/data/services.json";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Freelance Services — React, Node & Editorial Design" },
      {
        name: "description",
        content:
          "Freelance web development, product and editorial design, and content strategy for teams who care about detail.",
      },
      { property: "og:title", content: "Freelance Services — React, Node & Editorial Design" },
      {
        property: "og:description",
        content: "Web development, design systems and content strategy, done carefully.",
      },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="py-16">
      <div className="container-editorial max-w-3xl">
        <p className="eyebrow">Freelance</p>
        <h1 className="mt-4 text-4xl leading-tight md:text-5xl">
          A small studio of one, taking on a handful of projects.
        </h1>
        <p className="mt-5 leading-relaxed text-muted-foreground">
          I work directly with founders and small teams — no account managers, no
          handoffs. Typical engagements run three to eight weeks.
        </p>
      </div>

      <div className="container-editorial mt-14 divide-y divide-border border-y border-border">
        {services.map((service) => (
          <div key={service.id} className="grid gap-4 py-8 md:grid-cols-12 md:gap-6">
            <div className="md:col-span-4">
              <h2 className="text-2xl">{service.name}</h2>
              <p className="mt-2 text-sm text-accent">{service.from}</p>
            </div>
            <div className="md:col-span-8">
              <p className="leading-relaxed text-muted-foreground">{service.summary}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {service.deliverables.map((d) => (
                  <li
                    key={d}
                    className="rounded-full border border-input px-3 py-1 text-xs text-muted-foreground"
                  >
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <section id="contact" className="container-editorial mt-16 max-w-2xl scroll-mt-24">
        <p className="eyebrow">Enquiries</p>
        <h2 className="mt-4 text-3xl">Tell me about the project</h2>
        {sent ? (
          <p className="mt-6 rounded-xl border border-border bg-paper p-6 text-sm text-muted-foreground">
            Thank you — your message is noted. I reply to every enquiry within two working
            days.
          </p>
        ) : (
          <form
            className="mt-6 grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <input
              required
              placeholder="Your name"
              className="rounded-xl border border-input bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
            />
            <input
              required
              type="email"
              placeholder="Email address"
              className="rounded-xl border border-input bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
            />
            <textarea
              required
              rows={5}
              placeholder="What are you building, and by when?"
              className="rounded-xl border border-input bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
            />
            <button className="justify-self-start rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground">
              Send enquiry
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
