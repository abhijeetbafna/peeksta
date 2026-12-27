import { CHART_COLORS } from './theme/theme';

/**
 * Proportional horizontal reciprocity / allocation bar tied to real counts.
 */
export function ReciprocityBar({
  value = 0,
  total = 0,
  tone = 'brand',
  label = '',
  height = 8
}) {
  const safeTotal = total > 0 ? total : 1;
  const pct = total > 0 ? Math.min(100, Math.max(0, Math.round((value / safeTotal) * 100))) : 0;

  const fillMap = {
    brand: CHART_COLORS.mutuals,
    danger: CHART_COLORS.nonFollowers,
    info: CHART_COLORS.fans,
    success: CHART_COLORS.success,
    warning: CHART_COLORS.warning
  };

  const fillColor = fillMap[tone] || CHART_COLORS.barFill;

  return (
    <div style={{ width: '100%' }}>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || `${pct}%`}
        style={{
          width: '100%',
          height: `${height}px`,
          borderRadius: '9999px',
          backgroundColor: CHART_COLORS.neutralTrack,
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            borderRadius: '9999px',
            backgroundColor: fillColor,
            transition: 'width 240ms cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        />
      </div>
    </div>
  );
}

/**
 * Alias for proportional allocation bar.
 */
export const AllocationBar = ReciprocityBar;

/**
 * High-contrast SVG Donut Allocation Chart styled for light --surface-elevated cards.
 */
export function DonutAllocationChart({
  mutuals = 0,
  nonFollowers = 0,
  fans = 0,
  size = 108
}) {
  const safeMutuals = Math.max(0, mutuals);
  const safeNonFollowers = Math.max(0, nonFollowers);
  const safeFans = Math.max(0, fans);
  const sum = safeMutuals + safeNonFollowers + safeFans;
  const total = sum > 0 ? sum : 1;
  const pctMutual = sum > 0 ? Math.round((safeMutuals / total) * 100) : 0;
  const pctNonFollowers =
    sum > 0 ? Math.min(100 - pctMutual, Math.round((safeNonFollowers / total) * 100)) : 0;
  const pctFans = sum > 0 ? Math.max(0, 100 - pctMutual - pctNonFollowers) : 0;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  const strokeMutual = sum > 0 ? (safeMutuals / total) * circumference : 0;
  const strokeNon = sum > 0 ? (safeNonFollowers / total) * circumference : 0;
  const strokeFans = sum > 0 ? (safeFans / total) * circumference : 0;

  const offsetNon = -strokeMutual;
  const offsetFans = -(strokeMutual + strokeNon);

  return (
    <div className="pk-donut-wrap">
      <div
        className="pk-donut-ring"
        style={{ position: 'relative', width: `${size}px`, height: `${size}px`, flexShrink: 0 }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          style={{ transform: 'rotate(-90deg)', display: 'block' }}
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            stroke={CHART_COLORS.neutralTrack}
            strokeWidth="11"
          />
          {strokeMutual > 0 && (
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke={CHART_COLORS.mutuals}
              strokeWidth="11"
              strokeDasharray={`${strokeMutual} ${circumference}`}
              strokeDashoffset="0"
              strokeLinecap="butt"
            />
          )}
          {strokeNon > 0 && (
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke={CHART_COLORS.nonFollowers}
              strokeWidth="11"
              strokeDasharray={`${strokeNon} ${circumference}`}
              strokeDashoffset={offsetNon}
              strokeLinecap="butt"
            />
          )}
          {strokeFans > 0 && (
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke={CHART_COLORS.fans}
              strokeWidth="11"
              strokeDasharray={`${strokeFans} ${circumference}`}
              strokeDashoffset={offsetFans}
              strokeLinecap="butt"
            />
          )}
        </svg>

        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            lineHeight: 1
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '18px',
              fontWeight: 800,
              color: 'var(--ink-primary)',
              fontVariantNumeric: 'tabular-nums'
            }}
          >
            {pctMutual}%
          </span>
          <span
            style={{
              fontSize: '9.5px',
              fontWeight: 700,
              color: 'var(--ink-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginTop: '3px'
            }}
          >
            Mutual
          </span>
        </div>
      </div>

      <div className="pk-donut-legend">
        <div className="pk-donut-legend-row">
          <span className="pk-donut-swatch" style={{ backgroundColor: CHART_COLORS.mutuals }} />
          <span className="pk-donut-legend-label">
            <strong>{mutuals.toLocaleString()}</strong> Mutuals ({pctMutual}%)
          </span>
        </div>
        <div className="pk-donut-legend-row">
          <span className="pk-donut-swatch" style={{ backgroundColor: CHART_COLORS.nonFollowers }} />
          <span className="pk-donut-legend-label">
            <strong>{nonFollowers.toLocaleString()}</strong> Non-Followers ({pctNonFollowers}%)
          </span>
        </div>
        <div className="pk-donut-legend-row">
          <span className="pk-donut-swatch" style={{ backgroundColor: CHART_COLORS.fans }} />
          <span className="pk-donut-legend-label">
            <strong>{fans.toLocaleString()}</strong> Fans ({pctFans}%)
          </span>
        </div>
      </div>
    </div>
  );
}
