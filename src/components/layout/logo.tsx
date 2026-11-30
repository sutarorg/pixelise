import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-7", className)}>
      <defs>
        <linearGradient id="px-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF4FB8" />
          <stop offset="1" stopColor="#E8108F" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#px-g)" />
      <path d="M12.5 9.8v12.4c0 .8.9 1.3 1.6.9l9.6-6.2c.6-.4.6-1.4 0-1.8l-9.6-6.2c-.7-.4-1.6.1-1.6.9Z" fill="#fff" />
    </svg>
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
