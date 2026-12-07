export const theme = {
  canvas: "#070910",
  panel: "rgba(10, 15, 27, 0.88)",
  panelSoft: "rgba(15, 22, 38, 0.72)",
  text: "#F7F9FC",
  muted: "#99A6BA",
  blue: "#4A8CFF",
  cyan: "#3FDDE5",
  green: "#62E59B",
  orange: "#FF9B54",
  red: "#FF5B67",
  violet: "#B27CFF",
  radius: 28,
  font: '"SF Pro Display", "PingFang SC", "Microsoft YaHei", sans-serif',
  mono: '"SFMono-Regular", "JetBrains Mono", monospace',
} as const;

export type Accent = "blue" | "green" | "orange" | "red" | "violet" | "cyan";

export const accentColor: Record<Accent, string> = {
  blue: theme.blue,
  green: theme.green,
  orange: theme.orange,
  red: theme.red,
  violet: theme.violet,
  cyan: theme.cyan,
};
