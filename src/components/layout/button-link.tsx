import Link from "next/link";
import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const ctaVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-150 select-none active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary:
          "bg-px-pink text-white shadow-[0_6px_24px_-8px_rgb(255_37_164/0.7)] hover:bg-px-pink-600 hover:shadow-[0_8px_30px_-8px_rgb(255_37_164/0.9)]",
        outline: "border border-white/70 text-white hover:bg-white hover:text-px-plum",
        plum: "bg-px-plum-800 text-white hover:bg-px-plum",
        light: "bg-white text-px-ink hover:bg-px-blush",
        ghost: "text-white/85 hover:text-white hover:bg-white/10",
      },
      size: {
        sm: "h-9 px-3.5 text-[0.8125rem]",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-[0.9375rem]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Props = ComponentProps<typeof Link> & VariantProps<typeof ctaVariants>;

export function ButtonLink({ className, variant, size, ...props }: Props) {
  return <Link className={cn(ctaVariants({ variant, size }), className)} {...props} />;
}
