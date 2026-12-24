import { Link } from "@tanstack/react-router";
import { PROFILE_AXES } from "@/lib/carreiras";

const ROWS = [
  ["Entrada", (career) => career.entry],
  ["Rotina", (career) => career.routine.join("; ")],
  ["Competências", (career) => career.skills.join(", ")],
  ["Ferramentas", (career) => career.software.join(", ")],
  ["Onde trabalhar", (career) => career.employers.join(", ")],
  ["Normas", (career) => career.norms.join(", ")],
  ["Topo da carreira", (career) => career.steps.at(-1)],
];

export default function CompareTable({ careers }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] table-fixed border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-ink/15 align-bottom">
            <th scope="col" className="w-[130px] py-3 pr-3 font-semibold text-ink-muted">Critério</th>
            {careers.map((career) => (
              <th key={career.id} scope="col" className="px-3 py-3 font-heading text-[14.5px] font-extrabold text-ink">
                <Link to="/carreira/$areaId" params={{ areaId: career.id }} className="hover:underline">
                  {career.title}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PROFILE_AXES.map(({ key, label }) => {
            const best = Math.max(...careers.map((career) => career.profile[key]));
            return (
              <tr key={key} className="border-b border-ink/10">
                <th scope="row" className="py-2.5 pr-3 font-medium text-ink-muted">{label}</th>
                {careers.map((career) => (
                  <td key={career.id} className={career.profile[key] === best ? "num px-3 py-2.5 font-bold text-ink" : "num px-3 py-2.5 text-ink-muted"}>
                    {career.profile[key]}/5
                  </td>
                ))}
              </tr>
            );
          })}
          {ROWS.map(([label, read]) => (
            <tr key={label} className="border-b border-ink/10 align-top last:border-0">
              <th scope="row" className="py-3 pr-3 font-medium text-ink-muted">{label}</th>
              {careers.map((career) => (
                <td key={career.id} className="px-3 py-3 leading-relaxed text-ink-soft">{read(career)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}