import React from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame} from 'remotion';
import {MinimalProgressPill,PerspectiveGlassWing,OrbitalCarousel360} from './AppleMGKit';
import {AnimatedCursor} from './DemoOverlays';
const cards=[{tag:'01',value:'证据'},{tag:'02',value:'观点'},{tag:'03',value:'示范'}];
const Demo=()=>{const f=useCurrentFrame(),orbit={cards,frame:f,centerY:294,rx:380,ry:45,accentColor:'#82ffe3'};
return <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 70%,#24475b,#0a1019 70%)',fontFamily:'system-ui,sans-serif',color:'white'}}>
<MinimalProgressPill steps={['Orbit','Focus']} activeIndex={f<70?0:1}/>
{f<70?<><OrbitalCarousel360 {...orbit} layer="back"/><div style={{position:'absolute',top:175,left:'33%',fontSize:67,letterSpacing:-4,fontWeight:800,color:'#c5fff2'}}>Auto Talk</div><OrbitalCarousel360 {...orbit} layer="front"/></>:<PerspectiveGlassWing side="left" localFrame={f-70} width={380} minHeight={155} eyebrow="AUTO TALK" title="Motion in focus" accentColor="#82ffe3">A beat, not a slide.</PerspectiveGlassWing>}
{f>=70&&<AnimatedCursor x={600+Math.min(f-70,30)*2} y={319} clicking={f>98&&f<106}/>}</AbsoluteFill>};
registerRoot(()=> <Composition id="AutoTalk" component={Demo} width={960} height={540} fps={30} durationInFrames={120}/>);
