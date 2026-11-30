/** Inline citation linking to the numbered source list at the end of an article. */
export function Cite({ n }: { n: number | number[] }) {
  const list = Array.isArray(n) ? n : [n];
  return (
    <sup className="ml-0.5 text-[0.7em] font-semibold">
      {list.map((x, i) => (
        <span key={x}>
          {i > 0 ? "," : null}
          <a href={`#source-${x}`} aria-label={`Source ${x}`} className="!no-underline">
            [{x}]
          </a>
        </span>
      ))}
    </sup>
  );
}

export function Callout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <aside className="not-prose rounded-xl border border-px-blush-200 bg-px-blush p-5 text-[0.9375rem] leading-relaxed text-px-ink/85">
      <p className="font-display font-semibold text-px-ink">{title}</p>
      <div className="mt-2 space-y-2">{children}</div>
    </aside>
  );
}
