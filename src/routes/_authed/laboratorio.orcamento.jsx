import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PenTool } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import { glassButton } from "@/components/glass/GlassButton";
import CalcPage from "@/components/laboratorio/CalcPage";
import Notice from "@/components/laboratorio/Notice";
import NumberField from "@/components/laboratorio/NumberField";
import ParamSlider from "@/components/laboratorio/ParamSlider";
import ReportButton from "@/components/laboratorio/ReportButton";
import Segmented from "@/components/laboratorio/Segmented";
import BudgetTable from "@/components/laboratorio/orcamento/BudgetTable";
import MaterialShare from "@/components/laboratorio/orcamento/MaterialShare";
import { useStructure } from "@/hooks/use-structure";
import { DEFAULT_PRICES, PRICES, buildBudget, money, readPrices, savePrices } from "@/lib/budget";
import { fmt } from "@/lib/calculos";

export const Route = createFileRoute("/_authed/laboratorio/orcamento")({
  head: () => ({ meta: [{ title: "Orçamento de materiais · Pilaris" }] }),
  component: OrcamentoPage,
});

const SCOPES = [
  { id: "vigas", label: "Só vigas" },
  { id: "todas", label: "Vigas e pilares" },
];
const TITLE = "font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink";

function OrcamentoPage() {
  const { model } = useStructure();
  const [scope, setScope] = useState("vigas");
  const [prices, setPrices] = useState(DEFAULT_PRICES);
  const [beam, setBeam] = useState(100);
  const [column, setColumn] = useState(120);
  const [waste, setWaste] = useState(8);

  useEffect(() => setPrices(readPrices()), []);

  const withColumns = scope === "todas";
  const budget = useMemo(
    () => buildBudget(model, { prices, rates: { beam, column }, waste, withColumns }),
    [model, prices, beam, column, waste, withColumns],
  );
  const setPrice = (id, value) => {
    const next = { ...prices, [id]: value };
    setPrices(next);
    savePrices(next);
  };

  const blocks = [
    {
      heading: "Peças",
      rows: budget.rows.map((row) => [`${row.name} - ${row.section}, ${fmt(row.length, 2)} m`, money(row.cost)]),
    },
    {
      heading: "Materiais",
      rows: [
        ...budget.materials.map((item) => [`${item.label}: ${fmt(item.amount, 2)} ${item.unit}`, money(item.cost)]),
        ["Total", money(budget.total)],
      ],
    },
    {
      heading: "Critérios",
      rows: [
        ["Perda considerada", `${fmt(waste, 0)} %`],
        ["Taxa de aço em vigas", `${beam} kg/m³`],
        ...(withColumns ? [["Taxa de aço em pilares", `${column} kg/m³`]] : []),
      ],
    },
  ];

  return (
    <CalcPage title="Orçamento de materiais" description="Tabela de custos calculada a partir da estrutura que está no seu editor.">
      <GlassCard radius="lg" className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-[260px]">
            <Segmented options={SCOPES} value={scope} onChange={setScope} />
          </div>
          <Link to="/laboratorio/portico" className={glassButton({ variant: "glass", size: "sm" })}>
            <PenTool className="h-4 w-4" strokeWidth={1.9} />
            Editar estrutura
          </Link>
        </div>
        {budget.rows.length ? (
          <>
            <BudgetTable budget={budget} />
            <ReportButton
              title="Orçamento de materiais"
              subtitle={`${budget.rows.length} peças, ${fmt(budget.length, 1)} m no total`}
              blocks={blocks}
              note="Estimativa de estudo com preços informados pelo usuário. Não inclui mão de obra, escoramento, frete, impostos nem BDI."
              filename="pilaris-orcamento"
            />
          </>
        ) : (
          <Notice tone="warn">
            {model.members.length ? "O desenho não tem vigas. Inclua os pilares ou desenhe uma viga no editor." : "Ainda não há estrutura. Desenhe vigas no editor para gerar o orçamento."}
          </Notice>
        )}
      </GlassCard>

      <div className="grid items-start gap-5 md:grid-cols-2">
        <GlassCard radius="lg" className="space-y-4 p-5">
          <h2 className={TITLE}>Preços e critérios</h2>
          <Notice>Os preços iniciais são ilustrativos. Troque pelos da sua região, como os do SINAPI ou de um fornecedor.</Notice>
          <div className="grid gap-3 sm:grid-cols-2">
            {PRICES.map(({ id, label, unit }) => (
              <NumberField key={id} label={label} unit={unit} value={prices[id]} onChange={(value) => setPrice(id, value)} />
            ))}
          </div>
          <ParamSlider label="Perda de material" unit="%" min={0} max={30} value={waste} onChange={setWaste} />
          <ParamSlider label="Aço nas vigas" unit="kg/m³" min={40} max={250} step={5} value={beam} onChange={setBeam} />
          {withColumns ? (
            <ParamSlider label="Aço nos pilares" unit="kg/m³" min={40} max={300} step={5} value={column} onChange={setColumn} />
          ) : null}
        </GlassCard>
        {budget.rows.length ? (
          <GlassCard radius="lg" className="space-y-4 p-5">
            <h2 className={TITLE}>Peso de cada material</h2>
            <MaterialShare materials={budget.materials} total={budget.total} />
            <p className="text-[12px] leading-relaxed text-ink-muted">
              Só materiais: mão de obra, escoramento, frete, impostos e BDI ficam de fora. Os comprimentos vão de eixo a eixo, então o encontro entre viga e pilar é contado nas duas peças. O aço é estimado por taxa, não por dimensionamento.
            </p>
          </GlassCard>
        ) : null}
      </div>
    </CalcPage>
  );
}