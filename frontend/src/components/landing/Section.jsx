/** Shared section shell: consistent spacing, optional tinted background and heading block. */
export default function Section({ id, title, subtitle, tinted = false, compact = false, action, children }) {
  return (
    <section id={id} aria-labelledby={title ? `${id}-title` : undefined} className={`${compact ? "py-0" : "py-16 sm:py-20"} ${tinted ? "bg-alt" : ""}`}>
      <div className="mx-auto max-w-[1200px] px-5">
        {title && (
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div><h2 id={`${id}-title`} className="text-[clamp(27px,4vw,38px)] font-bold tracking-[-0.04em]">{title}</h2>{subtitle && <p className="mt-2 text-muted">{subtitle}</p>}</div>
            {action}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
