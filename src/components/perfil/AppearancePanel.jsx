import { Monitor, Sparkles } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import ThemePicker from "@/components/perfil/ThemePicker";
import SettingRow from "@/components/perfil/SettingRow";
import { useAppearance } from "@/components/theme/ThemeProvider";

export default function AppearancePanel() {
  const { glass, setGlass, layout, setLayout } = useAppearance();

  return (
    <GlassCard radius="lg" className="p-5 sm:p-7">
      <p className="eyebrow">Aparência</p>
      <h2 className="mt-2 font-heading text-[18px] font-extrabold tracking-[-0.02em] text-ink">Tema e interface</h2>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">
        Salvo neste aparelho e aplicado em todas as telas.
      </p>

      <div className="mt-5">
        <ThemePicker />
      </div>

      <div className="mt-2 divide-y divide-ink/10">
        <SettingRow
          icon={Sparkles}
          title="Liquid Glass"
          description={glass ? "Vidro translúcido com desfoque nas superfícies." : "Superfícies sólidas, sem desfoque."}
          checked={glass}
          onChange={setGlass}
        />
        <SettingRow
          icon={Monitor}
          title="Modo computador"
          description="Amplia o layout para aproveitar telas grandes."
          checked={layout === "wide"}
          onChange={(value) => setLayout(value ? "wide" : "auto")}
        />
      </div>
    </GlassCard>
  );
}