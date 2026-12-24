import { money } from "@/lib/budget";
import { fmt } from "@/lib/calculos";

const cell = (value, unit) => (value ? `${fmt(value, 2)} ${unit}` : "—");
const HEAD = ["Peça", "Seção", "Compr.", "Concreto", "Aço", "Fôrma", "Madeira", "Custo"];

/** Uma linha por barra desenhada, com quantidades já acrescidas da perda. */
export default function BudgetTable({ budget }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5">
      <table className="w-full min-w-[720px] border-collapse text-right">
        <thead>
          <tr className="text-[11.5px] text-ink-muted">
            {HEAD.map((label, i) => (
              <th key={label} scope="col" className={`py-2 pl-3 font-semibold first:pl-0 ${i < 2 ? "text-left" : ""}`}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {budget.rows.map(({ id, name, section, length, amounts, cost }) => (
            <tr key={id} className="num border-t border-ink/10 text-[12.5px] text-ink-soft">
              <th scope="row" className="py-3 text-left font-heading text-[13.5px] font-extrabold text-ink">{name}</th>
              <td className="whitespace-nowrap py-3 pl-3 text-left">{section}</td>
              <td className="whitespace-nowrap py-3 pl-3">{fmt(length, 2)} m</td>
              <td className="whitespace-nowrap py-3 pl-3">{cell(amounts.concreto, "m³")}</td>
              <td className="whitespace-nowrap py-3 pl-3">{cell(amounts.armadura ?? amounts.perfil, "kg")}</td>
              <td className="whitespace-nowrap py-3 pl-3">{cell(amounts.forma, "m²")}</td>
              <td className="whitespace-nowrap py-3 pl-3">{cell(amounts.madeira, "m³")}</td>
              <td className="whitespace-nowrap py-3 pl-3 font-semibold text-ink">{money(cost)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-ink/25">
            <th scope="row" colSpan={7} className="py-3.5 text-left font-heading text-[14px] font-extrabold text-ink">
              Total de materiais
            </th>
            <td className="num whitespace-nowrap py-3.5 pl-3 text-[15px] font-semibold text-ink">{money(budget.total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}