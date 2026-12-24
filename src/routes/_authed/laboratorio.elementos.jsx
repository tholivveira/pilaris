import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import CalcPage from "@/components/laboratorio/CalcPage";
import NumberField from "@/components/laboratorio/NumberField";
import Segmented from "@/components/laboratorio/Segmented";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import Notice from "@/components/laboratorio/Notice";
import ElementViewer from "@/components/laboratorio/ElementViewer";
import ElementViewPanel from "@/components/laboratorio/ElementViewPanel";
import ReportButton from "@/components/laboratorio/ReportButton";
import { useAppearance } from "@/components/theme/ThemeProvider";
import { ELEMENTS_3D, defaultsFor, resultsOf, sizeOf } from "@/lib/elements3d";
import { EXTRA_ELEMENTS } from "@/lib/elements-extra";
import { fmt, parseNum } from "@/lib/calculos";

export const Route = createFileRoute("/_authed/laboratorio/elementos")({
  head: () => ({ meta: [{ title: "Elementos 3D · Pilaris" }] }),
  component: ElementosPage,
});

const KIND_OPTIONS = ELEMENTS_3D.map(({ id, label }) => ({ id, label }));

/** Textos exibidos sobre as setas de carga e de reação no modelo. */
function forceTexts(kind, load, results) {
  // O empuxo do solo existe mesmo sem sobrecarga.
  if (!(load > 0) && kind !== "arrimo") return { loadText: "", reactionText: "" };
  if (results.items) return results;
  if (kind === "viga") {
    return { loadText: `q = ${fmt(load, 1)} kN/m`, reactionText: `R = ${fmt(results.shear, 1)} kN` };
  }
  if (kind === "laje") {
    return { loadText: `q = ${fmt(load, 1)} kN/m²`, reactionText: `ΣR = ${fmt(results.total, 1)} kN` };
  }
  return { loadText: `N = ${fmt(load, 1)} kN`, reactionText: `R = ${fmt(load, 1)} kN` };
}

function buildItems(kind, results) {
  if (results.items) return results.items;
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
  const [view, setView] = useState({ id: "perspectiva", key: 0 });
  const [mode, setMode] = useState("concreto");
  const [forces, setForces] = useState(true);
  const [sizes, setSizes] = useState(true);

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
  const { loadText, reactionText } = forceTexts(kind, parseNum(values[spec.load.key]), results);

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
      text: `Peso específico do concreto armado 25 kN/m³. ${
        EXTRA_ELEMENTS[kind]?.note ?? "Tensões calculadas com a seção bruta e comportamento elástico linear."
      }`,
    },
  ];

  const goTo = (id) => setView((current) => ({ id, key: current.key + 1 }));

  const changeKind = (next) => {
    setKind(next);
    setValues(defaultsFor(next));
    goTo("perspectiva");
  };

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }));

  return (
    <CalcPage
      title="Elementos 3D"
      description="Ajuste dimensões e carga, gire o modelo e leia o resultado do elemento em escala real."
    >
      <GlassCard radius="lg" className="overflow-hidden">
        <ElementViewer
          kind={kind}
          size={size}
          mode={mode}
          loadText={forces ? loadText : ""}
          reactionText={forces ? reactionText : ""}
          showSizes={sizes}
          dark={resolvedTheme !== "light"}
          view={view}
          onReset={() => goTo("perspectiva")}
        />
        <ElementViewPanel
          mode={mode}
          onMode={setMode}
          viewId={view.id}
          onView={goTo}
          forces={forces}
          onForces={setForces}
          sizes={sizes}
          onSizes={setSizes}
        />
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
            {EXTRA_ELEMENTS[kind]
              ? EXTRA_ELEMENTS[kind].note
              : kind === "viga"
              ? "Momento e cortante de viga biapoiada com carga distribuída em todo o vão; σ = M/W na fibra mais solicitada."
              : kind === "laje"
                ? "Carga total = sobrecarga por m² somada ao peso próprio da laje."
                : "σ = N/A em compressão centrada, sem excentricidade nem flambagem."}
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