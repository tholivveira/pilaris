const WALL_X = 52;
const SPAN = 236;
const BEAM_Y = 64;

export default function CantileverDiagram({ L = 1, type = "distribuida" }) {
  const end = WALL_X + SPAN;
  const positions =
    type === "distribuida" ? Array.from({ length: 7 }, (_, index) => WALL_X + (SPAN * index) / 6) : [end];

  return (
    <svg viewBox="0 0 320 142" className="w-full text-ink" role="img" aria-label="Diagrama da viga em balanço">
      <line x1={WALL_X} y1={BEAM_Y - 34} x2={WALL_X} y2={BEAM_Y + 32} stroke="currentColor" strokeWidth="2" />
      {Array.from({ length: 7 }, (_, index) => {
        const y = BEAM_Y - 30 + index * 10;
        return (
          <line
            key={y}
            x1={WALL_X - 12}
            y1={y + 8}
            x2={WALL_X}
            y2={y}
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.55"
          />
        );
      })}

      <rect x={WALL_X} y={BEAM_Y} width={SPAN} height={7} rx="2" fill="hsl(var(--ink) / 0.85)" />

      {type === "distribuida" ? (
        <line x1={WALL_X} y1={26} x2={end} y2={26} stroke="currentColor" strokeWidth="1.3" />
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
        x={type === "distribuida" ? WALL_X : end}
        y={19}
        textAnchor={type === "distribuida" ? "start" : "middle"}
        fontSize="8.5"
        fill="currentColor"
        className="num"
      >
        {type === "distribuida" ? "q kN/m" : "P kN"}
      </text>

      <text x={WALL_X + 6} y={BEAM_Y + 40} fontSize="8" fill="currentColor" className="num">
        engaste
      </text>

      <line
        x1={WALL_X}
        y1={BEAM_Y + 56}
        x2={end}
        y2={BEAM_Y + 56}
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity="0.55"
      />
      <line x1={WALL_X} y1={BEAM_Y + 50} x2={WALL_X} y2={BEAM_Y + 62} stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <line x1={end} y1={BEAM_Y + 50} x2={end} y2={BEAM_Y + 62} stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <text x={(WALL_X + end) / 2} y={BEAM_Y + 72} textAnchor="middle" fontSize="8.5" fill="currentColor" className="num">
        L = {L} m
      </text>
    </svg>
  );
}