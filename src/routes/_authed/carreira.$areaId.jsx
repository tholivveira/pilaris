import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, Columns3 } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import { glassButton } from "@/components/glass/GlassButton";
import BackLink from "@/components/carreira/BackLink";
import ProfileBars from "@/components/carreira/ProfileBars";
import { careerById } from "@/lib/carreiras";

export const Route = createFileRoute("/_authed/carreira/$areaId")({
  loader: ({ params }) => {
    const career = careerById(params.areaId);
    if (!career) throw notFound();
    return career;
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? "Carreira"} · Pilaris` }] }),
  component: AreaPage,
});

const LISTS = [
  ["routine", "Rotina de trabalho"],
  ["skills", "O que desenvolver"],
  ["software", "Ferramentas"],
  ["employers", "Onde trabalhar"],
  ["norms", "Normas e referências"],
];

function AreaPage() {
  const career = Route.useLoaderData();
  const rival = career.id === "obras" ? "estruturas" : "obras";

  return (
    <div className="space-y-4">
      <BackLink />
      <GlassCard radius="lg" className="p-6 sm:p-8">
        <h1 className="display-title text-[28px] text-ink sm:text-[34px]">{career.title}</h1>
        <p className="mt-2 text-[15px] font-semibold text-ink-soft">{career.tagline}</p>
        <p className="mt-3 max-w-[60ch] text-[14px] leading-relaxed text-ink-soft">{career.summary}</p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link to="/carreira/comparar" search={{ areas: `${career.id},${rival}` }} className={glassButton()}>
            <Columns3 className="h-4 w-4" strokeWidth={2} />
            Comparar esta área
          </Link>
          <Link to={career.lab.to} className={glassButton({ variant: "glass" })}>
            {career.lab.label}
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>
      </GlassCard>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <GlassCard radius="lg" className="p-5 sm:p-6">
          <h2 className="mb-4 font-heading text-[17px] font-extrabold text-ink">Perfil da área</h2>
          <ProfileBars profile={career.profile} />
          <p className="mt-4 text-[11.5px] leading-relaxed text-ink-muted">Avaliação editorial do Pilaris. A rotina varia conforme a empresa.</p>
        </GlassCard>
        <GlassCard radius="lg" className="p-5 sm:p-6">
          <h2 className="font-heading text-[17px] font-extrabold text-ink">Caminho profissional</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{career.entry}</p>
          <ol className="mt-4 space-y-3">
            {career.steps.map((step, index) => (
              <li key={step} className="flex items-center gap-3 text-[13.5px] font-semibold text-ink">
                <span className="num grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink/20 text-[12px]">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </GlassCard>
      </div>

      <GlassCard radius="lg" className="grid gap-x-8 gap-y-6 p-5 sm:grid-cols-2 sm:p-6">
        {LISTS.map(([key, title]) => (
          <section key={key}>
            <h2 className="font-heading text-[15px] font-extrabold text-ink">{title}</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-ink-soft">
              {career[key].map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </section>
        ))}
      </GlassCard>
    </div>
  );
}