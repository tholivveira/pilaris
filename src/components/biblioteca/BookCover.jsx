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
    <div className={cn("group/book [perspective:1200px]", className)}>
      <div
        className={cn(
          "relative aspect-[2/3] w-full [transform-origin:left_center] [transform-style:preserve-3d] transition-transform duration-500 ease-out group-hover/book:[transform:rotateY(4deg)_rotateX(0deg)_translateZ(8px)]",
          compact ? "[transform:rotateY(9deg)]" : "[transform:rotateY(15deg)_rotateX(2deg)]",
        )}
      >
        <div
          aria-hidden="true"
          className="absolute inset-y-[1.5%] left-[2%] right-[-5px] rounded-r-[4px] bg-[repeating-linear-gradient(90deg,#fbf9f4_0px,#fbf9f4_1px,#d6d0c4_2px)] shadow-[3px_5px_0_-1px_rgba(0,0,0,0.16)]"
        />

        <div
          className={cn(
            "absolute inset-0 overflow-hidden rounded-[4px] border shadow-[0_18px_34px_-20px_rgba(0,0,0,0.8)]",
            COVERS[style] ?? COVERS.noir,
          )}
        >
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[9px] bg-gradient-to-r from-black/55 via-black/20 to-transparent"
          />
          <div aria-hidden="true" className="absolute inset-y-0 left-[9px] w-px bg-current opacity-25" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.26),transparent_36%,transparent_74%,rgba(255,255,255,0.07))] mix-blend-overlay"
          />

          <div className={cn("relative flex h-full flex-col pl-[16px] pr-2", compact ? "py-2" : "py-3")}>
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
      </div>
    </div>
  );
}