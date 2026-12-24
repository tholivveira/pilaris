import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const glassButton = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-heading font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-brand text-brand-ink hover:opacity-90 active:scale-[0.96]",
        glass: "glass glass-control text-ink active:scale-[0.96]",
        quiet: "text-ink-soft hover:bg-glass hover:text-ink",
      },
      size: {
        sm: "min-h-[44px] px-4 text-[13px]",
        md: "min-h-[46px] px-5 text-[14px]",
        lg: "min-h-[52px] px-6 text-[15px]",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export default function GlassButton({ variant, size, className, children, ...props }) {
  return (
    <button type="button" className={cn(glassButton({ variant, size }), className)} {...props}>
      {children}
    </button>
  );
}