import Link from "next/link";
import { ImageOff, Sparkles, Star } from "lucide-react";
import { HoverLift } from "@/components/motion/hover-lift";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import type { PublicProduct } from "@/lib/marketplace-types";
import { cn } from "@/lib/utils";

function getInitials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface ProductCardProps {
  product: PublicProduct;
  className?: string;
  reason?: string;
}

export function ProductCard({ product, className, reason }: ProductCardProps) {
  const creator = product.creator;
  const creatorName =
    creator?.storeName || creator?.name || "PixelMart creator";
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price;
  const currentPrice = hasDiscount
    ? (product.discountPrice as number)
    : product.price;
  const discountPercent =
    hasDiscount && product.price > 0
      ? Math.round(((product.price - currentPrice) / product.price) * 100)
      : 0;
  const rating = Number.isFinite(product.rating) ? product.rating : 0;

  return (
    <HoverLift>
      <Card
        className={cn(
          "group h-full gap-0 overflow-hidden py-0 transition-shadow duration-200 hover:shadow-md",
          className,
        )}
      >
        <Link
          href={`/products/${product.id}`}
          className="flex h-full flex-col outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted">
            {product.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.thumbnail}
                alt={product.name}
                loading="lazy"
                className="size-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
              />
            ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <ImageOff className="size-6" aria-hidden="true" />
            </div>
          )}
          {product.category?.name ? (
            <Badge
              variant="secondary"
              className="absolute top-2.5 left-2.5 bg-background/90 text-foreground backdrop-blur"
            >
              {product.category.name}
            </Badge>
          ) : null}
          {discountPercent > 0 ? (
            <Badge className="absolute top-2.5 right-2.5">
              -{discountPercent}%
            </Badge>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex flex-col gap-1.5">
            <h3
              className="line-clamp-2 min-h-11 text-base leading-snug font-semibold transition-colors group-hover:text-primary"
              title={product.name}
            >
              {product.name}
            </h3>
            <p className="line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
              {product.shortDescription || "Digital asset from PixelMart."}
            </p>
          </div>

          {reason ? (
            <div className="flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 p-2.5 text-xs leading-5 text-muted-foreground">
              <Sparkles
                className="mt-0.5 size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <p className="min-w-0 break-words">
                <span className="font-medium text-foreground">
                  Why it fits:{" "}
                </span>
                {reason}
              </p>
            </div>
          ) : null}

          <div className="flex min-w-0 items-center gap-2">
            <Avatar size="sm">
              {creator?.image ? (
                <AvatarImage src={creator.image} alt={creatorName} />
              ) : null}
              <AvatarFallback>{getInitials(creatorName)}</AvatarFallback>
            </Avatar>
            <span className="truncate text-xs font-medium text-muted-foreground">
              {creatorName}
            </span>
          </div>

          <div className="mt-auto flex items-end justify-between gap-2 border-t pt-3">
            <div className="flex min-w-0 flex-col">
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className="text-base font-semibold text-foreground">
                  {formatCurrency(currentPrice)}
                </span>
                {hasDiscount ? (
                  <span className="text-xs text-muted-foreground line-through">
                    {formatCurrency(product.price)}
                  </span>
                ) : null}
              </div>
              <span className="text-xs text-muted-foreground">
                {product.salesCount} {product.salesCount === 1 ? "sale" : "sales"}
              </span>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-0.5">
              {rating > 0 ? (
                <span className="flex items-center gap-1 text-xs font-medium">
                  <Star
                    className="size-3.5 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                  {rating.toFixed(1)}
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">New</span>
              )}
              <span className="text-[11px] text-muted-foreground">
                {product.reviewCount}{" "}
                {product.reviewCount === 1 ? "review" : "reviews"}
              </span>
            </div>
          </div>
        </div>
        </Link>
      </Card>
    </HoverLift>
  );
}
