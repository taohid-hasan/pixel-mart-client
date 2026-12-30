import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  href?: string | null;
  showText?: boolean;
  onClick?: () => void;
}

export function Logo({
  className,
  href = "/",
  showText = true,
  onClick,
}: LogoProps) {
  const content = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.svg"
        alt={showText ? "" : "PixelMart"}
        width={32}
        height={32}
        className="size-8 shrink-0 rounded-lg"
      />
      {showText ? <span>PixelMart</span> : null}
    </>
  );

  const classes = cn(
    "inline-flex items-center gap-2 rounded-md font-heading text-lg font-semibold tracking-tight text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
    className,
  );

  if (!href) {
    return <span className={classes}>{content}</span>;
  }

  return (
    <Link href={href} onClick={onClick} className={classes}>
      {content}
    </Link>
  );
}
