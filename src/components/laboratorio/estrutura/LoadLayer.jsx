import { Arrow, Label } from "@/components/laboratorio/estrutura/SvgParts";
import { fmt } from "@/lib/calculos";

function DistributedLoad({ view, a, b, q }) {
  const x1 = view.X(a.x);
  const x2 = view.X(b.x);
  const y1 = view.Y(a.y) - 14;
  const y2 = view.Y(b.y) - 14;
  const count = Math.max(2, Math.round(Math.abs(x2 - x1) / 30));
  return (
    <g>
      <line x1={x1} y1={y1 - 22} x2={x2} y2={y2 - 22} strokeWidth={1.4} className="stroke-ink-soft" />
      {Array.from({ length: count + 1 }, (_, i) => (
        <Arrow
          key={i}
          x={x1 + ((x2 - x1) * i) / count}
          y={y1 + ((y2 - y1) * i) / count}
          dx={0}
          dy={22}
          width={1.2}
          className="fill-ink-soft stroke-ink-soft"
        />
      ))}
      <Label x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 29}>
        {fmt(q, 1)} kN/m
      </Label>
    </g>
  );
}

export function LoadLayer({ view, model }) {
  const byId = new Map(model.nodes.map((node) => [node.id, node]));
  return (
    <g>
      {model.members.map((member) => {
        const a = byId.get(member.a);
        const b = byId.get(member.b);
        return member.q > 0 && a.x !== b.x ? (
          <DistributedLoad key={member.id} view={view} a={a} b={b} q={member.q} />
        ) : null;
      })}
      {model.nodes.map((node) => {
        const x = view.X(node.x);
        const y = view.Y(node.y);
        const down = Math.sign(node.fy);
        const right = Math.sign(node.fx);
        return (
          <g key={node.id}>
            {down ? (
              <>
                <Arrow x={x} y={y - 12 * down} dx={0} dy={46 * down} width={2.4} />
                <Label x={x + 8} y={y - 48 * down} anchor="start">{fmt(Math.abs(node.fy), 1)} kN</Label>
              </>
            ) : null}
            {right ? (
              <>
                <Arrow x={x - 12 * right} y={y} dx={46 * right} dy={0} width={2.4} />
                <Label x={x - 36 * right} y={y - 9}>{fmt(Math.abs(node.fx), 1)} kN</Label>
              </>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

export function ReactionLayer({ view, reactions }) {
  return reactions.map(({ id, x, y, support, rx, ry, m }) => {
    const px = view.X(x);
    const top = view.Y(y) + (support === "fixed" ? 28 : 46);
    const lines = [`${ry < 0 ? "↓" : "↑"} ${fmt(Math.abs(ry), 1)} kN`];
    if (Math.abs(rx) > 0.05) lines.push(`${rx < 0 ? "←" : "→"} ${fmt(Math.abs(rx), 1)} kN`);
    if (support === "fixed" && Math.abs(m) > 0.05) lines.push(`${m < 0 ? "↻" : "↺"} ${fmt(Math.abs(m), 1)} kN·m`);
    return lines.map((text, i) => (
      <Label key={`${id}-${i}`} x={px} y={top + i * 14} className="text-[10.5px]">
        {text}
      </Label>
    ));
  });
}

/** Nome e comprimento de cada barra. */
export function NameLayer({ view, model, names }) {
  const byId = new Map(model.nodes.map((node) => [node.id, node]));
  return model.members.map((member) => {
    const a = byId.get(member.a);
    const b = byId.get(member.b);
    const vertical = names.get(member.id).startsWith("P");
    const x = (view.X(a.x) + view.X(b.x)) / 2;
    // Nos pilares o texto fica do lado de dentro, para não sair da tela.
    const inward = x > view.width / 2 ? -1 : 1;
    return (
      <Label
        key={member.id}
        x={x + (vertical ? 24 * inward : 0)}
        y={(view.Y(a.y) + view.Y(b.y)) / 2 + (vertical ? 4 : 52)}
        anchor={vertical ? (inward > 0 ? "start" : "end") : "middle"}
        className="fill-ink-soft text-[10.5px]"
      >
        {names.get(member.id)} · {fmt(Math.hypot(b.x - a.x, b.y - a.y), 1)} m
      </Label>
    );
  });
}