import { ArrowUpRight, Star } from "lucide-react";
import heroImg from "@/assets/hero.jpg";
import ebookImg from "@/assets/ebook.jpg";
import { cn } from "@/lib/utils";
import type { AffiliateProduct } from "@/lib/content";

const localImages: Record<string, string> = {
  "hero.jpg": heroImg,
  "ebook.jpg": ebookImg,
};

export function AffiliateDisclosure({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <aside
      className={cn(
        "rounded-2xl border border-border bg-paper p-4 text-sm leading-relaxed text-muted-foreground",
        className,
      )}
    >
      <p className="eyebrow">Affiliate disclosure</p>
      <p className="mt-2">{text}</p>
    </aside>
  );
}

export function AffiliateProductCard({
  product,
  className,
}: {
  product: AffiliateProduct;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-paper shadow-sm transition-shadow hover:shadow-[0_18px_48px_-32px_oklch(0.21_0.012_60/0.45)]",
        className,
      )}
    >
      <a
        href={product.affiliateUrl}
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        className="block"
      >
        <div className="aspect-[16/10] overflow-hidden bg-secondary">
          <img
            src={resolveAffiliateImage(product.image)}
            alt={product.productName}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      </a>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {product.merchant}
            </p>
            <h3 className="mt-2 text-xl leading-snug">{product.productName}</h3>
          </div>

          <span className="rounded-full border border-input px-3 py-1 text-xs text-muted-foreground">
            Affiliate
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{product.description}</p>

        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          {product.price ? (
            <span className="rounded-full bg-secondary px-3 py-1 text-muted-foreground">
              {product.price}
            </span>
          ) : null}
          {typeof product.rating === "number" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-muted-foreground">
              <Star className="size-3.5 fill-current text-accent" />
              {product.rating.toFixed(1)}/5
            </span>
          ) : null}
        </div>

        <div className="mt-6">
          <a
            href={product.affiliateUrl}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-accent transition-colors hover:text-foreground"
          >
            Visit merchant
            <ArrowUpRight className="size-4" />
          </a>
        </div>
      </div>
    </article>
  );
}

export function AffiliateProductGrid({
  products,
  disclosureText,
  className,
}: {
  products: AffiliateProduct[];
  disclosureText?: string;
  className?: string;
}) {
  const disclosure = disclosureText ?? products[0]?.disclosureText;

  return (
    <section className={cn("space-y-5", className)}>
      {disclosure ? <AffiliateDisclosure text={disclosure} /> : null}
      <div className="grid gap-5 md:grid-cols-2">
        {products.map((product) => (
          <AffiliateProductCard key={`${product.merchant}-${product.productName}`} product={product} />
        ))}
      </div>
    </section>
  );
}

function resolveAffiliateImage(image: string): string {
  if (image.startsWith("http://") || image.startsWith("https://") || image.startsWith("/")) {
    return image;
  }

  return localImages[image] ?? image;
}
