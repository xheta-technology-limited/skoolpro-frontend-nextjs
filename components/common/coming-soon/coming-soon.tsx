import { MagicStar, Timer } from "iconsax-reactjs";
import { Text } from "@/components/ui";
import { cn } from "@/lib/utils";

interface ComingSoonProps {
  title?: string;
  description?: string;
  className?: string;
}

export default function ComingSoon({
  title = "Coming soon",
  description = "This feature is currently in development and will be available soon. Stay tuned!",
  className,
}: ComingSoonProps) {
  return (
    <section
      className={cn(
        "relative flex min-h-[60vh] w-full items-center justify-center overflow-hidden px-l py-xl",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(var(--color-primary-100)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,var(--color-base-black)_15%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 size-80 -translate-x-1/2 -translate-y-1/2 rounded-round bg-primary-100/70 blur-3xl"
      />

      <div className="relative z-10 flex max-w-md flex-col items-center gap-l text-center">
        <div className="relative flex size-16 items-center justify-center rounded-lg border border-primary-100 bg-base-white text-primary shadow-lg shadow-primary-100/60">
          <span
            aria-hidden="true"
            className="absolute -right-1.5 -top-1.5 flex size-4 animate-pulse items-center justify-center rounded-round bg-secondary-400 text-primary-900"
          >
            <MagicStar size={10} variant="Bold" color="currentColor" />
          </span>
          <Timer size={28} variant="Bulk" color="currentColor" />
        </div>

        <div className="flex flex-col items-center gap-s">
          <span className="inline-flex items-center gap-xs rounded-round border border-primary-100 bg-primary-bg px-sm py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-primary-700">
            <span
              aria-hidden="true"
              className="size-1.5 animate-pulse rounded-round bg-primary-500"
            />
            In progress
          </span>

          <Text as="h2" scale="heading4" className="text-neutrals-1000">
            {title}
          </Text>

          <Text scale="content" className="text-neutrals-500">
            {description}
          </Text>
        </div>

        <div
          aria-hidden="true"
          className="h-1 w-36 overflow-hidden rounded-round bg-primary-100"
        >
          <div className="h-full w-1/2 animate-pulse rounded-round bg-primary-500" />
        </div>
      </div>
    </section>
  );
}
