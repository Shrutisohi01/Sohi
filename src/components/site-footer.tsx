import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/70 bg-paper">
      <div className="container-editorial grid gap-10 py-14 md:grid-cols-3">
        <div>
          <p className="font-serif text-xl">
            Sohi<span className="text-accent">.</span>
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
            An editorial journal on design, engineering and the business of working for
            yourself.
          </p>
        </div>

        <div className="text-sm">
          <p className="eyebrow">Explore</p>
          <ul className="mt-4 space-y-2 text-muted-foreground">
            <li>
              <Link to="/blog" className="hover:text-foreground">
                Journal
              </Link>
            </li>
            <li>
              <Link to="/ebooks" className="hover:text-foreground">
                Ebooks
              </Link>
            </li>
            <li>
              <Link to="/services" className="hover:text-foreground">
                Services
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-foreground">
                About
              </Link>
            </li>
          </ul>
        </div>

        <div className="text-sm">
          <p className="eyebrow">Newsletter</p>
          <p className="mt-4 text-muted-foreground">
            One considered essay each week. No noise.
          </p>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              (e.currentTarget as HTMLFormElement).reset();
            }}
          >
            <input
              type="email"
              required
              placeholder="you@example.com"
              className="w-full rounded-full border border-input bg-card px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/40"
            />
            <button className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="container-editorial flex flex-col gap-2 py-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Shruti Sohi. All rights reserved.</p>
          <p>
            Some links are affiliate links. I only recommend tools I pay for myself.
          </p>
        </div>
      </div>
    </footer>
  );
}
