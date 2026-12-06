import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import CalcPage from "@/components/laboratorio/CalcPage";
import NumberField from "@/components/laboratorio/NumberField";
import Segmented from "@/components/laboratorio/Segmented";
import { UNIT_GROUPS, convertValue, fmt, parseNum } from "@/lib/calculos";

export const Route = createFileRoute("/_authed/laboratorio/conversor")({
  head: () => ({ meta: [{ title: "Conversor de unidades · Pilaris" }] }),
  component: ConversorPage,
});

function ConversorPage() {
  const [groupId, setGroupId] = useState("forca");
  const [fromId, setFromId] = useState("kN");
  const [value, setValue] = useState("1");

  const group = UNIT_GROUPS.find((item) => item.id === groupId) ?? UNIT_GROUPS[0];
  const from = group.units.find((unit) => unit.id === fromId) ?? group.units[0];
  const amount = parseNum(value);

  const changeGroup = (id) => {
    const next = UNIT_GROUPS.find((item) => item.id === id);
    if (!next) return;
    setGroupId(id);
    setFromId(next.units[0].id);
  };

  return (
    <CalcPage
      title="Conversor de unidades"
      description="Equivalências usuais de projeto. O valor digitado é convertido para todas as unidades do grupo."
    >
      <GlassCard radius="lg" className="space-y-4 p-5">
        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-muted">Grandeza</p>
          <Segmented
            className="mt-2"
            options={UNIT_GROUPS.map((item) => ({ id: item.id, label: item.label }))}
            value={group.id}
            onChange={changeGroup}
          />
        </div>

        <NumberField label="Valor" value={value} onChange={setValue} />

        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-muted">De</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {group.units.map((unit) => (
              <button
                key={unit.id}
                type="button"
                onClick={() => setFromId(unit.id)}
                aria-pressed={from.id === unit.id}
                className={
                  from.id === unit.id
                    ? "min-h-[38px] rounded-[12px] bg-brand px-3 text-[11.5px] font-semibold text-brand-ink"
                    : "min-h-[38px] rounded-[12px] border border-ink/10 px-3 text-[11.5px] font-semibold text-ink-muted"
                }
              >
                {unit.id}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      <GlassCard radius="lg" className="p-5">
        <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">
          <span className="num">{fmt(amount, 3)}</span> {from.id} equivale a
        </h2>

        <div className="mt-3 divide-y divide-ink/10">
          {group.units.map((unit) => (
            <div key={unit.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-[12px] font-semibold text-ink-soft">{unit.id}</span>
              <span className="num text-[14px] font-semibold text-ink">
                {fmt(convertValue(amount, from, unit), 4)}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-3 text-[11px] leading-snug text-ink-muted">
          Fatores com g = 9,80665 m/s². Resultados arredondados para leitura.
        </p>
      </GlassCard>
    </CalcPage>
  );
}