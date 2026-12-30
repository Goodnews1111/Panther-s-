interface SectionHeadingProps {
  title: string;
  subtitle?: string;
}

/** Bold uppercase heading with an outlined echo behind it on rich dark backgrounds. */
export function SectionHeading({ title, subtitle }: SectionHeadingProps) {
  return (
    <div className="relative mb-9 text-center sm:mb-12">
      <h2 className="relative z-10 text-2xl font-extrabold tracking-tight text-white uppercase sm:text-4xl">
        {title}
      </h2>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[52%] z-0 text-2xl font-extrabold tracking-tight text-transparent uppercase select-none [-webkit-text-stroke:1px_rgba(226,179,60,0.22)] sm:text-4xl"
      >
        {title}
      </span>
      {subtitle && (
        <p className="relative z-10 mt-6 text-xs font-medium text-stone-400 sm:text-sm">
          {subtitle}
        </p>
      )}
    </div>
  );
}
