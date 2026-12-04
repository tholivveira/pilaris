import { cn } from "@/lib/utils";

const RADIUS = {
  lg: "rounded-[32px]",
  md: "rounded-[24px]",
  sm: "rounded-[18px]",
};

export default function GlassCard({ as: Tag = "div", radius = "md", className, children, ...props }) {
  return (
    <Tag className={cn("glass", RADIUS[radius] ?? RADIUS.md, className)} {...props}>
      {children}
    </Tag>
  );
}