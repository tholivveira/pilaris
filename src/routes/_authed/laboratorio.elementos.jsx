import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import CalcPage from "@/components/laboratorio/CalcPage";
import NumberField from "@/components/laboratorio/NumberField";
import Segmented from "@/components/laboratorio/Segmented";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import Notice from "@/components/laboratorio/Notice";
import ElementViewer from "@/components/laboratorio/ElementViewer";
import ReportButton from "@/components/laboratorio/ReportButton";
import { useAppearance } from "@/components/theme/ThemeProvider";
import { ELEMENTS_3D, defaultsFor, resultsOf, sizeOf } from "@/lib/elements3d";
import { fmt, parseNum } from "@/lib/calculos";

export const Route = createFileRoute("/_authed/laboratorio/elementos")({
  head: () => ({ meta: [{ title: "Elementos 3D · Pilaris" }] }),
  component: ElementosPage,
});

const KIND_OPTIONS = ELEMENTS_3D.map(({ id, label }) => ({ id, label }));
const VIEW_OPTIONS = [
  { id: "concreto", label: "Concreto" },
  { id: "armadura", label: "Armadura" },
];

function buildItems(kind, results) {
  const items = [
    { label: "Volume", value: fmt(results.volume, 3), unit: "m³" },
    { label: "Peso próprio", value: fmt(results.weight, 1), unit: "kN" },
  ];

  if (kind === "viga") {
    items.push(
      { label: "Momento máx.", value: fmt(results.moment, 1), unit: "kN·m" },
      { label: "Cortante máx.", value: fmt(results.shear, 1), unit: "kN" },
      { label: "Tensão σ", value: fmt(results.stress, 2), unit: "MPa" },
    );
  } else if (kind === "laje") {
    items.push(
      { label: "Carga total", value: fmt(results.total, 1), unit: "kN" },
      { label: "Carga por m²", value: fmt(results.perArea, 2), unit: "kN/m²" },
    );
  } else {
    items.push({ label: "Tensão σ", value: fmt(results.stress, 2), unit: "MPa" });
  }

  return items;
}

function ElementosPage() {
  const { resolvedTheme } = useAppearance();
  const [kind, setKind] = useState("pilar");
  const [values, setValues] = useState(() => defaultsFor("pilar"));
  const [resetKey, setResetKey] = useState(0);
  const [view, setView] = useState("concreto");

  const spec = ELEMENTS_3D.find((item) => item.id === kind) ?? ELEMENTS_3D[0];

  const size = useMemo(() => {
    const parsed = {};
    spec.fields.forEach((field) => {
      parsed[field.key] = parseNum(values[field.key]);
    });
    return sizeOf(kind, parsed);
  }, [spec, kind, values]);

  const results = useMemo(() => resultsOf(kind, size, parseNum(values[spec.load.key])), [kind, size, spec, values]);
  const items = buildItems(kind, results);

  const blocks = [
    {
      heading: "Elemento",
      rows: [
        ["Tipo", spec.label],
        [spec.load.label, `${fmt(parseNum(values[spec.load.key]), 1)} ${spec.load.unit}`],
        ...spec.fields.map((field) => [field.label, `${fmt(parseNum(values[field.key]), 2)} ${field.unit}`]),
      ],
    },
    {
      heading: "Resultados",
      rows: items.map((item) => [item.label, `${item.value} ${item.unit}`]),
    },
    {
      heading: "Hipóteses",
      text: "Peso específico do concreto armado 25 kN/m³. Tensões calculadas com a seção bruta e comportamento elástico linear.",
    },
  ];

  const changeKind = (next) => {
    setKind(next);
    setValues(defaultsFor(next));
    setResetKey((key) => key + 1);
  };

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }));

  return (
    <CalcPage
      title="Elementos 3D"
      description="Ajuste dimensões e carga, gire o modelo e leia o resultado do elemento em escala real."
    >
      <GlassCard radius="lg" className="overflow-hidden">
        <div className="relative">
          <ElementViewer
            kind={kind}
            size={size}
            loaded={parseNum(values[spec.load.key]) > 0}
            xray={view === "armadura"}
            dark={resolvedTheme !== "light"}
            resetKey={resetKey}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between p-3">
            <span className="rounded-full border border-ink/10 bg-glass px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-ink-muted backdrop-blur">
              Prévia em escala
            </span>
            <span className="pointer-events-auto">
              <GlassButton
                variant="glass"
                size="icon"
                aria-label="Recentralizar vista"
                onClick={() => setResetKey((key) => key + 1)}
                className="h-9 w-9"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.9} />
              </GlassButton>
            </span>
          </div>
        </div>
        <div className="border-t border-ink/10 p-3">
          <Segmented options={VIEW_OPTIONS} value={view} onChange={setView} />
          {view === "armadura" ? (
            <p className="mt-2 px-1 text-[11.5px] text-ink-muted">
              Armadura ilustrativa: mostra a disposição típica das barras, sem dimensionamento.
            </p>
          ) : null}
        </div>
      </GlassCard>

      <GlassCard radius="lg" className="space-y-4 p-5">
        <Segmented options={KIND_OPTIONS} value={kind} onChange={changeKind} />

        <div className="sm:max-w-[240px]">
          <NumberField
            label={spec.load.label}
            unit={spec.load.unit}
            value={values[spec.load.key] ?? ""}
            onChange={(next) => update(spec.load.key, next)}
            hint={spec.load.hint}
          />
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {spec.fields.map((field) => (
            <NumberField
              key={field.key}
              label={field.label}
              unit={field.unit}
              value={values[field.key] ?? ""}
              onChange={(next) => update(field.key, next)}
            />
          ))}
        </div>
      </GlassCard>

      <GlassCard radius="lg" className="p-5">
        <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Resultados</h2>
        <div className="mt-3">
          <ResultGrid items={items} />
        </div>
        <p className="num mt-3 text-[11.5px] text-ink-muted">
          {fmt(size.x, 2)} × {fmt(size.y, 2)} × {fmt(size.z, 2)} m · γ = 25 kN/m³
        </p>
        <div className="mt-3">
          <Notice>
            {kind === "viga"
              ? "Momento e cortante de viga biapoiada com carga distribuída em todo o vão; σ = M/W na fibra mais solicitada."
              : kind === "laje"
                ? "Carga total = sobrecarga por m² somada ao peso próprio da laje."
                : "σ = N/A em compressão centrada, sem excentricidade nem flambagem."}{" "}
            Arraste o modelo para girar e use a roda para aproximar.
          </Notice>
        </div>
        <div className="mt-4">
          <ReportButton
            title="Elemento estrutural"
            subtitle={`${spec.label} · prévia em escala real`}
            blocks={blocks}
            filename="pilaris-elemento"
          />
        </div>
      </GlassCard>
    </CalcPage>
  );
}