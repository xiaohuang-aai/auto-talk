import React from 'react';
import {Easing, interpolate} from 'remotion';

export const APPLE_FONT_CN =
  '"PingFang SC", "SF Pro Display", "HarmonyOS Sans SC", "Microsoft YaHei", system-ui, sans-serif';
export const APPLE_FONT_MONO = '"SF Mono", Menlo, Monaco, Consolas, monospace';

/**
 * 0.3s-0.5s 先快后慢阻尼 + 模糊到清晰对焦入场（严禁匀速 linear）
 */
export const useAppleEnter = (
  localFrame: number,
  delayFrames = 0,
  durationFrames = 12,
  offsetY = 26,
) => {
  const f = Math.max(0, localFrame - delayFrames);
  const p = interpolate(f, [0, durationFrames], [0, 1], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return {
    progress: p,
    style: {
      opacity: p,
      filter: `blur(${((1 - p) * 12).toFixed(2)}px)`,
      transform: `translateY(${((1 - p) * offsetY).toFixed(1)}px) scale(${(0.94 + 0.06 * p).toFixed(3)})`,
    } as React.CSSProperties,
  };
};

/**
 * 左上角极简步骤胶囊导航（当前纯白底+黑字，其余半透明灰字）
 */
export const MinimalProgressPill: React.FC<{
  steps: string[];
  activeIndex: number;
}> = ({steps, activeIndex}) => (
  <div
    style={{
      position: 'absolute',
      top: 42,
      left: 48,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '6px 8px',
      borderRadius: 999,
      backgroundColor: 'rgba(18, 20, 26, 0.56)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255, 255, 255, 0.16)',
      zIndex: 40,
    }}
  >
    {steps.map((label, idx) => {
      const active = idx === activeIndex;
      return (
        <div
          key={label}
          style={{
            fontFamily: APPLE_FONT_CN,
            fontSize: 22,
            fontWeight: active ? 800 : 600,
            padding: '7px 20px',
            borderRadius: 999,
            backgroundColor: active ? '#FFFFFF' : 'transparent',
            color: active ? '#0F1117' : 'rgba(255, 255, 255, 0.65)',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      );
    })}
  </div>
);

/**
 * 人物景深压字巨标题（放置在背景层与抠像人物层之间，zIndex=10）
 */
export const DepthBehindTitle: React.FC<{
  eyebrow?: string;
  title: string;
  accentColor?: string;
  localFrame: number;
  fontSize?: number;
  topOffset?: number;
}> = ({eyebrow, title, accentColor = '#F47296', localFrame, fontSize = 196, topOffset = 152}) => {
  const enter = useAppleEnter(localFrame, 0, 11, 20);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: topOffset,
        pointerEvents: 'none',
        zIndex: 10,
        ...enter.style,
      }}
    >
      <div style={{position: 'relative', textAlign: 'center'}}>
        {eyebrow && (
          <div
            style={{
              fontFamily: APPLE_FONT_CN,
              fontSize: 40,
              fontWeight: 800,
              color: accentColor,
              textAlign: 'left',
              marginBottom: -10,
              marginLeft: 12,
              textShadow: '0 6px 20px rgba(0,0,0,0.45)',
            }}
          >
            {eyebrow}
          </div>
        )}
        <div
          style={{
            fontFamily: APPLE_FONT_CN,
            fontSize,
            fontWeight: 900,
            color: '#FFFFFF',
            letterSpacing: -2,
            lineHeight: 1.02,
            whiteSpace: 'nowrap',
            textShadow: '0 18px 48px rgba(0,0,0,0.45)',
          }}
        >
          {title}
        </div>
      </div>
    </div>
  );
};

/**
 * 3D 侧翼对称内倾磨砂玻璃卡（左 rotateY(10deg) / 右 rotateY(-10deg)，留白 >= 40%）
 */
export const PerspectiveGlassWing: React.FC<{
  side: 'left' | 'right';
  eyebrow?: string;
  title?: string;
  accentColor?: string;
  localFrame: number;
  delayFrames?: number;
  width?: number;
  minHeight?: number;
  children: React.ReactNode;
}> = ({
  side,
  eyebrow,
  title,
  accentColor = '#F47296',
  localFrame,
  delayFrames = 0,
  width = 580,
  minHeight = 460,
  children,
}) => {
  const enter = useAppleEnter(localFrame, delayFrames, 13, 28);
  const rotY = side === 'left' ? 10 : -10;
  return (
    <div
      style={{
        position: 'absolute',
        [side]: 54,
        bottom: 132,
        width,
        minHeight,
        borderRadius: 28,
        padding: '38px 42px',
        backgroundColor: 'rgba(20, 22, 28, 0.56)',
        backdropFilter: 'blur(18px)',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        boxShadow: '0 26px 64px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.18)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        zIndex: 25,
        opacity: enter.progress,
        filter: `blur(${((1 - enter.progress) * 10).toFixed(2)}px)`,
        transform: `perspective(1200px) rotateY(${rotY}deg) rotateX(2deg) translateY(${((1 - enter.progress) * 26).toFixed(1)}px)`,
      }}
    >
      {(eyebrow || title) && (
        <div>
          {eyebrow && (
            <div
              style={{
                fontFamily: APPLE_FONT_MONO,
                fontSize: 21,
                fontWeight: 700,
                color: accentColor,
                letterSpacing: 1.5,
                textTransform: 'uppercase',
              }}
            >
              {eyebrow}
            </div>
          )}
          {title && (
            <div
              style={{
                fontFamily: APPLE_FONT_CN,
                fontSize: 44,
                fontWeight: 900,
                color: '#FFFFFF',
                marginTop: 8,
              }}
            >
              {title}
            </div>
          )}
        </div>
      )}
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 22, marginTop: 20}}>
        {children}
      </div>
    </div>
  );
};

/**
 * 强调色圆底白勾要点行（随关键词时间戳 0.3s 丝滑弹入）
 */
export const CheckListItem: React.FC<{
  text: string;
  accentColor?: string;
  localFrame: number;
  delayFrames?: number;
}> = ({text, accentColor = '#F47296', localFrame, delayFrames = 0}) => {
  const enter = useAppleEnter(localFrame, delayFrames, 10, 16);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, ...enter.style}}>
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: 999,
          backgroundColor: accentColor,
          color: '#0F1117',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 22,
          fontWeight: 900,
          flexShrink: 0,
        }}
      >
        ✓
      </div>
      <div
        style={{
          fontFamily: APPLE_FONT_CN,
          fontSize: 34,
          fontWeight: 800,
          color: '#FFFFFF',
          lineHeight: 1.25,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/**
 * 360° 真 3D 环绕旋转轨道卡群（卡片随时间公转，z<0 穿到人物背后，z>0 浮到人物身前）
 */
export interface OrbitalCardData {
  tag: string;
  value: string;
  sub?: string;
}

export const OrbitalCarousel360: React.FC<{
  cards: OrbitalCardData[];
  frame: number;
  accentColor?: string;
  rx?: number;
  ry?: number;
  centerY?: number;
  speedRadPerFrame?: number;
  layer: 'back' | 'front';
}> = ({
  cards,
  frame,
  accentColor = '#38BDF8',
  rx = 720,
  ry = 95,
  centerY = 740,
  speedRadPerFrame = 0.022,
  layer,
}) => {
  const n = cards.length;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: layer === 'back' ? 8 : 30,
      }}
    >
      {layer === 'back' && (
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{position: 'absolute', inset: 0, opacity: 0.28}}
        >
          <ellipse
            cx="960"
            cy={centerY}
            rx={rx}
            ry={ry}
            fill="none"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="1.5"
          />
        </svg>
      )}
      {cards.map((card, i) => {
        const angle = (i / n) * Math.PI * 2 + frame * speedRadPerFrame;
        const sinA = Math.sin(angle);
        const cosA = Math.cos(angle); // >0 front, <0 back
        const isFront = cosA >= 0;
        if ((layer === 'front' && !isFront) || (layer === 'back' && isFront)) {
          return null;
        }
        const depth = (cosA + 1) / 2; // 0 (back) -> 1 (front)
        const x = 960 + rx * sinA;
        const y = centerY + ry * cosA;
        const scale = 0.68 + 0.38 * depth;
        const opacity = 0.35 + 0.65 * depth;
        const blurPx = (1 - depth) * 3.5;
        const rotY = -sinA * 24;
        return (
          <div
            key={card.tag}
            style={{
              position: 'absolute',
              left: x - 135,
              top: y - 78,
              width: 270,
              height: 156,
              borderRadius: 22,
              padding: '20px 24px',
              backgroundColor: 'rgba(18, 22, 30, 0.72)',
              backdropFilter: 'blur(14px)',
              border: `1.5px solid ${isFront ? accentColor : 'rgba(255,255,255,0.18)'}`,
              boxShadow: isFront
                ? `0 18px 42px rgba(0,0,0,0.48), 0 0 24px ${accentColor}33`
                : '0 10px 24px rgba(0,0,0,0.35)',
              opacity,
              filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
              transform: `perspective(1000px) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{fontFamily: APPLE_FONT_CN, fontSize: 20, fontWeight: 800, color: accentColor}}>
              {card.tag}
            </div>
            <div style={{fontFamily: APPLE_FONT_CN, fontSize: 34, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.1}}>
              {card.value}
            </div>
            {card.sub && (
              <div style={{fontFamily: APPLE_FONT_CN, fontSize: 18, fontWeight: 600, color: 'rgba(255,255,255,0.62)'}}>
                {card.sub}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
