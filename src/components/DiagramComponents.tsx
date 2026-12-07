import {Easing, interpolate, useCurrentFrame} from "remotion";
import {accentColor, type Accent, theme} from "../theme";
import {GlassPanel} from "./Primitives";

export const Timeline: React.FC<{
  title: string;
  items: Array<{year: string; label: string; accent: Accent}>;
}> = ({title, items}) => {
  const frame = useCurrentFrame();
  return (
    <GlassPanel style={{padding: "30px 34px", width: 1120}}>
      <div style={{fontSize: 34, fontWeight: 900}}>{title}</div>
      <div style={{display: "grid", gridTemplateColumns: `repeat(${items.length}, 1fr)`, gap: 18, marginTop: 34, position: "relative"}}>
        <div style={{position: "absolute", left: 60, right: 60, top: 31, height: 3, background: "rgba(255,255,255,.12)"}} />
        {items.map((item, index) => (
          <div key={`${item.year}-${item.label}`} style={{textAlign: "center", position: "relative"}}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                margin: "18px auto 18px",
                background: accentColor[item.accent],
                boxShadow: `0 0 24px ${accentColor[item.accent]}`,
                opacity: interpolate(frame, [8 + index * 8, 20 + index * 8], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                scale: interpolate(frame, [8 + index * 8, 20 + index * 8], [0.7, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(0.34, 1.4, 0.64, 1),
                }),
              }}
            />
            <div style={{fontFamily: theme.mono, color: accentColor[item.accent], fontSize: 22, fontWeight: 900}}>{item.year}</div>
            <div style={{fontSize: 19, color: theme.muted, marginTop: 8}}>{item.label}</div>
          </div>
        ))}
      </div>
    </GlassPanel>
  );
};

export const RelationDiagram: React.FC<{
  title: string;
  source: string;
  targets: string[];
  result: string;
}> = ({title, source, targets, result}) => {
  const frame = useCurrentFrame();
  return (
    <GlassPanel style={{padding: "32px 36px", width: 980}}>
      <div style={{fontSize: 34, fontWeight: 900}}>{title}</div>
      <div style={{display: "grid", gridTemplateColumns: "190px 80px 1fr 80px 190px", alignItems: "center", gap: 12, marginTop: 44}}>
        <div style={{height: 130, borderRadius: 22, display: "grid", placeItems: "center", background: `${theme.blue}18`, border: `1px solid ${theme.blue}88`, fontSize: 28, fontWeight: 900}}>{source}</div>
        <div style={{fontSize: 38, color: theme.blue, textAlign: "center"}}>→</div>
        <div style={{display: "flex", flexDirection: "column", gap: 10}}>
          {targets.map((target, index) => (
            <div key={target} style={{padding: "12px 16px", borderRadius: 12, background: `${theme.violet}13`, border: `1px solid ${theme.violet}55`, textAlign: "center", opacity: interpolate(frame, [8 + index * 6, 20 + index * 6], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}>{target}</div>
          ))}
        </div>
        <div style={{fontSize: 38, color: theme.green, textAlign: "center"}}>→</div>
        <div style={{height: 130, borderRadius: 22, display: "grid", placeItems: "center", background: `${theme.green}18`, border: `1px solid ${theme.green}88`, fontSize: 28, fontWeight: 900, textAlign: "center"}}>{result}</div>
      </div>
    </GlassPanel>
  );
};
