import {Easing, interpolate, useCurrentFrame} from "remotion";
import {accentColor, type Accent, theme} from "../theme";
import {Eyebrow, GlassPanel} from "./Primitives";

export type FlowStep = {label: string; detail: string; accent: Accent};

export const StepFlow: React.FC<{title: string; steps: FlowStep[]}> = ({title, steps}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{display: "flex", flex: 1, flexDirection: "column", justifyContent: "center", gap: 42}}>
      <Eyebrow en="HOW IT WORKS" zh={title} accent="violet" />
      <GlassPanel style={{padding: "36px 34px"}}>
        <div style={{display: "flex", flexDirection: "column"}}>
          {steps.map((step, index) => (
            <div key={step.label} style={{display: "grid", gridTemplateColumns: "94px 1fr", gap: 24}}>
              <div style={{display: "flex", flexDirection: "column", alignItems: "center"}}>
                <div
                  style={{
                    width: 76,
                    height: 76,
                    borderRadius: 22,
                    display: "grid",
                    placeItems: "center",
                    border: `2px solid ${accentColor[step.accent]}99`,
                    color: accentColor[step.accent],
                    fontSize: 30,
                    fontWeight: 950,
                    opacity: interpolate(frame, [10 + index * 9, 24 + index * 9], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                      easing: Easing.bezier(0.16, 1, 0.3, 1),
                    }),
                  }}
                >
                  {index + 1 < 10 ? `0${index + 1}` : index + 1}
                </div>
                {index < steps.length - 1 ? (
                  <div style={{width: 2, height: 78, background: `linear-gradient(${accentColor[step.accent]}, ${accentColor[steps[index + 1].accent]})`, opacity: 0.45}} />
                ) : null}
              </div>
              <div style={{paddingTop: 6}}>
                <div style={{fontSize: 42, fontWeight: 950}}>{step.label}</div>
                <div style={{fontSize: 25, color: theme.muted, marginTop: 8, lineHeight: 1.45}}>{step.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </GlassPanel>
    </div>
  );
};
