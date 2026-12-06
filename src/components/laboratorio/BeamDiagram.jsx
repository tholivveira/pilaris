const X0 = 32;
const SPAN = 256;
const BEAM_Y = 64;

export default function BeamDiagram({ L = 1, type = "distribuida", a = 0 }) {
  const x1 = X0 + SPAN;
  const ratio = L > 0 ? Math.min(Math.max(a / L, 0), 1) : 0;
  const positions =
    type === "distribuida"
      ? Array.from({ length: 7 }, (_, index) => X0 + (SPAN * index) / 6)
      : [type === "centro" ? X0 + SPAN / 2 : X0 + ratio * SPAN];

  return (
    <svg viewBox="0 0 320 142" className="w-full text-ink" role="img" aria-label="Diagrama da viga biapoiada">
      <rect x={X0} y={BEAM_Y} width={SPAN} height={7} rx="2" fill="hsl(var(--ink) / 0.85)" />

      {[X0, x1].map((x, index) => (
        <g key={x}>
          <path
            d={`M${x - 9} ${BEAM_Y + 8} L${x + 9} ${BEAM_Y + 8} L${x} ${BEAM_Y + 23} Z`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <line x1={x - 13} y1={BEAM_Y + 25} x2={x + 13} y2={BEAM_Y + 25} stroke="currentColor" strokeWidth="1.3" />
          <text x={x} y={BEAM_Y + 38} textAnchor="middle" fontSize="8" fill="currentColor" className="num">
            {index === 0 ? "Ra" : "Rb"}
          </text>
        </g>
      ))}

      {type === "distribuida" ? (
        <line x1={X0} y1={26} x2={x1} y2={26} stroke="currentColor" strokeWidth="1.3" />
      ) : null}

      {positions.map((x) => (
        <g key={x}>
          <line x1={x} y1={26} x2={x} y2={BEAM_Y - 3} stroke="currentColor" strokeWidth="1.2" />
          <path
            d={`M${x - 3} ${BEAM_Y - 9} L${x} ${BEAM_Y - 3} L${x + 3} ${BEAM_Y - 9}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}

      <text
        x={type === "distribuida" ? X0 : positions[0]}
        y={19}
        textAnchor={type === "distribuida" ? "start" : "middle"}
        fontSize="8.5"
        fill="currentColor"
        className="num"
      >
        {type === "distribuida" ? "q kN/m" : "P kN"}
      </text>

      <line
        x1={X0}
        y1={BEAM_Y + 56}
        x2={x1}
        y2={BEAM_Y + 56}
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity="0.55"
      />
      <line x1={X0} y1={BEAM_Y + 50} x2={X0} y2={BEAM_Y + 62} stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <line x1={x1} y1={BEAM_Y + 50} x2={x1} y2={BEAM_Y + 62} stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <text x={(X0 + x1) / 2} y={BEAM_Y + 72} textAnchor="middle" fontSize="8.5" fill="currentColor" className="num">
        L = {L} m
      </text>
    </svg>
  );
}