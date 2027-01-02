import { useRef } from "react";
import { cn } from "@/lib/utils";
import { coverOf } from "@/lib/book-covers";

const PAPER = "#fbf9f4 0px, #fbf9f4 1px, #d3cdc0 2px";

/** Livro como volume real em CSS 3D: capa, lombada, miolo e contracapa. Inclina com o cursor. */
export default function BookCover({
  title,
  author,
  style = "noir",
  pages,
  summary,
  flipped = false,
  className,
  compact = false,
}) {
  const bookRef = useRef(null);
  const cover = coverOf(style);
  const depth = Math.min(36, Math.max(10, Math.round((pages || 420) / 24)));
  const board = { backgroundImage: `linear-gradient(165deg, ${cover.from}, ${cover.to})`, color: cover.ink };

  const tilt = (event) => {
    if (event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    bookRef.current.style.setProperty("--ry", `${38 - x * 62}deg`);
    bookRef.current.style.setProperty("--rx", `${-12 + y * 18}deg`);
  };
  const rest = () => {
    bookRef.current.style.removeProperty("--ry");
    bookRef.current.style.removeProperty("--rx");
  };

  return (
    <div className={cn("[perspective:900px]", className)} onPointerMove={tilt} onPointerLeave={rest}>
      <div ref={bookRef} className="book3d relative aspect-[2/3] w-full" style={{ "--flip": flipped ? "180deg" : "0deg" }}>
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col overflow-hidden rounded-l-[3px] px-2.5 py-3 shadow-[0_22px_30px_-10px_rgba(0,0,0,0.6)]"
          style={{ ...board, transform: `translateZ(${-depth / 2}px) rotateY(180deg)` }}
        >
          <div className="book3d-sheen absolute inset-0" />
          <p className="relative line-clamp-2 font-serif text-[8px] font-semibold leading-tight">{title}</p>
          <div className="relative mt-1.5 h-px w-5 bg-current opacity-30" />
          <p className="relative mt-1.5 line-clamp-[9] text-[7px] leading-[1.45] opacity-80">{summary}</p>
          <p className="relative mt-auto text-[6px] font-bold uppercase tracking-[0.2em] opacity-55">Pilaris</p>
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-y-[1.5%] right-[2px]"
          style={{
            width: depth,
            backgroundImage: `repeating-linear-gradient(90deg, ${PAPER})`,
            transform: "translateX(50%) rotateY(90deg)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-[2px] top-[2px]"
          style={{
            height: depth,
            backgroundImage: `repeating-linear-gradient(0deg, ${PAPER})`,
            transform: "translateY(-50%) rotateX(90deg)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 flex items-center justify-center overflow-hidden"
          style={{ ...board, width: depth, transform: "translateX(-50%) rotateY(-90deg)" }}
        >
          <span className="absolute inset-0 bg-gradient-to-r from-black/45 via-white/10 to-black/30" />
          <span className="relative max-h-[86%] truncate font-serif text-[7px] font-semibold [writing-mode:vertical-rl]">
            {title}
          </span>
        </div>

        <div
          className="absolute inset-0 overflow-hidden rounded-r-[3px] shadow-[0_18px_26px_-14px_rgba(0,0,0,0.5)] transition-shadow duration-500 group-hover:shadow-[0_30px_42px_-14px_rgba(0,0,0,0.65)]"
          style={{ ...board, transform: `translateZ(${depth / 2}px)` }}
        >
          <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[8px] bg-gradient-to-r from-black/40 to-transparent" />
          <div aria-hidden="true" className="absolute inset-y-0 left-[8px] w-px bg-current opacity-20" />
          <div aria-hidden="true" className="book3d-sheen absolute inset-0" />

          <div className={cn("relative flex h-full flex-col pl-[15px] pr-2", compact ? "py-2" : "py-3")}>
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