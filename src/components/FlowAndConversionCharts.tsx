import type { ReactNode } from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { accentColor, type Accent, theme } from "../theme";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const ease = Easing.bezier(0.16, 1, 0.3, 1);

const formatNumber = (value: number, unit = "") =>
  `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value)}${unit}`;

const ChartShell: React.FC<{
  title: string;
  source?: string;
  accent?: Accent;
  children: ReactNode;
}> = ({ title, source, accent = "blue", children }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        background: theme.panel,
        border: `1px solid ${accentColor[accent]}55`,
        borderRadius: 22,
        boxShadow: `0 28px 90px rgba(0,0,0,.42), 0 0 36px ${accentColor[accent]}12`,
        color: theme.text,
        fontFamily: theme.font,
        minHeight: 470,
        overflow: "hidden",
        padding: "26px 30px 22px",
        width: 1040,
      }}
    >
      <div
        style={{
          fontSize: 32,
          fontWeight: 900,
          opacity: interpolate(frame, [0, 12], [0, 1], {
            ...clamp,
            easing: ease,
          }),
          translate: `${interpolate(frame, [0, 12], [-18, 0], {
            ...clamp,
            easing: ease,
          })}px 0px`,
        }}
      >
        {title}
      </div>
      <div style={{ marginTop: 18 }}>{children}</div>
      {source ? (
        <div
          style={{
            color: theme.muted,
            fontFamily: theme.mono,
            fontSize: 13,
            marginTop: 14,
            textAlign: "right",
          }}
        >
          SOURCE · {source}
        </div>
      ) : null}
    </div>
  );
};

const EmptyChart: React.FC = () => (
  <div
    style={{
      alignItems: "center",
      border: "1px dashed rgba(255,255,255,.14)",
      borderRadius: 16,
      color: theme.muted,
      display: "flex",
      fontFamily: theme.mono,
      fontSize: 15,
      height: 330,
      justifyContent: "center",
      letterSpacing: 1,
    }}
  >
    NO DATA
  </div>
);

export type WaterfallDatum = {
  label: string;
  value: number;
  kind?: "start" | "change" | "total";
  displayValue?: string;
  accent?: Accent;
};

export type WaterfallBridgeData = {
  startValue: number;
  changes: Array<{
    label: string;
    value: number;
    displayValue?: string;
    accent?: Accent;
  }>;
  endValue?: number;
  startLabel?: string;
  endLabel?: string;
};

const normalizeWaterfallData = (
  data: WaterfallDatum[] | WaterfallBridgeData,
): WaterfallDatum[] => {
  if (Array.isArray(data)) {
    return data;
  }
  const calculatedEnd =
    data.startValue +
    data.changes.reduce((total, item) => total + item.value, 0);
  return [
    {
      kind: "start",
      label: data.startLabel ?? "Start",
      value: data.startValue,
    },
    ...data.changes.map((item) => ({ ...item, kind: "change" as const })),
    {
      kind: "total",
      label: data.endLabel ?? "End",
      value: data.endValue ?? calculatedEnd,
    },
  ];
};

export const WaterfallChart: React.FC<{
  title: string;
  data: WaterfallDatum[] | WaterfallBridgeData;
  unit?: string;
  source?: string;
  accent?: Accent;
}> = ({ title, data, unit, source, accent = "blue" }) => {
  const frame = useCurrentFrame();
  const items = normalizeWaterfallData(data);

  if (items.length === 0) {
    return (
      <ChartShell accent={accent} source={source} title={title}>
        <EmptyChart />
      </ChartShell>
    );
  }

  let running = 0;
  const steps = items.map((item, index) => {
    const kind = item.kind ?? (index === 0 ? "start" : ("change" as const));
    const from = kind === "change" ? running : 0;
    const to = kind === "change" ? running + item.value : item.value;
    running = to;
    return { ...item, from, kind, to };
  });
  const extents = steps.reduce<number[]>(
    (values, item) => values.concat(item.from, item.to, 0),
    [],
  );
  const min = Math.min(...extents);
  const max = Math.max(...extents);
  const range = Math.max(max - min, 1);
  const chartTop = 26;
  const chartBottom = 280;
  const yFor = (value: number) =>
    chartBottom - ((value - min) / range) * (chartBottom - chartTop);
  const plotLeft = 54;
  const plotWidth = 872;
  const slot = plotWidth / Math.max(steps.length, 1);
  const barWidth = Math.min(76, slot * 0.58);

  return (
    <ChartShell accent={accent} source={source} title={title}>
      <svg height="350" viewBox="0 0 980 350" width="100%">
        <line
          stroke="rgba(255,255,255,.18)"
          strokeWidth="2"
          x1={plotLeft}
          x2={plotLeft + plotWidth}
          y1={yFor(0)}
          y2={yFor(0)}
        />
        {steps.map((item, index) => {
          const startFrame = 10 + index * 8;
          const progress = interpolate(
            frame,
            [startFrame, startFrame + 20],
            [0, 1],
            { ...clamp, easing: ease },
          );
          const x = plotLeft + index * slot + slot / 2;
          const fromY = yFor(item.from);
          const toY = yFor(item.to);
          const fullHeight = Math.max(Math.abs(toY - fromY), 3);
          const growsUp = item.to >= item.from;
          const height = fullHeight * progress;
          const y = growsUp ? fromY - height : fromY;
          const color =
            accentColor[
              item.accent ??
                (item.kind === "change"
                  ? item.value >= 0
                    ? "green"
                    : "red"
                  : accent)
            ];
          const connectorY = yFor(item.to);
          return (
            <g key={`${item.label}-${index}`}>
              {index < steps.length - 1 ? (
                <line
                  opacity={interpolate(
                    frame,
                    [startFrame + 14, startFrame + 22],
                    [0, 0.55],
                    clamp,
                  )}
                  stroke={theme.muted}
                  strokeDasharray="5 5"
                  strokeWidth="1.5"
                  x1={x + barWidth / 2}
                  x2={x + slot - barWidth / 2}
                  y1={connectorY}
                  y2={connectorY}
                />
              ) : null}
              <rect
                fill={color}
                height={height}
                opacity={0.88}
                rx="5"
                width={barWidth}
                x={x - barWidth / 2}
                y={y}
              />
              <text
                fill={color}
                fontFamily={theme.mono}
                fontSize="15"
                fontWeight="800"
                opacity={interpolate(
                  frame,
                  [startFrame + 10, startFrame + 20],
                  [0, 1],
                  clamp,
                )}
                textAnchor="middle"
                x={x}
                y={Math.max(Math.min(toY - (growsUp ? 10 : -22), 298), 18)}
              >
                {item.displayValue ??
                  `${item.kind === "change" && item.value > 0 ? "+" : ""}${formatNumber(item.value, unit)}`}
              </text>
              <text
                fill={theme.muted}
                fontFamily={theme.font}
                fontSize="15"
                opacity={interpolate(
                  frame,
                  [startFrame + 8, startFrame + 18],
                  [0, 1],
                  clamp,
                )}
                textAnchor="middle"
                x={x}
                y="326"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </ChartShell>
  );
};

export type FunnelDatum = {
  label: string;
  value: number;
  displayValue?: string;
  definition?: string;
  accent?: Accent;
};

export const FunnelChart: React.FC<{
  title: string;
  data: FunnelDatum[];
  unit?: string;
  source?: string;
  accent?: Accent;
}> = ({ title, data, unit, source, accent = "cyan" }) => {
  const frame = useCurrentFrame();
  const max = Math.max(...data.map((item) => Math.abs(item.value)), 1);
  const first = Math.abs(data[0]?.value ?? 0);

  return (
    <ChartShell accent={accent} source={source} title={title}>
      {data.length === 0 ? (
        <EmptyChart />
      ) : (
        <div
          style={{
            alignItems: "center",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            minHeight: 330,
          }}
        >
          {data.map((item, index) => {
            const startFrame = 10 + index * 9;
            const progress = interpolate(
              frame,
              [startFrame, startFrame + 18],
              [0, 1],
              { ...clamp, easing: ease },
            );
            const width = 34 + (Math.abs(item.value) / max) * 62;
            const color = accentColor[item.accent ?? accent];
            const previous = Math.abs(data[index - 1]?.value ?? item.value);
            const conversion = previous > 0 ? (item.value / previous) * 100 : 0;
            const totalConversion = first > 0 ? (item.value / first) * 100 : 0;
            return (
              <div
                key={`${item.label}-${index}`}
                style={{
                  alignItems: "center",
                  display: "grid",
                  gap: 14,
                  gridTemplateColumns: "156px 1fr 132px",
                  opacity: progress,
                  width: "100%",
                }}
              >
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 18, fontWeight: 850 }}>
                    {item.label}
                  </div>
                  {item.definition ? (
                    <div
                      style={{
                        color: theme.muted,
                        fontSize: 13,
                        marginTop: 2,
                      }}
                    >
                      {item.definition}
                    </div>
                  ) : null}
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    width: "100%",
                  }}
                >
                  <div
                    style={{
                      alignItems: "center",
                      background: `linear-gradient(90deg, ${color}99, ${color}CC)`,
                      boxShadow: `0 0 24px ${color}22`,
                      clipPath: "polygon(4% 0, 96% 0, 100% 100%, 0 100%)",
                      display: "flex",
                      height: 54,
                      justifyContent: "center",
                      scale: `${progress} 1`,
                      width: `${width}%`,
                    }}
                  >
                    <span
                      style={{
                        color: theme.canvas,
                        fontFamily: theme.mono,
                        fontSize: 18,
                        fontWeight: 950,
                      }}
                    >
                      {item.displayValue ?? formatNumber(item.value, unit)}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    color: index === 0 ? theme.muted : color,
                    fontFamily: theme.mono,
                    fontSize: 13,
                  }}
                >
                  {index === 0
                    ? "BASE · 100%"
                    : `${conversion.toFixed(1)}% · ${totalConversion.toFixed(1)}% total`}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ChartShell>
  );
};

export type SankeyFlowDatum = {
  sourceNode?: string;
  targetNode?: string;
  weight?: number;
  source?: string;
  target?: string;
  value?: number;
  accent?: Accent;
};

type NormalizedFlow = {
  source: string;
  target: string;
  value: number;
  accent: Accent;
};

type SankeyNode = {
  name: string;
  level: number;
  x: number;
  y: number;
  height: number;
  value: number;
};

export const SankeyFlowChart: React.FC<{
  title: string;
  data: SankeyFlowDatum[];
  unit?: string;
  source?: string;
  accent?: Accent;
}> = ({ title, data, unit, source, accent = "violet" }) => {
  const frame = useCurrentFrame();
  const links: NormalizedFlow[] = data
    .map((item) => ({
      accent: item.accent ?? accent,
      source: item.sourceNode ?? item.source ?? "",
      target: item.targetNode ?? item.target ?? "",
      value: Math.max(item.weight ?? item.value ?? 0, 0),
    }))
    .filter((item) => item.source && item.target);

  if (links.length === 0) {
    return (
      <ChartShell accent={accent} source={source} title={title}>
        <EmptyChart />
      </ChartShell>
    );
  }

  const names = Array.from(
    new Set(
      links.reduce<string[]>(
        (all, item) => all.concat(item.source, item.target),
        [],
      ),
    ),
  );
  const predecessors = new Map<string, string[]>();
  names.forEach((name) => predecessors.set(name, []));
  links.forEach((link) => {
    predecessors.get(link.target)?.push(link.source);
  });
  const levelMemo = new Map<string, number>();
  const getLevel = (name: string, trail: Set<string>): number => {
    const cached = levelMemo.get(name);
    if (cached !== undefined) {
      return cached;
    }
    if (trail.has(name)) {
      return 0;
    }
    const parents = predecessors.get(name) ?? [];
    if (parents.length === 0) {
      levelMemo.set(name, 0);
      return 0;
    }
    const nextTrail = new Set(trail);
    nextTrail.add(name);
    const level =
      1 + Math.max(...parents.map((parent) => getLevel(parent, nextTrail)));
    levelMemo.set(name, level);
    return level;
  };
  names.forEach((name) => getLevel(name, new Set()));
  const maxLevel = Math.max(...Array.from(levelMemo.values()), 1);
  const totals = new Map<string, { incoming: number; outgoing: number }>();
  names.forEach((name) => totals.set(name, { incoming: 0, outgoing: 0 }));
  links.forEach((link) => {
    const sourceTotal = totals.get(link.source);
    const targetTotal = totals.get(link.target);
    if (sourceTotal) {
      sourceTotal.outgoing += link.value;
    }
    if (targetTotal) {
      targetTotal.incoming += link.value;
    }
  });

  const nodes: SankeyNode[] = [];
  for (let level = 0; level <= maxLevel; level++) {
    const levelNames = names.filter(
      (name) => (levelMemo.get(name) ?? 0) === level,
    );
    const gap = 18;
    const available = 284 - Math.max(levelNames.length - 1, 0) * gap;
    const columnTotal = levelNames.reduce((sum, name) => {
      const nodeTotal = totals.get(name);
      return sum + Math.max(nodeTotal?.incoming ?? 0, nodeTotal?.outgoing ?? 0);
    }, 0);
    const heights = levelNames.map((name) => {
      const nodeTotal = totals.get(name);
      const value = Math.max(
        nodeTotal?.incoming ?? 0,
        nodeTotal?.outgoing ?? 0,
      );
      return Math.max(
        26,
        columnTotal > 0 ? (value / columnTotal) * available : 26,
      );
    });
    const occupied =
      heights.reduce((sum, height) => sum + height, 0) +
      Math.max(levelNames.length - 1, 0) * gap;
    let cursor = 20 + Math.max((300 - occupied) / 2, 0);
    levelNames.forEach((name, index) => {
      const nodeTotal = totals.get(name);
      const value = Math.max(
        nodeTotal?.incoming ?? 0,
        nodeTotal?.outgoing ?? 0,
      );
      nodes.push({
        height: heights[index],
        level,
        name,
        value,
        x: 50 + (level / maxLevel) * 840,
        y: cursor,
      });
      cursor += heights[index] + gap;
    });
  }

  const nodeMap = new Map(nodes.map((node) => [node.name, node]));
  const incomingOffset = new Map<string, number>();
  const outgoingOffset = new Map<string, number>();

  return (
    <ChartShell accent={accent} source={source} title={title}>
      <svg height="350" viewBox="0 0 980 350" width="100%">
        {links.map((link, index) => {
          const from = nodeMap.get(link.source);
          const to = nodeMap.get(link.target);
          if (!from || !to) {
            return null;
          }
          const sourceTotal = totals.get(link.source)?.outgoing ?? 0;
          const targetTotal = totals.get(link.target)?.incoming ?? 0;
          const startHeight =
            sourceTotal > 0 ? (link.value / sourceTotal) * from.height : 0;
          const endHeight =
            targetTotal > 0 ? (link.value / targetTotal) * to.height : 0;
          const sourceOffset = outgoingOffset.get(link.source) ?? 0;
          const targetOffset = incomingOffset.get(link.target) ?? 0;
          outgoingOffset.set(link.source, sourceOffset + startHeight);
          incomingOffset.set(link.target, targetOffset + endHeight);
          const startFrame = 12 + index * 8;
          const progress = interpolate(
            frame,
            [startFrame, startFrame + 24],
            [0, 1],
            { ...clamp, easing: ease },
          );
          const x1 = from.x + 16;
          const x2 = interpolate(progress, [0, 1], [x1, to.x], clamp);
          const startTop = from.y + sourceOffset;
          const startBottom = startTop + Math.max(startHeight, 2);
          const targetTop = to.y + targetOffset;
          const targetBottom = targetTop + Math.max(endHeight, 2);
          const endTop = interpolate(
            progress,
            [0, 1],
            [startTop, targetTop],
            clamp,
          );
          const endBottom = interpolate(
            progress,
            [0, 1],
            [startBottom, targetBottom],
            clamp,
          );
          const control1 = x1 + (x2 - x1) * 0.42;
          const control2 = x1 + (x2 - x1) * 0.58;
          const color = accentColor[link.accent];
          return (
            <path
              d={`M ${x1} ${startTop} C ${control1} ${startTop}, ${control2} ${endTop}, ${x2} ${endTop} L ${x2} ${endBottom} C ${control2} ${endBottom}, ${control1} ${startBottom}, ${x1} ${startBottom} Z`}
              fill={`${color}66`}
              key={`${link.source}-${link.target}-${index}`}
              opacity={interpolate(
                frame,
                [startFrame, startFrame + 10],
                [0, 1],
                clamp,
              )}
              stroke={`${color}AA`}
              strokeWidth="1"
            />
          );
        })}
        {nodes.map((node, index) => {
          const nodeAccent =
            links.find(
              (link) => link.source === node.name || link.target === node.name,
            )?.accent ?? accent;
          const color = accentColor[nodeAccent];
          const startFrame = 6 + node.level * 12 + index * 2;
          return (
            <g
              key={node.name}
              opacity={interpolate(
                frame,
                [startFrame, startFrame + 12],
                [0, 1],
                clamp,
              )}
            >
              <rect
                fill={color}
                height={node.height}
                rx="5"
                width="16"
                x={node.x}
                y={node.y}
              />
              <text
                fill={theme.text}
                fontFamily={theme.font}
                fontSize="15"
                fontWeight="800"
                textAnchor={node.level === maxLevel ? "end" : "start"}
                x={node.level === maxLevel ? node.x - 9 : node.x + 25}
                y={node.y + node.height / 2 - 2}
              >
                {node.name}
              </text>
              <text
                fill={theme.muted}
                fontFamily={theme.mono}
                fontSize="12"
                textAnchor={node.level === maxLevel ? "end" : "start"}
                x={node.level === maxLevel ? node.x - 9 : node.x + 25}
                y={node.y + node.height / 2 + 15}
              >
                {formatNumber(node.value, unit)}
              </text>
            </g>
          );
        })}
      </svg>
    </ChartShell>
  );
};

export type DivergingBarDatum = {
  label: string;
  positive: number;
  negative: number;
  positiveDisplayValue?: string;
  negativeDisplayValue?: string;
  positiveAccent?: Accent;
  negativeAccent?: Accent;
};

export const DivergingBarChart: React.FC<{
  title: string;
  data: DivergingBarDatum[];
  unit?: string;
  source?: string;
  positiveAccent?: Accent;
  negativeAccent?: Accent;
}> = ({
  title,
  data,
  unit,
  source,
  positiveAccent = "green",
  negativeAccent = "red",
}) => {
  const frame = useCurrentFrame();
  const max = Math.max(
    ...data.reduce<number[]>(
      (values, item) =>
        values.concat(Math.abs(item.positive), Math.abs(item.negative)),
      [],
    ),
    1,
  );

  return (
    <ChartShell accent={positiveAccent} source={source} title={title}>
      {data.length === 0 ? (
        <EmptyChart />
      ) : (
        <div style={{ minHeight: 330, padding: "4px 0" }}>
          <div
            style={{
              color: theme.muted,
              display: "grid",
              fontFamily: theme.mono,
              fontSize: 12,
              gridTemplateColumns: "1fr 140px 1fr",
              marginBottom: 10,
              textAlign: "center",
            }}
          >
            <span>{negativeAccent.toUpperCase()}</span>
            <span>CATEGORY</span>
            <span>{positiveAccent.toUpperCase()}</span>
          </div>
          {data.map((item, index) => {
            const startFrame = 10 + index * 8;
            const progress = interpolate(
              frame,
              [startFrame, startFrame + 20],
              [0, 1],
              { ...clamp, easing: ease },
            );
            const leftColor =
              accentColor[item.negativeAccent ?? negativeAccent];
            const rightColor =
              accentColor[item.positiveAccent ?? positiveAccent];
            return (
              <div
                key={`${item.label}-${index}`}
                style={{
                  alignItems: "center",
                  display: "grid",
                  gap: 14,
                  gridTemplateColumns: "1fr 140px 1fr",
                  height: Math.max(54, 284 / Math.max(data.length, 1)),
                  opacity: progress,
                }}
              >
                <div
                  style={{
                    alignItems: "center",
                    display: "flex",
                    justifyContent: "flex-end",
                  }}
                >
                  <span
                    style={{
                      color: leftColor,
                      fontFamily: theme.mono,
                      fontSize: 13,
                      marginRight: 8,
                      minWidth: 64,
                      textAlign: "right",
                    }}
                  >
                    {item.negativeDisplayValue ??
                      formatNumber(Math.abs(item.negative), unit)}
                  </span>
                  <div
                    style={{
                      background: `linear-gradient(90deg, ${leftColor}88, ${leftColor})`,
                      borderRadius: "6px 0 0 6px",
                      height: 24,
                      width: `${(Math.abs(item.negative) / max) * 72 * progress}%`,
                    }}
                  />
                </div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 850,
                    textAlign: "center",
                  }}
                >
                  {item.label}
                </div>
                <div style={{ alignItems: "center", display: "flex" }}>
                  <div
                    style={{
                      background: `linear-gradient(90deg, ${rightColor}, ${rightColor}88)`,
                      borderRadius: "0 6px 6px 0",
                      height: 24,
                      width: `${(Math.abs(item.positive) / max) * 72 * progress}%`,
                    }}
                  />
                  <span
                    style={{
                      color: rightColor,
                      fontFamily: theme.mono,
                      fontSize: 13,
                      marginLeft: 8,
                      minWidth: 64,
                    }}
                  >
                    {item.positiveDisplayValue ??
                      formatNumber(Math.abs(item.positive), unit)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ChartShell>
  );
};

export type ParetoDatum = {
  label: string;
  value: number;
  displayValue?: string;
  cumulativeShare?: number;
  accent?: Accent;
};

export const ParetoChart: React.FC<{
  title: string;
  data: ParetoDatum[];
  unit?: string;
  source?: string;
  accent?: Accent;
}> = ({ title, data, unit, source, accent = "orange" }) => {
  const frame = useCurrentFrame();
  const sorted = [...data].sort((a, b) => b.value - a.value);
  const max = Math.max(...sorted.map((item) => Math.abs(item.value)), 1);
  const total = sorted.reduce((sum, item) => sum + Math.max(item.value, 0), 0);
  let cumulative = 0;
  const items = sorted.map((item) => {
    cumulative += Math.max(item.value, 0);
    const supplied = item.cumulativeShare;
    const calculatedShare = total > 0 ? (cumulative / total) * 100 : 0;
    const share =
      supplied === undefined
        ? calculatedShare
        : supplied <= 1
          ? supplied * 100
          : supplied;
    return { ...item, share: Math.max(0, Math.min(share, 100)) };
  });
  const plotLeft = 52;
  const plotWidth = 864;
  const plotTop = 26;
  const plotBottom = 280;
  const slot = plotWidth / Math.max(items.length, 1);
  const barWidth = Math.min(66, slot * 0.62);
  const yForShare = (share: number) =>
    plotBottom - (share / 100) * (plotBottom - plotTop);

  return (
    <ChartShell accent={accent} source={source} title={title}>
      {items.length === 0 ? (
        <EmptyChart />
      ) : (
        <svg height="350" viewBox="0 0 980 350" width="100%">
          <line
            stroke="rgba(255,255,255,.18)"
            strokeWidth="2"
            x1={plotLeft}
            x2={plotLeft + plotWidth}
            y1={plotBottom}
            y2={plotBottom}
          />
          <line
            stroke={`${theme.orange}66`}
            strokeDasharray="7 6"
            strokeWidth="1.5"
            x1={plotLeft}
            x2={plotLeft + plotWidth}
            y1={yForShare(80)}
            y2={yForShare(80)}
          />
          <text
            fill={theme.orange}
            fontFamily={theme.mono}
            fontSize="12"
            textAnchor="end"
            x={plotLeft + plotWidth}
            y={yForShare(80) - 7}
          >
            80%
          </text>
          {items.map((item, index) => {
            const startFrame = 10 + index * 8;
            const progress = interpolate(
              frame,
              [startFrame, startFrame + 20],
              [0, 1],
              { ...clamp, easing: ease },
            );
            const x = plotLeft + index * slot + slot / 2;
            const fullHeight =
              (Math.abs(item.value) / max) * (plotBottom - plotTop - 18);
            const height = fullHeight * progress;
            const color = accentColor[item.accent ?? accent];
            const pointY = yForShare(item.share);
            const previousShare = items[index - 1]?.share ?? 0;
            const previousX = x - slot;
            const previousY = yForShare(previousShare);
            const lineX = interpolate(
              progress,
              [0, 1],
              [index === 0 ? plotLeft : previousX, x],
              clamp,
            );
            const lineY = interpolate(
              progress,
              [0, 1],
              [index === 0 ? plotBottom : previousY, pointY],
              clamp,
            );
            return (
              <g key={`${item.label}-${index}`}>
                <rect
                  fill={`${color}CC`}
                  height={height}
                  rx="5"
                  width={barWidth}
                  x={x - barWidth / 2}
                  y={plotBottom - height}
                />
                <text
                  fill={color}
                  fontFamily={theme.mono}
                  fontSize="13"
                  fontWeight="800"
                  opacity={progress}
                  textAnchor="middle"
                  x={x}
                  y={Math.max(plotBottom - fullHeight - 9, 16)}
                >
                  {item.displayValue ?? formatNumber(item.value, unit)}
                </text>
                <line
                  stroke={theme.cyan}
                  strokeLinecap="round"
                  strokeWidth="4"
                  x1={index === 0 ? plotLeft : previousX}
                  x2={lineX}
                  y1={index === 0 ? plotBottom : previousY}
                  y2={lineY}
                />
                <circle
                  cx={x}
                  cy={pointY}
                  fill={theme.cyan}
                  opacity={progress}
                  r="6"
                />
                <text
                  fill={theme.cyan}
                  fontFamily={theme.mono}
                  fontSize="12"
                  opacity={progress}
                  textAnchor="middle"
                  x={x}
                  y={pointY - 11}
                >
                  {item.share.toFixed(0)}%
                </text>
                <text
                  fill={theme.muted}
                  fontFamily={theme.font}
                  fontSize="14"
                  opacity={progress}
                  textAnchor="middle"
                  x={x}
                  y="320"
                >
                  {item.label}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </ChartShell>
  );
};
