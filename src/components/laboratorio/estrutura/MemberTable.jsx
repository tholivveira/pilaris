import { cn } from "@/lib/utils";
import { fmt } from "@/lib/calculos";
import { sectionLabel } from "@/lib/frame/materials";

/** Aproveitamento de cada barra; tocar em uma linha seleciona a barra no desenho. */
export default function MemberTable({ model, members, names, selected, onSelect }) {
  const byId = new Map(model.members.map((member) => [member.id, member]));

  return (
    <ul className="divide-y divide-ink/10">
      {members.map((item) => {
        const over = item.util > 1;
        const active = selected?.id === item.id;
        return (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onSelect({ type: "member", id: item.id })}
              aria-pressed={active}
              className={cn(
                "grid min-h-[56px] w-full grid-cols-[44px_1fr_auto] items-center gap-3 rounded-[14px] px-2 text-left transition-colors hover:bg-ink/5",
                active && "bg-ink/[0.07]",
              )}
            >
              <span className="font-heading text-[14px] font-extrabold text-ink">{names.get(item.id)}</span>
              <span className="min-w-0">
                <span className="num block truncate text-[11.5px] text-ink-muted">
                  {sectionLabel(byId.get(item.id))} · M {fmt(item.maxM, 1)} kN·m · N {fmt(item.maxN, 1)} kN
                </span>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-ink/10">
                  <span
                    className={cn("block h-full rounded-full", over ? "bg-destructive" : item.util > 0.8 ? "bg-brand2" : "bg-ink")}
                    style={{ width: `${Math.min(100, item.util * 100)}%` }}
                  />
                </span>
              </span>
              <span className={cn("num w-[58px] text-right text-[14px] font-semibold", over ? "text-destructive" : "text-ink")}>
                {fmt(item.util * 100, 0)}%
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}