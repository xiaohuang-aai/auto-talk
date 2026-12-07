import type { ReactNode } from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { accentColor, type Accent, theme } from "../theme";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const ease = Easing.bezier(0.16, 1, 0.3, 1);

const CHART_WIDTH = 1040;
const PLOT_LEFT = 92;
const PLOT_RIGHT = 914;
const PLOT_TOP = 42;
const PLOT_BOTTOM = 344;

const finite = (value: number) => Number.isFinite(value);

const formatNumber = (value: number) => {
  const absolute = Math.abs(value);
  if (absolute >= 1000) return value.toLocaleString("en-US");
  if (absolute > 0 && absolute < 0.01) return value.toPrecision(2);
  return Number(value.toFixed(2)).toString();
};

const extent = (values: number[]): [number, number] => {
  if (values.length === 0) return [0, 1];
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) {
    const padding = Math.max(Math.abs(min) * 0.1, 1);
    return [min - padding, max + padding];
  }
  const padding = (max - min) * 0.08;
  return [min - padding, max + padding];
};

const ChartFrame: React.FC<{
  title: string;
  source?: string;
  children: ReactNode;
}> = ({ title, source, children }) => (
  <div
    style={{
      background: theme.panel,
      border: "1px solid rgba(255,255,255,.14)",
      borderRadius: 22,
      boxShadow: "0 28px 90px rgba(0,0,0,.42)",
      boxSizing: "border-box",
      color: theme.text,
      fontFamily: theme.font,
      minHeight: 500,
      overflow: "hidden",
      padding: "26px 30px 22px",
      width: CHART_WIDTH,
    }}
  >
    <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: -0.5 }}>
      {title}
    </div>
    {children}
    {source ? (
      <div
        style={{
          color: theme.muted,
          fontFamily: theme.mono,
          fontSize: 13,
          marginTop: 12,
          textAlign: "right",
        }}
      >
        SOURCE · {source}
      </div>
    ) : null}
  </div>
);

const EmptyState = () => (
  <div
    style={{
      alignItems: "center",
      color: theme.muted,
      display: "flex",
      fontFamily: theme.mono,
      fontSize: 16,
      height: 390,
      justifyContent: "center",
      letterSpacing: 2,
    }}
  >
    NO DATA
  </div>
);

export type ScatterBubbleDatum = {
  x: number;
  y: number;
  size: number;
  label: string;
  accent?: Accent;
  displayValue?: string;
};

export const ScatterBubbleChart: React.FC<{
  title: string;
  data: ScatterBubbleDatum[];
  source?: string;
  xLabel?: string;
  yLabel?: string;
  unit?: string;
  accent?: Accent;
}> = ({
  title,
  data,
  source,
  xLabel = "X",
  yLabel = "Y",
  unit,
  accent = "blue",
}) => {
  const frame = useCurrentFrame();
  const safeData = data.filter(
    (item) => finite(item.x) && finite(item.y) && finite(item.size),
  );
  const [xMin, xMax] = extent(safeData.map((item) => item.x));
  const [yMin, yMax] = extent(safeData.map((item) => item.y));
  const sizes = safeData.map((item) => Math.max(0, item.size));
  const minSize = sizes.length > 0 ? Math.min(...sizes) : 0;
  const maxSize = sizes.length > 0 ? Math.max(...sizes) : 1;
  const sizeRange = Math.max(maxSize - minSize, 1);
  const xRange = Math.max(xMax - xMin, 1);
  const yRange = Math.max(yMax - yMin, 1);
  const xTicks = Array.from(
    { length: 5 },
    (_, index) => xMin + ((xMax - xMin) * index) / 4,
  );
  const yTicks = Array.from(
    { length: 5 },
    (_, index) => yMin + ((yMax - yMin) * index) / 4,
  );

  return (
    <ChartFrame source={source} title={title}>
      {safeData.length === 0 ? (
        <EmptyState />
      ) : (
        <svg height="405" role="img" viewBox="0 0 980 405" width="100%">
          {xTicks.map((tick, index) => {
            const x =
              PLOT_LEFT +
              (index / Math.max(xTicks.length - 1, 1)) *
                (PLOT_RIGHT - PLOT_LEFT);
            return (
              <g key={`x-${tick}-${index}`}>
                <line
                  stroke="rgba(255,255,255,.09)"
                  strokeWidth="1"
                  x1={x}
                  x2={x}
                  y1={PLOT_TOP}
                  y2={PLOT_BOTTOM}
                />
                <text
                  fill={theme.muted}
                  fontFamily={theme.mono}
                  fontSize="13"
                  textAnchor="middle"
                  x={x}
                  y="370"
                >
                  {formatNumber(tick)}
                </text>
              </g>
            );
          })}
          {yTicks.map((tick, index) => {
            const y =
              PLOT_BOTTOM -
              (index / Math.max(yTicks.length - 1, 1)) *
                (PLOT_BOTTOM - PLOT_TOP);
            return (
              <g key={`y-${tick}-${index}`}>
                <line
                  stroke="rgba(255,255,255,.09)"
                  strokeWidth="1"
                  x1={PLOT_LEFT}
                  x2={PLOT_RIGHT}
                  y1={y}
                  y2={y}
                />
                <text
                  dominantBaseline="middle"
                  fill={theme.muted}
                  fontFamily={theme.mono}
                  fontSize="13"
                  textAnchor="end"
                  x={PLOT_LEFT - 12}
                  y={y}
                >
                  {formatNumber(tick)}
                </text>
              </g>
            );
          })}
          <line
            stroke="rgba(255,255,255,.24)"
            strokeWidth="2"
            x1={PLOT_LEFT}
            x2={PLOT_RIGHT}
            y1={PLOT_BOTTOM}
            y2={PLOT_BOTTOM}
          />
          <line
            stroke="rgba(255,255,255,.24)"
            strokeWidth="2"
            x1={PLOT_LEFT}
            x2={PLOT_LEFT}
            y1={PLOT_TOP}
            y2={PLOT_BOTTOM}
          />
          <text
            fill={theme.muted}
            fontFamily={theme.mono}
            fontSize="14"
            textAnchor="end"
            x={PLOT_RIGHT}
            y="400"
          >
            {xLabel}
          </text>
          <text
            fill={theme.muted}
            fontFamily={theme.mono}
            fontSize="14"
            x={PLOT_LEFT}
            y="25"
          >
            {yLabel}
          </text>
          {safeData.map((item, index) => {
            const x =
              PLOT_LEFT + ((item.x - xMin) / xRange) * (PLOT_RIGHT - PLOT_LEFT);
            const y =
              PLOT_BOTTOM -
              ((item.y - yMin) / yRange) * (PLOT_BOTTOM - PLOT_TOP);
            const color = accentColor[item.accent ?? accent];
            const radius =
              12 + ((Math.max(0, item.size) - minSize) / sizeRange) * 24;
            const reveal = interpolate(
              frame,
              [10 + index * 5, 24 + index * 5],
              [0, 1],
              { ...clamp, easing: ease },
            );
            return (
              <g
                key={`${item.label}-${item.x}-${item.y}-${index}`}
                opacity={reveal}
              >
                <circle
                  cx={x}
                  cy={y}
                  fill={color}
                  fillOpacity=".24"
                  r={radius * reveal}
                  stroke={color}
                  strokeOpacity=".9"
                  strokeWidth="2"
                />
                <circle cx={x} cy={y} fill={color} r={3.5 * reveal} />
                <text
                  fill={theme.text}
                  fontFamily={theme.font}
                  fontSize="14"
                  fontWeight="800"
                  textAnchor="middle"
                  x={x}
                  y={y - radius - 8}
                >
                  {item.label}
                </text>
                {item.displayValue ? (
                  <text
                    fill={color}
                    fontFamily={theme.mono}
                    fontSize="11"
                    textAnchor="middle"
                    x={x}
                    y={y + 4}
                  >
                    {item.displayValue}
                    {unit ?? ""}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      )}
    </ChartFrame>
  );
};

export type HeatmapDatum = {
  row: string;
  column: string;
  value: number;
  displayValue?: string;
  accent?: Accent;
};

export const HeatmapChart: React.FC<{
  title: string;
  data: HeatmapDatum[];
  source?: string;
  unit?: string;
  accent?: Accent;
}> = ({ title, data, source, unit, accent = "violet" }) => {
  const frame = useCurrentFrame();
  const safeData = data.filter((item) => finite(item.value));
  const rows = Array.from(new Set(safeData.map((item) => item.row)));
  const columns = Array.from(new Set(safeData.map((item) => item.column)));
  const values = safeData.map((item) => item.value);
  const min = values.length > 0 ? Math.min(...values) : 0;
  const max = values.length > 0 ? Math.max(...values) : 1;
  const range = Math.max(max - min, 1);
  const cellLookup = new Map(
    safeData.map((item) => [`${item.row}\u0000${item.column}`, item]),
  );
  const gridLeft = 146;
  const gridTop = 76;
  const gridWidth = 790;
  const gridHeight = 270;
  const cellWidth = gridWidth / Math.max(columns.length, 1);
  const cellHeight = gridHeight / Math.max(rows.length, 1);
  const baseColor = accentColor[accent];

  return (
    <ChartFrame source={source} title={title}>
      {safeData.length === 0 || rows.length === 0 || columns.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <svg height="378" role="img" viewBox="0 0 980 378" width="100%">
            {columns.map((column, index) => (
              <text
                fill={theme.muted}
                fontFamily={theme.mono}
                fontSize="13"
                key={`${column}-${index}`}
                textAnchor="middle"
                x={gridLeft + (index + 0.5) * cellWidth}
                y="52"
              >
                {column}
              </text>
            ))}
            {rows.map((row, rowIndex) => (
              <g key={`${row}-${rowIndex}`}>
                <text
                  dominantBaseline="middle"
                  fill={theme.muted}
                  fontFamily={theme.mono}
                  fontSize="14"
                  textAnchor="end"
                  x={gridLeft - 14}
                  y={gridTop + (rowIndex + 0.5) * cellHeight}
                >
                  {row}
                </text>
                {columns.map((column, columnIndex) => {
                  const item = cellLookup.get(`${row}\u0000${column}`);
                  const flatIndex = rowIndex * columns.length + columnIndex;
                  const reveal = interpolate(
                    frame,
                    [8 + flatIndex * 3, 20 + flatIndex * 3],
                    [0, 1],
                    { ...clamp, easing: ease },
                  );
                  const normalized = item ? (item.value - min) / range : 0;
                  const color = item
                    ? accentColor[item.accent ?? accent]
                    : baseColor;
                  const x = gridLeft + columnIndex * cellWidth;
                  const y = gridTop + rowIndex * cellHeight;
                  const inset = 4;
                  return (
                    <g
                      key={`${row}-${column}-${columnIndex}`}
                      opacity={item ? reveal : 0.18}
                    >
                      <rect
                        fill={item ? color : "rgba(255,255,255,.05)"}
                        fillOpacity={item ? 0.16 + normalized * 0.74 : 1}
                        height={Math.max(cellHeight - inset * 2, 1)}
                        rx={Math.min(10, cellHeight * 0.18)}
                        stroke={item ? `${color}88` : "rgba(255,255,255,.08)"}
                        strokeWidth="1"
                        width={Math.max(cellWidth - inset * 2, 1)}
                        x={x + inset}
                        y={y + inset}
                      />
                      {item ? (
                        <text
                          dominantBaseline="middle"
                          fill={theme.text}
                          fontFamily={theme.mono}
                          fontSize={Math.min(15, cellHeight * 0.3)}
                          fontWeight="900"
                          textAnchor="middle"
                          x={x + cellWidth / 2}
                          y={y + cellHeight / 2}
                        >
                          {item.displayValue ?? formatNumber(item.value)}
                          {unit ?? ""}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
              </g>
            ))}
          </svg>
          <div
            style={{
              alignItems: "center",
              color: theme.muted,
              display: "flex",
              fontFamily: theme.mono,
              fontSize: 12,
              gap: 10,
              justifyContent: "flex-end",
            }}
          >
            <span>{formatNumber(min)}</span>
            <span
              style={{
                background: `linear-gradient(90deg, ${baseColor}22, ${baseColor})`,
                borderRadius: 999,
                height: 8,
                width: 150,
              }}
            />
            <span>{formatNumber(max)}</span>
          </div>
        </>
      )}
    </ChartFrame>
  );
};

export type RadarDatum = {
  dimension: string;
  value: number;
  scale?: number;
  series?: string;
  accent?: Accent;
};

const radarPoint = (
  centerX: number,
  centerY: number,
  radius: number,
  dimensionIndex: number,
  dimensionCount: number,
) => {
  const angle = -Math.PI / 2 + (Math.PI * 2 * dimensionIndex) / dimensionCount;
  return {
    x: centerX + Math.cos(angle) * radius,
    y: centerY + Math.sin(angle) * radius,
  };
};

export const RadarChart: React.FC<{
  title: string;
  data: RadarDatum[];
  source?: string;
  accent?: Accent;
}> = ({ title, data, source, accent = "cyan" }) => {
  const frame = useCurrentFrame();
  const safeData = data.filter(
    (item) =>
      finite(item.value) &&
      (item.scale === undefined || (finite(item.scale) && item.scale > 0)),
  );
  const dimensions = Array.from(
    new Set(safeData.map((item) => item.dimension)),
  );
  const seriesNames = Array.from(
    new Set(safeData.map((item) => item.series ?? "Series 1")),
  ).slice(0, 3);
  const palette: Accent[] = [accent, "violet", "green"];
  const centerX = 490;
  const centerY = 205;
  const radius = 146;
  const globalScale = Math.max(...safeData.map((item) => item.value), 1);

  return (
    <ChartFrame source={source} title={title}>
      {safeData.length === 0 || dimensions.length < 3 ? (
        <EmptyState />
      ) : (
        <>
          <svg height="390" role="img" viewBox="0 0 980 390" width="100%">
            {[0.25, 0.5, 0.75, 1].map((level) => (
              <polygon
                fill="none"
                key={level}
                points={dimensions
                  .map((_, dimensionIndex) => {
                    const point = radarPoint(
                      centerX,
                      centerY,
                      radius * level,
                      dimensionIndex,
                      dimensions.length,
                    );
                    return `${point.x},${point.y}`;
                  })
                  .join(" ")}
                stroke="rgba(255,255,255,.12)"
                strokeWidth={level === 1 ? 2 : 1}
              />
            ))}
            {dimensions.map((dimension, dimensionIndex) => {
              const edge = radarPoint(
                centerX,
                centerY,
                radius,
                dimensionIndex,
                dimensions.length,
              );
              const label = radarPoint(
                centerX,
                centerY,
                radius + 30,
                dimensionIndex,
                dimensions.length,
              );
              return (
                <g key={`${dimension}-${dimensionIndex}`}>
                  <line
                    stroke="rgba(255,255,255,.12)"
                    strokeWidth="1"
                    x1={centerX}
                    x2={edge.x}
                    y1={centerY}
                    y2={edge.y}
                  />
                  <text
                    dominantBaseline="middle"
                    fill={theme.muted}
                    fontFamily={theme.font}
                    fontSize="15"
                    fontWeight="750"
                    textAnchor={
                      label.x < centerX - 10
                        ? "end"
                        : label.x > centerX + 10
                          ? "start"
                          : "middle"
                    }
                    x={label.x}
                    y={label.y}
                  >
                    {dimension}
                  </text>
                </g>
              );
            })}
            {seriesNames.map((seriesName, seriesIndex) => {
              const seriesData = safeData.filter(
                (item) => (item.series ?? "Series 1") === seriesName,
              );
              const color =
                accentColor[
                  seriesData.find((item) => item.accent)?.accent ??
                    palette[seriesIndex]
                ];
              const reveal = interpolate(
                frame,
                [12 + seriesIndex * 14, 44 + seriesIndex * 14],
                [0, 1],
                { ...clamp, easing: ease },
              );
              const points = dimensions.map((dimension, dimensionIndex) => {
                const item = seriesData.find(
                  (candidate) => candidate.dimension === dimension,
                );
                const normalized = item
                  ? Math.max(
                      0,
                      Math.min(1, item.value / (item.scale ?? globalScale)),
                    )
                  : 0;
                return radarPoint(
                  centerX,
                  centerY,
                  radius * normalized * reveal,
                  dimensionIndex,
                  dimensions.length,
                );
              });
              return (
                <g key={seriesName} opacity={reveal}>
                  <polygon
                    fill={color}
                    fillOpacity=".16"
                    points={points
                      .map((point) => `${point.x},${point.y}`)
                      .join(" ")}
                    stroke={color}
                    strokeLinejoin="round"
                    strokeWidth="4"
                  />
                  {points.map((point, pointIndex) => (
                    <circle
                      cx={point.x}
                      cy={point.y}
                      fill={color}
                      key={`${seriesName}-${pointIndex}`}
                      r={4.5 * reveal}
                    />
                  ))}
                </g>
              );
            })}
          </svg>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 18,
              justifyContent: "center",
            }}
          >
            {seriesNames.map((seriesName, seriesIndex) => {
              const seriesData = safeData.filter(
                (item) => (item.series ?? "Series 1") === seriesName,
              );
              const color =
                accentColor[
                  seriesData.find((item) => item.accent)?.accent ??
                    palette[seriesIndex]
                ];
              return (
                <div
                  key={seriesName}
                  style={{
                    alignItems: "center",
                    display: "flex",
                    fontSize: 15,
                    fontWeight: 750,
                    gap: 8,
                  }}
                >
                  <span
                    style={{
                      background: color,
                      borderRadius: 999,
                      height: 8,
                      width: 26,
                    }}
                  />
                  <span>{seriesName}</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </ChartFrame>
  );
};
