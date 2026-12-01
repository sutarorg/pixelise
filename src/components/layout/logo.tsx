import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * The Pixelise logo: the real neon play-mark (transparent PNG) plus the
 * wordmark. The mark is the owner's supplied brand artwork, not a traced or
 * drawn logo, so it is used as-is.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt=""
      aria-hidden="true"
      width={28}
      height={28}
      className={cn("size-7 shrink-0", className)}
    />
  );
}

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2 rounded-md font-display text-[1.2rem] font-semibold tracking-tight text-white", className)}
      aria-label="Pixelise home"
    >
      <LogoMark />
      <span>Pixelise</span>
    </Link>
  );
}
