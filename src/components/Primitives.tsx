import type {ReactNode} from "react";
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {accentColor, type Accent, theme} from "../theme";

export const DemoStage: React.FC<{children: ReactNode; accent?: Accent}> = ({
  children,
  accent = "blue",
}) => {
  const {width, height} = useVideoConfig();
  const landscape = width >= height;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 80% 18%, ${accentColor[accent]}33 0%, transparent 36%), radial-gradient(circle at 8% 88%, ${theme.violet}22 0%, transparent 38%), ${theme.canvas}`,
        color: theme.text,
        fontFamily: theme.font,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          opacity: 0.18,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "linear-gradient(to bottom, black, transparent 82%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: landscape ? "70px 96px 86px" : "108px 72px 190px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const Scene: React.FC<{children: ReactNode; duration: number}> = ({children, duration}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: interpolate(frame, [0, 10, duration - 10, duration], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Eyebrow: React.FC<{
  en: string;
  zh: string;
  accent?: Accent;
  index?: string;
}> = ({en, zh, accent = "blue", index}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const landscape = width >= height;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "stretch",
        gap: 18,
        opacity: interpolate(frame, [0, 14], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
        translate: `${interpolate(frame, [0, 14], [-28, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        })}px 0px`,
      }}
    >
      <div style={{width: 6, borderRadius: 9, background: accentColor[accent]}} />
      <div>
        <div
          style={{
            color: accentColor[accent],
            fontFamily: theme.mono,
            fontWeight: 800,
            fontSize: landscape ? 20 : 24,
            letterSpacing: 5,
          }}
        >
          {index ? `${index} · ` : ""}{en.toUpperCase()}
        </div>
        <div style={{fontWeight: 800, fontSize: landscape ? 30 : 34, marginTop: 8}}>{zh}</div>
      </div>
    </div>
  );
};

export const GlassPanel: React.FC<{
  children: ReactNode;
  accent?: Accent;
  style?: React.CSSProperties;
}> = ({children, accent = "blue", style}) => (
  <div
    style={{
      background: theme.panel,
      border: `1px solid ${accentColor[accent]}55`,
      boxShadow: `0 22px 80px rgba(0,0,0,.38), inset 0 1px 0 rgba(255,255,255,.08), 0 0 36px ${accentColor[accent]}14`,
      borderRadius: theme.radius,
      backdropFilter: "blur(18px)",
      ...style,
    }}
  >
    {children}
  </div>
);

export const AccentText: React.FC<{children: ReactNode; accent?: Accent}> = ({
  children,
  accent = "blue",
}) => <span style={{color: accentColor[accent]}}>{children}</span>;
