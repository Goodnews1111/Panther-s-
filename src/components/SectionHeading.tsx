interface SectionHeadingProps {
  title: string;
  subtitle?: string;
}

/** Bold uppercase heading with a clean outlined echo that never collides on small mobile screens. */
export function SectionHeading({ title, subtitle }: SectionHeadingProps) {
  return (
    <div className="mb-6 text-center sm:mb-10">
      <div className="relative inline-block">
        <h2 className="relative z-10 text-xl leading-none font-extrabold tracking-tight text-white uppercase sm:text-3xl lg:text-4xl">
          {title}
        </h2>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 translate-y-2.5 text-xl leading-none font-extrabold tracking-tight text-transparent uppercase select-none [-webkit-text-stroke:1px_rgba(226,179,60,0.22)] sm:translate-y-4 sm:text-3xl lg:text-4xl"
        >
          {title}
        </span>
      </div>
      {subtitle && (
        <p className="relative z-10 mt-4 text-[11px] font-medium text-stone-400 sm:mt-6 sm:text-sm">
          {subtitle}
        </p>
      )}
    </div>
  );
}
