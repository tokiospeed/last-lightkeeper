import { CONSTELLATIONS } from '../systems/landscape';
import { drawStars } from '../systems/particles';
import { Hit } from './Hit';
import { Layer } from './Layer';
import { useWorldCanvas } from './useWorldCanvas';

export function StarField({
  active,
  onPick,
}: {
  active: string | null;
  onPick: (id: string) => void;
}) {
  const { ref, fallback } = useWorldCanvas(drawStars);
  return (
    <Layer depth={0.08}>
      <div className="reveal reveal-stars">
        <canvas ref={ref} className="field stars" aria-hidden="true" />
        {fallback && (
          <svg className="art" viewBox="0 0 1600 900" aria-hidden="true">
            {CONSTELLATIONS.flatMap((group) =>
              group.stars.map(([x, y], index) => (
                <circle key={`${group.id}-f-${index}`} cx={x} cy={y} r="1.2" fill="#D5D7E4" />
              )),
            )}
          </svg>
        )}
        <svg className="art" viewBox="0 0 1600 900">
          {CONSTELLATIONS.map((group) => {
            const open = active === group.id;
            return (
              <g key={group.id}>
                {open && (
                  <g className="constellation" data-constellation={group.id}>
                    {group.lines.map(([a, b], index) => {
                      const p = group.stars[a];
                      const q = group.stars[b];
                      if (!p || !q) return null;
                      return (
                        <line
                          key={index}
                          className="const-line"
                          x1={p[0]}
                          y1={p[1]}
                          x2={q[0]}
                          y2={q[1]}
                        />
                      );
                    })}
                    <line
                      x1={group.stars[group.bright]?.[0] ?? group.label[0]}
                      y1={(group.stars[group.bright]?.[1] ?? group.label[1]) - 8}
                      x2={group.label[0] - 8}
                      y2={group.label[1] + 4}
                      stroke="#9B91B8"
                      strokeWidth="0.6"
                      opacity="0.7"
                    />
                    <text className="star-label" x={group.label[0]} y={group.label[1]}>
                      {group.name}
                    </text>
                    <text
                      className="star-note"
                      x={group.label[0]}
                      y={group.label[1] + 14}
                    >
                      {group.note}
                    </text>
                  </g>
                )}
                {group.stars.map(([x, y], index) => (
                  <circle
                    key={`${group.id}-s-${index}`}
                    cx={x}
                    cy={y}
                    r={index === group.bright ? 2.2 : 1.25}
                    fill={index === group.bright ? '#F4D9A0' : '#E6E8F0'}
                  />
                ))}
                {group.stars.map(([x, y], index) => (
                  <Hit
                    key={`${group.id}-h-${index}`}
                    id={index === 0 ? `star-${group.id}` : `star-${group.id}-${index}`}
                    label={`${group.name}, ${group.note}`}
                    pressed={open}
                    onClick={() => onPick(group.id)}
                  >
                    <circle cx={x} cy={y} r="16" fill="transparent" />
                  </Hit>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    </Layer>
  );
}
