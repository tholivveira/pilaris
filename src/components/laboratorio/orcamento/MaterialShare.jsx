import { money } from "@/lib/budget";
import { fmt } from "@/lib/calculos";

/** Quanto cada material pesa no total. */
export default function MaterialShare({ materials, total }) {
  return (
    <ul className="space-y-4">
      {materials.map(({ id, label, unit, amount, cost }) => {
        const share = total ? (cost / total) * 100 : 0;
        return (
          <li key={id}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[13px] font-semibold text-ink">{label}</span>
              <span className="num text-[13px] font-semibold text-ink">{money(cost)}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10">
              <div className="h-full rounded-full bg-ink" style={{ width: `${share}%` }} />
            </div>
            <p className="num mt-1.5 text-[11.5px] text-ink-muted">
              {fmt(amount, 2)} {unit} · {fmt(share, 0)}% do total
            </p>
          </li>
        );
      })}
    </ul>
  );
}