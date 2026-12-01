"use client";

/**
 * A Studio button that renders as a Next.js Link. Uses base-ui's polymorphic
 * `render` prop so the button's styling and focus handling apply to the anchor,
 * keeping keyboard and focus behaviour consistent with real buttons.
 */

import Link from "next/link";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

export function StudioButtonLink({
  href,
  children,
  ...props
}: { href: string } & ComponentProps<typeof Button>) {
  return (
    <Button render={<Link href={href} />} {...props}>
      {children}
    </Button>
  );
}
