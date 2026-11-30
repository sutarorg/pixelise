import { cn } from "@/lib/utils";

type Props = {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "center" | "left";
  as?: "h1" | "h2";
  size?: "xl" | "lg" | "md";
  tone?: "light" | "dark";
  className?: string;
  id?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  as: Tag = "h2",
  size = "lg",
  tone = "light",
  className,
  id,
}: Props) {
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl", className)}>
      {eyebrow ? (
        <p className={cn("eyebrow mb-3", tone === "light" ? "text-white/80" : "text-px-magenta")}>{eyebrow}</p>
      ) : null}
      <Tag
        id={id}
        className={cn(
          size === "xl" ? "display-xl" : size === "lg" ? "display-lg" : "display-md",
          tone === "light" ? "text-white" : "text-px-ink",
        )}
      >
        {title}
      </Tag>
      {description ? (
        <p
          className={cn(
            "mt-4 text-[0.9375rem] leading-relaxed md:text-base",
            align === "center" && "mx-auto max-w-xl",
            tone === "light" ? "text-white/85" : "text-px-ink/75",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

/** Thin outlined word treatment, used selectively. */
export function Outline({ children }: { children: React.ReactNode }) {
  return <span className="text-outline-white">{children}</span>;
}
