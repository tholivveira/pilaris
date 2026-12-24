import MemberShape from "@/components/laboratorio/estrutura/MemberShape";
import { LoadLayer, NameLayer, ReactionLayer } from "@/components/laboratorio/estrutura/LoadLayer";
import { Grid, Support } from "@/components/laboratorio/estrutura/SvgParts";

/** Barra sem resultado (estrutura ainda instável): só a geometria. */
const plainSamples = (model) => {
  const byId = new Map(model.nodes.map((node) => [node.id, node]));
  return model.members.map(({ id, a, b }) => ({
    id,
    samples: [a, b].map((node) => ({ x: byId.get(node).x, y: byId.get(node).y, dx: 0, dy: 0, util: 0 })),
  }));
};

/** Desenho completo da estrutura, usado pelo editor e pela simulação dinâmica. */
export default function FrameDrawing({
  view,
  model,
  names,
  members,
  reactions = [],
  mode = "deformada",
  factor = 0,
  maxStress = 1,
  selected = null,
  show = { loads: true, reactions: true, names: true },
}) {
  const items = members ?? plainSamples(model);
  const shown = members ? mode : "deformada";
  const peak = ["M", "V", "N"].includes(shown)
    ? Math.max(...items.flatMap(({ samples }) => samples.map((item) => Math.abs(item[shown]))))
    : 0;

  return (
    <>
      <Grid view={view} />
      {show.loads ? <LoadLayer view={view} model={model} /> : null}
      {items.map(({ id, samples }) => (
        <MemberShape
          key={id}
          view={view}
          samples={samples}
          mode={shown}
          factor={factor}
          peak={peak}
          maxStress={maxStress}
          selected={selected?.type === "member" && selected.id === id}
        />
      ))}
      {model.nodes.map((node) => {
        const x = view.X(node.x);
        const y = view.Y(node.y);
        const active = selected?.type === "node" && selected.id === node.id;
        return (
          <g key={node.id}>
            {node.support ? <Support type={node.support} x={x} y={y} /> : null}
            {active ? <circle cx={x} cy={y} r={13} className="fill-ink/15 stroke-ink" strokeWidth={1.4} /> : null}
            <circle cx={x} cy={y} r={4.5} strokeWidth={2} className="fill-surface stroke-ink" />
          </g>
        );
      })}
      {show.names ? <NameLayer view={view} model={model} names={names} /> : null}
      {show.reactions ? <ReactionLayer view={view} reactions={reactions} /> : null}
    </>
  );
}