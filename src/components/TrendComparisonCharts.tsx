import { Easing, interpolate, useCurrentFrame } from "remotion";
import { accentColor, type Accent, theme } from "../theme";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const ease = Easing.bezier(0.16, 1, 0.3, 1);

type TrendSeries = {
  label: string;
  values: number[];
  accent: Accent;
  endLabel?: string;
};

const linePoints = (
  values: number[],
  min: number,
  max: number,
  width = 760,
  height = 250,
) => {
  const safe = values.length > 1 ? values : [values[0] ?? 0, values[0] ?? 0];
  const range = Math.max(max - min, 1);
  return safe
    .map((value, index) => {
      const x = 86 + (index / (safe.length - 1)) * width;
      const y = 304 - ((value - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");
};

export const DualCurveTrendChart: React.FC<{
  title: string;
  series: [TrendSeries, TrendSeries];
  labels: string[];
  source?: string;
  revealFrames?: [number, number];
}> = ({ title, series, labels, source, revealFrames = [12, 30] }) => {
  const frame = useCurrentFrame();
  const values = series.reduce<number[]>(
    (all, item) => all.concat(item.values),
    [],
  );
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);

  return (
    <div
      style={{
        background: "rgba(7,13,26,.86)",
        border: "1px solid rgba(255,255,255,.14)",
        borderRadius: 22,
        boxShadow: "0 28px 90px rgba(0,0,0,.42)",
        height: 470,
        padding: "26px 30px",
        width: 1040,
      }}
    >
      <div style={{ color: "#F7F9FC", fontSize: 32, fontWeight: 900 }}>
        {title}
      </div>
      <svg height="350" viewBox="0 0 920 350" width="100%">
        <line
          stroke="rgba(255,255,255,.18)"
          strokeWidth="2"
          x1="86"
          x2="846"
          y1="304"
          y2="304"
        />
        {series.map((item, seriesIndex) => {
          const color = accentColor[item.accent];
          const reveal = interpolate(
            frame,
            [revealFrames[seriesIndex], revealFrames[seriesIndex] + 44],
            [0, 1],
            { ...clamp, easing: ease },
          );
          const points = linePoints(item.values, min, max);
          const last = points.split(" ").slice(-1)[0].split(",").map(Number);
          return (
            <g key={item.label}>
              <polyline
                fill="none"
                pathLength="1"
                points={points}
                stroke={color}
                strokeDasharray="1"
                strokeDashoffset={1 - reveal}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="7"
              />
              <circle
                cx={last[0]}
                cy={last[1]}
                fill={color}
                opacity={interpolate(
                  frame,
                  [
                    revealFrames[seriesIndex] + 34,
                    revealFrames[seriesIndex] + 44,
                  ],
                  [0, 1],
                  clamp,
                )}
                r="8"
              />
              <text
                fill={color}
                fontFamily={theme.font}
                fontSize="20"
                fontWeight="800"
                opacity={interpolate(
                  frame,
                  [
                    revealFrames[seriesIndex] + 36,
                    revealFrames[seriesIndex] + 48,
                  ],
                  [0, 1],
                  clamp,
                )}
                textAnchor="end"
                x={last[0] - 12}
                y={last[1] - 14}
              >
                {item.endLabel ?? item.label}
              </text>
            </g>
          );
        })}
        {labels
          .slice(0, Math.max(series[0].values.length, 2))
          .map((label, index) => (
            <text
              fill="rgba(247,249,252,.62)"
              fontFamily={theme.mono}
              fontSize="15"
              key={`${label}-${index}`}
              textAnchor="middle"
              x={86 + (index / Math.max(labels.length - 1, 1)) * 760}
              y="338"
            >
              {label}
            </text>
          ))}
      </svg>
      <div style={{ alignItems: "center", display: "flex", gap: 22 }}>
        {series.map((item) => (
          <div
            key={item.label}
            style={{
              alignItems: "center",
              color: "#F7F9FC",
              display: "flex",
              gap: 8,
            }}
          >
            <span
              style={{
                background: accentColor[item.accent],
                borderRadius: 999,
                height: 8,
                width: 26,
              }}
            />
            <span style={{ fontSize: 16, fontWeight: 750 }}>{item.label}</span>
          </div>
        ))}
        {source ? (
          <span
            style={{
              color: "rgba(247,249,252,.58)",
              fontFamily: theme.mono,
              fontSize: 13,
              marginLeft: "auto",
            }}
          >
            {source}
          </span>
        ) : null}
      </div>
    </div>
  );
};

export const DivergingFlowTrend: React.FC<{
  title: string;
  startLabel: string;
  upperLabel: string;
  lowerLabel: string;
  upperAccent?: Accent;
  lowerAccent?: Accent;
  source?: string;
  revealFrames?: [number, number];
}> = ({
  title,
  startLabel,
  upperLabel,
  lowerLabel,
  upperAccent = "green",
  lowerAccent = "red",
  source = "结构示意 · 非统计数据",
  revealFrames = [16, 40],
}) => {
  const frame = useCurrentFrame();
  const upperColor = accentColor[upperAccent];
  const lowerColor = accentColor[lowerAccent];
  const upperReveal = interpolate(
    frame,
    [revealFrames[0], revealFrames[0] + 44],
    [0, 1],
    { ...clamp, easing: ease },
  );
  const lowerReveal = interpolate(
    frame,
    [revealFrames[1], revealFrames[1] + 44],
    [0, 1],
    { ...clamp, easing: ease },
  );

  return (
    <div
      style={{
        background: "rgba(7,13,26,.86)",
        border: "1px solid rgba(255,255,255,.14)",
        borderRadius: 22,
        boxShadow: "0 28px 90px rgba(0,0,0,.42)",
        height: 430,
        overflow: "hidden",
        padding: "26px 30px",
        width: 1040,
      }}
    >
      <div style={{ color: "#F7F9FC", fontSize: 32, fontWeight: 900 }}>
        {title}
      </div>
      <svg height="310" viewBox="0 0 980 310" width="100%">
        <defs>
          <filter height="160%" id="trendGlow" width="160%" x="-30%" y="-30%">
            <feGaussianBlur result="blur" stdDeviation="4" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx="92" cy="154" fill="#F7F9FC" r="9" />
        <circle
          cx="92"
          cy="154"
          fill="none"
          opacity=".35"
          r={interpolate(frame, [0, 36], [12, 24], clamp)}
          stroke="#F7F9FC"
          strokeWidth="2"
        />
        <text
          fill="#F7F9FC"
          fontFamily={theme.font}
          fontSize="20"
          fontWeight="800"
          x="62"
          y="198"
        >
          {startLabel}
        </text>
        <path
          d="M 92 154 C 310 154, 480 104, 838 72"
          fill="none"
          filter="url(#trendGlow)"
          pathLength="1"
          stroke={upperColor}
          strokeDasharray="1"
          strokeDashoffset={1 - upperReveal}
          strokeLinecap="round"
          strokeWidth="8"
        />
        <path
          d="M 92 154 C 310 154, 480 214, 838 252"
          fill="none"
          filter="url(#trendGlow)"
          pathLength="1"
          stroke={lowerColor}
          strokeDasharray="1"
          strokeDashoffset={1 - lowerReveal}
          strokeLinecap="round"
          strokeWidth="8"
        />
        <g
          opacity={interpolate(
            frame,
            [revealFrames[0] + 34, revealFrames[0] + 48],
            [0, 1],
            clamp,
          )}
        >
          <circle cx="838" cy="72" fill={upperColor} r="9" />
          <text
            fill={upperColor}
            fontFamily={theme.font}
            fontSize="24"
            fontWeight="900"
            textAnchor="end"
            x="930"
            y="50"
          >
            {upperLabel}
          </text>
        </g>
        <g
          opacity={interpolate(
            frame,
            [revealFrames[1] + 34, revealFrames[1] + 48],
            [0, 1],
            clamp,
          )}
        >
          <circle cx="838" cy="252" fill={lowerColor} r="9" />
          <text
            fill={lowerColor}
            fontFamily={theme.font}
            fontSize="24"
            fontWeight="900"
            textAnchor="end"
            x="930"
            y="290"
          >
            {lowerLabel}
          </text>
        </g>
      </svg>
      <div
        style={{
          color: "rgba(247,249,252,.58)",
          fontFamily: theme.mono,
          fontSize: 13,
          textAlign: "right",
        }}
      >
        {source}
      </div>
    </div>
  );
};

export const MultiSeriesTrendChart: React.FC<{
  title: string;
  series: TrendSeries[];
  labels: string[];
  source?: string;
}> = ({ title, series, labels, source }) => {
  const frame = useCurrentFrame();
  const allValues = series.reduce<number[]>(
    (all, item) => all.concat(item.values),
    [],
  );
  const min = Math.min(...allValues, 0);
  const max = Math.max(...allValues, 1);

  return (
    <div
      style={{
        background: "rgba(7,13,26,.86)",
        border: "1px solid rgba(255,255,255,.14)",
        borderRadius: 22,
        boxShadow: "0 28px 90px rgba(0,0,0,.42)",
        minHeight: 470,
        padding: "26px 30px",
        width: 1040,
      }}
    >
      <div style={{ color: "#F7F9FC", fontSize: 32, fontWeight: 900 }}>
        {title}
      </div>
      <svg height="350" viewBox="0 0 920 350" width="100%">
        <line
          stroke="rgba(255,255,255,.18)"
          strokeWidth="2"
          x1="86"
          x2="846"
          y1="304"
          y2="304"
        />
        {series.slice(0, 4).map((item, index) => (
          <polyline
            fill="none"
            key={item.label}
            pathLength="1"
            points={linePoints(item.values, min, max)}
            stroke={accentColor[item.accent]}
            strokeDasharray="1"
            strokeDashoffset={
              1 -
              interpolate(frame, [12 + index * 18, 54 + index * 18], [0, 1], {
                ...clamp,
                easing: ease,
              })
            }
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="6"
          />
        ))}
        {labels.map((label, index) => (
          <text
            fill="rgba(247,249,252,.62)"
            fontFamily={theme.mono}
            fontSize="15"
            key={`${label}-${index}`}
            textAnchor="middle"
            x={86 + (index / Math.max(labels.length - 1, 1)) * 760}
            y="338"
          >
            {label}
          </text>
        ))}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
        {series.slice(0, 4).map((item) => (
          <div
            key={item.label}
            style={{
              alignItems: "center",
              color: "#F7F9FC",
              display: "flex",
              gap: 8,
            }}
          >
            <span
              style={{
                background: accentColor[item.accent],
                borderRadius: 999,
                height: 8,
                width: 26,
              }}
            />
            <span style={{ fontSize: 16, fontWeight: 750 }}>{item.label}</span>
          </div>
        ))}
        {source ? (
          <span
            style={{
              color: "rgba(247,249,252,.58)",
              fontFamily: theme.mono,
              fontSize: 13,
              marginLeft: "auto",
            }}
          >
            {source}
          </span>
        ) : null}
      </div>
    </div>
  );
};
