import React from 'react';
import {Img, interpolate, spring, staticFile, useVideoConfig} from 'remotion';

const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif';
const FONT_MONO = '"JetBrains Mono", "SF Mono", "Menlo", monospace';

// =========================================================================
// Animated macOS Pointer Cursor (echoes reference video d_16.jpg)
// =========================================================================
export const AnimatedCursor: React.FC<{
  x: number;
  y: number;
  clicking?: boolean;
}> = ({x, y, clicking = false}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      zIndex: 50,
      pointerEvents: 'none',
      transform: `scale(${clicking ? 0.86 : 1})`,
    }}
  >
    {clicking && (
      <div
        style={{
          position: 'absolute',
          left: -18,
          top: -18,
          width: 46,
          height: 46,
          borderRadius: 99,
          border: '4px solid #FACC15',
          boxShadow: '0 0 20px rgba(250, 204, 21, 0.85)',
        }}
      />
    )}
    <svg width="42" height="42" viewBox="0 0 32 32" style={{filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.65))'}}>
      <path
        d="M6 3L6 26L12.5 20.5L17 29L20.5 27L16 18.5L24.5 18.5L6 3Z"
        fill="#0B0F17"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);
export const TiltedTypewriterInput: React.FC<{
  windowTitle: string;
  promptText: string;
  t: number;
  typeStartT: number;
  typeEndT: number;
  chips?: {label: string; atT: number}[];
  accent?: string;
}> = ({windowTitle, promptText, t, typeStartT, typeEndT, chips = [], accent = '#2DD4BF'}) => {
  const {fps} = useVideoConfig();
  const enter = spring({frame: Math.max(0, (t - typeStartT + 0.4) * fps), fps, config: {damping: 16, stiffness: 140}});
  const frac = interpolate(t, [typeStartT, typeEndT], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const charCount = Math.floor(promptText.length * frac);
  const shown = promptText.slice(0, charCount);
  const sent = t >= typeEndT + 0.35;
  const cursorGlide = interpolate(t, [typeEndT - 0.4, typeEndT + 0.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const rotY = interpolate(frac, [0, 1], [-11, -5]);
  const rotX = interpolate(frac, [0, 1], [9, 4]);

  return (
    <div style={{perspective: 1300, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          width: '94%',
          borderRadius: 26,
          overflow: 'hidden',
          backgroundColor: '#0D1322',
          border: `3px solid ${sent ? '#FACC15' : accent}`,
          boxShadow: `24px 36px 74px rgba(0,0,0,0.82), 0 0 40px ${sent ? '#FACC15' : accent}38`,
          transform: `scale(${interpolate(enter, [0, 1], [0.88, 1.02])}) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
          position: 'relative',
        }}
      >
        {/* macOS Header */}
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', backgroundColor: '#162036', borderBottom: '1px solid rgba(148,163,184,0.2)'}}>
          <div style={{display: 'flex', gap: 10}}>
            <span style={{width: 14, height: 14, borderRadius: 99, backgroundColor: '#EF4444'}} />
            <span style={{width: 14, height: 14, borderRadius: 99, backgroundColor: '#F59E0B'}} />
            <span style={{width: 14, height: 14, borderRadius: 99, backgroundColor: '#10B981'}} />
          </div>
          <span style={{fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: '#E2E8F0'}}>{windowTitle}</span>
          <span style={{fontFamily: FONT_MONO, fontSize: 18, fontWeight: 900, color: accent}}>输入示意</span>
        </div>

        {/* Interactive Chat Input Box */}
        <div style={{padding: '32px 36px', display: 'flex', flexDirection: 'column', gap: 22}}>
          <div
            style={{
              minHeight: 150,
              padding: '24px 28px',
              borderRadius: 18,
              backgroundColor: '#070B14',
              border: `2px solid ${sent ? '#FACC15' : 'rgba(45,212,191,0.55)'}`,
              fontFamily: FONT_CN,
              fontSize: 38,
              fontWeight: 900,
              color: '#F8FAFC',
              lineHeight: 1.42,
              position: 'relative',
            }}
          >
            <span style={{color: accent, marginRight: 12}}>&gt;</span>
            <span>{shown}</span>
            <span
              style={{
                display: 'inline-block',
                width: 14,
                height: 38,
                marginLeft: 6,
                verticalAlign: 'middle',
                backgroundColor: '#FACC15',
                opacity: Math.floor(t * 5) % 2 === 0 ? 1 : 0.12,
              }}
            />
          </div>

          {/* Bottom Bar: Dynamic Chips + Animated Send Button */}
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16}}>
            <div style={{display: 'flex', gap: 12, flexWrap: 'wrap'}}>
              {chips.map((c) => {
                const on = t >= c.atT;
                const sp = on ? spring({frame: Math.max(0, (t - c.atT) * fps), fps, config: {damping: 12, stiffness: 220}}) : 0;
                return (
                  <span
                    key={c.label}
                    style={{
                      padding: '8px 18px',
                      borderRadius: 99,
                      backgroundColor: on ? 'rgba(45,212,191,0.22)' : 'rgba(148,163,184,0.1)',
                      border: `1.5px solid ${on ? '#2DD4BF' : 'rgba(148,163,184,0.2)'}`,
                      color: on ? '#5EEAD4' : '#64748B',
                      fontFamily: FONT_CN,
                      fontSize: 22,
                      fontWeight: 900,
                      transform: `scale(${on ? interpolate(sp, [0, 1], [0.7, 1]) : 0.92})`,
                      opacity: on ? 1 : 0.35,
                    }}
                  >
                    ✓ {c.label}
                  </span>
                );
              })}
            </div>

            <div
              style={{
                padding: '12px 28px',
                borderRadius: 14,
                backgroundColor: sent ? '#FACC15' : accent,
                color: '#06101B',
                fontFamily: FONT_CN,
                fontSize: 24,
                fontWeight: 900,
                whiteSpace: 'nowrap',
                boxShadow: sent ? '0 0 26px rgba(250,204,21,0.8)' : 'none',
              }}
            >
              {sent ? '✓ 已发送执行' : '发送指令 ↵'}
            </div>
          </div>
        </div>

        {/* Animated Cursor gliding to Send button */}
        {cursorGlide > 0.01 && (
          <AnimatedCursor
            x={interpolate(cursorGlide, [0, 1], [540, 1020])}
            y={interpolate(cursorGlide, [0, 1], [210, 310])}
            clicking={sent && t < typeEndT + 0.75}
          />
        )}
      </div>
    </div>
  );
};

export const CleanWorkbenchFrame: React.FC<{
  urlLabel: string;
  imgSrc: string;
  t: number;
  startT: number;
  zoomFrom?: number;
  zoomTo?: number;
  origin?: string;
  accent?: string;
  cursorFrom?: [number, number];
  cursorTo?: [number, number];
  clickAtT?: number;
  privacyMask?: boolean;
  highlightBox?: {top: number; left: number; width: number; height: number; atT: number};
}> = ({
  urlLabel,
  imgSrc,
  t,
  startT,
  zoomFrom = 1.0,
  zoomTo = 1.08,
  origin = '50% 45%',
  accent = '#2DD4BF',
  cursorFrom,
  cursorTo,
  clickAtT,
  privacyMask = false,
  highlightBox,
}) => {
  const {fps} = useVideoConfig();
  const localT = Math.max(0, t - startT);
  const s = spring({frame: localT * fps, fps, config: {damping: 18, stiffness: 105}});
  const scale = interpolate(s, [0, 1], [zoomFrom, zoomTo]);
  const cursorP = interpolate(localT, [0.4, 2.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const isClicking = clickAtT !== undefined && t >= clickAtT && t < clickAtT + 0.45;

  return (
    <div style={{width: '96%', display: 'flex', flexDirection: 'column', borderRadius: 22, overflow: 'hidden', border: `3px solid ${accent}`, boxShadow: `0 26px 68px rgba(0,0,0,0.8), 0 0 32px ${accent}32`, backgroundColor: '#0B0F17'}}>
      {/* Clean macOS Browser Chrome Bar ABOVE the page (ZERO overlap!) */}
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 20px', backgroundColor: '#131C2E', borderBottom: '1px solid rgba(148,163,184,0.22)'}}>
        <div style={{display: 'flex', gap: 9}}>
          <span style={{width: 12, height: 12, borderRadius: 99, backgroundColor: '#EF4444'}} />
          <span style={{width: 12, height: 12, borderRadius: 99, backgroundColor: '#F59E0B'}} />
          <span style={{width: 12, height: 12, borderRadius: 99, backgroundColor: '#10B981'}} />
        </div>
        <div style={{padding: '4px 18px', borderRadius: 99, backgroundColor: '#090E18', border: '1px solid rgba(148,163,184,0.25)', fontFamily: FONT_MONO, fontSize: 17, fontWeight: 800, color: '#CBD5E1'}}>
          🔒 {urlLabel}
        </div>
        <span style={{fontFamily: FONT_MONO, fontSize: 16, fontWeight: 900, color: accent}}>界面截图</span>
      </div>

      {/* Viewport */}
      <div style={{position: 'relative', width: '100%', height: 610, overflow: 'hidden', backgroundColor: '#0B0F17'}}>
        <Img
          src={staticFile(imgSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
            transformOrigin: origin,
            transform: `scale(${scale})`,
          }}
        />

        {/* Optional Yellow Highlighter Box (e.g., official curl install command!) */}
        {highlightBox && t >= highlightBox.atT && (
          <div
            style={{
              position: 'absolute',
              top: highlightBox.top,
              left: highlightBox.left,
              width: highlightBox.width * interpolate(t, [highlightBox.atT, highlightBox.atT + 0.55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
              height: highlightBox.height,
              backgroundColor: 'rgba(250, 204, 21, 0.34)',
              border: '3px solid #FACC15',
              borderRadius: 10,
              boxShadow: '0 0 24px rgba(250, 204, 21, 0.5)',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Selective Privacy Blur / Mosaic over third-party transcript body & author (Point #5!) */}
        {privacyMask && (
          <>
            {/* Mask author handle at top of modal */}
            <div
              style={{
                position: 'absolute',
                top: 8,
                left: 220,
                width: 190,
                height: 36,
                borderRadius: 8,
                backgroundColor: 'rgba(15, 23, 42, 0.55)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
              }}
            />
            {/* Mask middle & lower transcript paragraphs while keeping top 2 lines readable */}
            <div
              style={{
                position: 'absolute',
                top: 235,
                left: 230,
                right: 360,
                bottom: 24,
                borderRadius: 14,
                backgroundColor: 'rgba(11, 15, 23, 0.42)',
                backdropFilter: 'blur(11px)',
                WebkitBackdropFilter: 'blur(11px)',
                border: '1.5px dashed rgba(250, 204, 21, 0.55)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  padding: '12px 26px',
                  borderRadius: 99,
                  backgroundColor: 'rgba(11, 15, 23, 0.90)',
                  border: '2px solid #FACC15',
                  color: '#FEF08A',
                  fontFamily: FONT_CN,
                  fontSize: 24,
                  fontWeight: 900,
                }}
              >
                🔒 引用他人文字稿已做局部打码保护
              </div>
            </div>
          </>
        )}

        {/* Animated Cursor */}
        {cursorFrom && cursorTo && (
          <AnimatedCursor
            x={interpolate(cursorP, [0, 1], [cursorFrom[0], cursorTo[0]])}
            y={interpolate(cursorP, [0, 1], [cursorFrom[1], cursorTo[1]])}
            clicking={isClicking}
          />
        )}
      </div>
    </div>
  );
};
