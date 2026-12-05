import GlassCard from "@/components/glass/GlassCard";
import LessonRow from "@/components/cursos/LessonRow";

export default function TrackModules({ modules }) {
  let counter = 0;

  return (
    <div className="space-y-4">
      {modules.map((group) => (
        <GlassCard key={group.name} radius="lg" className="p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.02em] text-ink">{group.name}</h2>
            <p className="num text-[10px] uppercase tracking-[0.16em] text-ink-muted">{group.lessons.length} aulas</p>
          </div>
          <div className="mt-2 space-y-0.5">
            {group.lessons.map((lesson) => {
              counter += 1;
              return <LessonRow key={lesson.id} lesson={lesson} index={counter} />;
            })}
          </div>
        </GlassCard>
      ))}
    </div>
  );
}