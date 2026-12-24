import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export default function BackLink() {
  return (
    <Link
      to="/carreira"
      className="inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-semibold text-ink-muted transition-colors hover:text-ink"
    >
      <ArrowLeft className="h-4 w-4" strokeWidth={2} />
      Carreira
    </Link>
  );
}