import { cn } from "@/lib/utils";

const COVERS = {
  noir: "border-white/15 bg-[linear-gradient(165deg,#19191c,#050506)] text-white",
  graphite: "border-white/15 bg-[linear-gradient(165deg,#35353c,#151517)] text-white",
  steel: "border-white/20 bg-[linear-gradient(165deg,#6d6d75,#2b2b30)] text-white",
  paper: "border-black/10 bg-[linear-gradient(165deg,#fbfaf7,#e4e1da)] text-[#15151a]",
  sand: "border-black/10 bg-[linear-gradient(165deg,#ece6d9,#cec4b0)] text-[#1b1b1e]",
};

export default function BookCover({ title, author, style = "noir", className, compact = false }) {
  return (
    <div
      className={cn(
        "relative aspect-[2/3] w-full overflow-hidden rounded-[9px] border shadow-[0_16px_30px_-18px_rgba(0,0,0,0.75)]",
        COVERS[style] ?? COVERS.noir,
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[8px] bg-gradient-to-r from-black/45 via-black/15 to-transparent"
      />
      <div aria-hidden="true" className="absolute inset-y-0 left-[8px] w-px bg-current opacity-20" />
      <div className={cn("flex h-full flex-col pl-[15px] pr-2", compact ? "py-2" : "py-3")}>
        <p className="text-[6px] font-bold uppercase tracking-[0.26em] opacity-55">Pilaris</p>
        <p
          className={cn(
            "mt-1.5 font-serif font-semibold leading-[1.18]",
            compact ? "line-clamp-4 text-[10px]" : "line-clamp-5 text-[13px]",
          )}
        >
          {title}
        </p>
        <div className="mt-auto">
          <div className="h-px w-6 bg-current opacity-30" />
          <p className="mt-1.5 line-clamp-1 text-[6.5px] font-semibold uppercase tracking-[0.12em] opacity-65">
            {author}
          </p>
        </div>
      </div>
    </div>
  );
}