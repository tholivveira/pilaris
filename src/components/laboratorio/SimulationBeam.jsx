export default function SimulationBeam({ system, load, L, points, deltaMm, factor = 1 }) {
  const X0 = 34;
  const SPAN = 250;
  const BEAM_Y = 54;
  const AMP = 20;
  const x1 = X0 + SPAN;
  const px = (x) => X0 + (L > 0 ? Math.min(Math.max(x / L, 0), 1) : 0) * SPAN;
  const peak = deltaMm > 0 ? deltaMm : 1;

  const curve = points
    .map((point) => {
      const depth = (Math.abs(point.d) * 1000 * factor) / peak;
      return `${px(point.x).toFixed(1)},${(BEAM_Y + 9 + depth * AMP).toFixed(1)}`;
    })
    .join(" ");

  const distributed = load === "distribuida";
  const arrowXs = distributed
    ? Array.from({ length: 7 }, (_, index) => X0 + (SPAN * index) / 6)
    : [system === "balanco" ? x1 : X0 + SPAN / 2];

  return (
    <svg viewBox="0 0 320 128" className="w-full text-ink" role="img" aria-label="Simulação de carregamento">
      {system === "balanco" ? (
        <g>
          <line x1={X0} y1={BEAM_Y - 30} x2={X0} y2={BEAM_Y + 20} stroke="currentColor" strokeWidth="2" />
          {Array.from({ length: 6 }, (_, index) => {
            const y = BEAM_Y - 28 + index * 9;
            return (
              <line
                key={y}
                x1={X0 - 11}
                y1={y + 7}
                x2={X0}
                y2={y}
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.5"
              />
            );
          })}
        </g>
      ) : (
        [X0, x1].map((x) => (
          <g key={x}>
            <path
              d={`M${x - 8} ${BEAM_Y + 7} L${x + 8} ${BEAM_Y + 7} L${x} ${BEAM_Y + 19} Z`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <line x1={x - 12} y1={BEAM_Y + 21} x2={x + 12} y2={BEAM_Y + 21} stroke="currentColor" strokeWidth="1.3" />
          </g>
        ))
      )}

      <line
        x1={X0}
        y1={BEAM_Y + 6}
        x2={x1}
        y2={BEAM_Y + 6}
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="4 4"
        opacity="0.35"
      />

      <rect x={X0} y={BEAM_Y} width={SPAN} height={6} rx="2" fill="hsl(var(--ink) / 0.85)" />

      <polyline
        points={curve}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {distributed ? <line x1={X0} y1={22} x2={x1} y2={22} stroke="currentColor" strokeWidth="1.2" /> : null}

      {arrowXs.map((x) => (
        <g key={x}>
          <line x1={x} y1={22} x2={x} y2={BEAM_Y - 4} stroke="currentColor" strokeWidth="1.2" />
          <path
            d={`M${x - 3} ${BEAM_Y - 10} L${x} ${BEAM_Y - 4} L${x + 3} ${BEAM_Y - 10}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}

      <text
        x={distributed ? X0 : arrowXs[0]}
        y={15}
        textAnchor={distributed ? "start" : "middle"}
        fontSize="8.5"
        fill="currentColor"
        className="num"
      >
        {distributed ? "q kN/m" : "P kN"}
      </text>

      <text x={X0} y={BEAM_Y + 36} fontSize="8" fill="currentColor" className="num" opacity="0.6">
        L = {L} m
      </text>
      <text x={x1} y={BEAM_Y + 36} textAnchor="end" fontSize="8.5" fill="currentColor" className="num" fontWeight="600">
        δ = {(deltaMm * factor).toFixed(1)} mm
      </text>
    </svg>
  );
}