import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import ParamSlider from "@/components/laboratorio/ParamSlider";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useDailyGoals } from "@/hooks/use-daily-goals";

function GoalForm({ goals, onClose }) {
  const [minutes, setMinutes] = useState(goals.minutes);
  const [lessons, setLessons] = useState(goals.lessons);
  const [calcs, setCalcs] = useState(goals.calcs);

  return (
    <div className="space-y-5">
      <ParamSlider label="Tempo de estudo" unit="min" min={10} max={240} step={5} value={minutes} onChange={(value) => setMinutes(Math.round(value))} />
      <ParamSlider label="Aulas concluídas" unit="aulas" min={0} max={10} value={lessons} onChange={(value) => setLessons(Math.round(value))} />
      <ParamSlider label="Cálculos no Laboratório" unit="cálc." min={0} max={20} value={calcs} onChange={(value) => setCalcs(Math.round(value))} />
      <GlassButton size="sm" disabled={goals.save.isPending} onClick={() => goals.save.mutate({ minutes, lessons, calcs }, { onSuccess: onClose })}>
        {goals.save.isPending ? "Salvando" : "Salvar metas"}
      </GlassButton>
    </div>
  );
}

export default function GoalDialog() {
  const goals = useDailyGoals();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="inline-flex min-h-[40px] items-center gap-1.5 text-[12.5px] font-semibold text-ink-soft transition-colors hover:text-ink">
          <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
          Ajustar metas
        </button>
      </DialogTrigger>
      <DialogContent className="w-[calc(100%-2rem)] rounded-[24px] border-ink/15 bg-surface-solid text-ink sm:rounded-[24px]">
        <div>
          <DialogTitle className="font-heading text-[18px] font-extrabold text-ink">Metas diárias</DialogTitle>
          <DialogDescription className="mt-2 text-[13px] text-ink-muted">Tudo é contado sozinho enquanto você estuda. Use zero para tirar aulas ou cálculos da meta.</DialogDescription>
        </div>
        <GoalForm goals={goals} onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}