const PX_PER_DEG = 2.2;
const LABELS: Record<number, string> = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };

// Ticks from -360° to 720° so the strip can wrap smoothly in both directions.
const TICKS = Array.from({ length: (1080 / 15) + 1 }, (_, i) => -360 + i * 15);

/** A horizontal compass strip that slides as the player turns. */
export function Compass({ heading }: { heading: number }) {
  const h = ((heading % 360) + 360) % 360;
  return (
    <div className="compass" aria-label={`Facing ${Math.round(h)} degrees`} role="img">
      <div className="compass-strip" style={{ transform: `translateX(${-(h + 360) * PX_PER_DEG}px)` }}>
        {TICKS.map((deg) => {
          const norm = ((deg % 360) + 360) % 360;
          const label = LABELS[norm];
          return (
            <span
              key={deg}
              className={`compass-tick${label ? ' compass-tick-major' : ''}${norm === 0 ? ' compass-north' : ''}`}
              style={{ left: (deg + 360) * PX_PER_DEG }}
            >
              {label ?? ''}
            </span>
          );
        })}
      </div>
      <span className="compass-needle" />
    </div>
  );
}
