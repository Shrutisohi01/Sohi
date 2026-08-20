import { cn } from "@/lib/utils";
import type { BlogImage } from "@/lib/content";

export function SectionImageGallery({
  images,
  className,
}: {
  images: BlogImage[];
  className?: string;
}) {
  if (images.length === 0) return null;

  const isSingle = images.length === 1;

  return (
    <div
      className={cn(
        "grid gap-4",
        isSingle ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2",
        className,
      )}
    >
      {images.map((image) => {
        const caption = image.caption?.trim();

        return (
          <figure key={`${image.src}-${image.alt}`} className="overflow-hidden">
            <div className="overflow-hidden rounded-2xl border border-border bg-paper">
              <img
                src={image.src}
                alt={image.alt}
                loading="lazy"
                className="aspect-[4/3] h-full w-full object-cover"
              />
            </div>
            {caption ? (
              <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {caption}
              </figcaption>
            ) : null}
          </figure>
        );
      })}
    </div>
  );
}
