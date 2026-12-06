// 두 영상이 함께 쓰는 화면 조각. 색과 글꼴은 사이트(공간을 읽는 기하 2.0)와 같은 초록·분홍 팔레트를 쓴다.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

export const C = {
  paper: '#f5f7f3', card: '#ffffff', ink: '#26382f', muted: '#526258', line: '#cdd8cf',
  green: '#2c5446', green2: '#3f745d', greenSoft: '#e7f0ea', rose: '#a14d66', roseInk: '#8c3f57', roseSoft: '#fbf0f3', roseLine: '#e6c6cf',
};
export const FONT = 'Pretendard Variable, Pretendard, sans-serif';

export const FontFace = () => (
  <style>{`@font-face{font-family:'Pretendard Variable';src:url('${staticFile('fonts/PretendardVariable.woff2')}') format('woff2');font-weight:45 920;font-display:block}`}</style>
);

// 들어오는 움직임(아래에서 살짝 올라오며 나타남)
export const useIn = (delay = 0, dist = 30) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const p = spring({frame: f - delay, fps, config: {damping: 200}, durationInFrames: 22});
  return {opacity: p, transform: `translateY(${(1 - p) * dist}px)`};
};

export const Page = ({children, label, step, bg = C.paper}) => (
  <AbsoluteFill style={{background: bg, fontFamily: FONT, color: C.ink}}>
    <FontFace />
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 10, background: `linear-gradient(90deg, ${C.green} 0 70%, ${C.rose} 70%)`}} />
    {label && (
      <div style={{position: 'absolute', top: 44, left: 80, right: 80, display: 'flex', justifyContent: 'space-between', fontSize: 26, color: C.muted, fontWeight: 600}}>
        <span><b style={{color: C.green}}>공간을 읽는 기하 2.0</b> · {label}</span>
        {step && <span style={{color: C.roseInk}}>{step}</span>}
      </div>
    )}
    {children}
  </AbsoluteFill>
);

// 아래 자막
export const Caption = ({text, delay = 6}) => {
  const st = useIn(delay, 16);
  if (!text) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 54, display: 'flex', justifyContent: 'center', ...st}}>
      <div style={{background: 'rgba(31,58,51,.92)', color: '#fff', fontSize: 38, fontWeight: 600, padding: '16px 34px', borderRadius: 14, maxWidth: 1560, textAlign: 'center', lineHeight: 1.4}}>{text}</div>
    </div>
  );
};

// 브라우저 창 모양 화면(천천히 확대·이동)
export const Shot = ({src, video, rate = 1, skip = 0, w = 1100, h = 640, from = 1, to = 1.06, y0 = 0, y1 = 0, tag, tagColor = C.green, style}) => {
  const f = useCurrentFrame(); const {durationInFrames} = useVideoConfig();
  const k = interpolate(f, [0, durationInFrames], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  const scale = from + (to - from) * k, ty = y0 + (y1 - y0) * k;
  return (
    <div style={{width: w, height: h, borderRadius: 18, overflow: 'hidden', background: '#fff', border: `2px solid ${C.line}`, boxShadow: '0 24px 60px rgba(38,56,47,.16)', position: 'relative', ...style}}>
      <div style={{height: 38, background: '#eef2ee', borderBottom: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px'}}>
        {['#e7a1b2', '#e8c58c', '#9cc5a9'].map(c => <span key={c} style={{width: 13, height: 13, borderRadius: 7, background: c}} />)}
        {tag && <span style={{marginLeft: 'auto', fontSize: 20, fontWeight: 700, color: '#fff', background: tagColor, padding: '3px 12px', borderRadius: 8}}>{tag}</span>}
      </div>
      <div style={{height: h - 38, overflow: 'hidden'}}>
        {video
          ? <OffthreadVideo src={staticFile('clips/' + video)} muted playbackRate={rate} startFrom={skip} style={{width: '100%', display: 'block'}} />
          : <Img src={staticFile('shots/' + src)} style={{width: '100%', transformOrigin: 'top center', transform: `translateY(${-ty}px) scale(${scale})`}} />}
      </div>
    </div>
  );
};

export const Pill = ({children, color = C.green, soft = C.greenSoft, style}) => (
  <span style={{display: 'inline-block', background: soft, color, fontWeight: 700, fontSize: 28, padding: '8px 18px', borderRadius: 999, ...style}}>{children}</span>
);

// 고치기 전/후 비교 장면
export const BeforeAfter = ({no, title, before, after, beforeNote, afterNote, why, said, y1b = 0, y1a = 0}) => {
  const a = useIn(0), b = useIn(10), c = useIn(26), d = useIn(40);
  return (
    <Page label="만든 과정" step={`고친 곳 ${no}`}>
      <div style={{position: 'absolute', top: 104, left: 80, right: 80, ...a}}>
        <div style={{fontSize: 56, fontWeight: 800, letterSpacing: -1}}><span style={{color: C.rose}}>{String(no).padStart(2, '0')}</span> {title}</div>
      </div>
      <div style={{position: 'absolute', top: 210, left: 80, display: 'flex', gap: 40, alignItems: 'flex-start'}}>
        <div style={b}>
          <Shot src={before} w={760} h={440} tag="고치기 전" tagColor="#7d8a82" y1={y1b} />
          <div style={{fontSize: 26, color: C.muted, marginTop: 12, width: 760}}>{beforeNote}</div>
        </div>
        <div style={{fontSize: 70, color: C.rose, marginTop: 180, fontWeight: 800, ...c}}>→</div>
        <div style={c}>
          <Shot src={after} w={760} h={440} tag="고친 뒤" tagColor={C.green} y1={y1a} />
          <div style={{fontSize: 26, color: C.green, marginTop: 12, width: 760, fontWeight: 600}}>{afterNote}</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 80, right: 80, top: 760, display: 'flex', gap: 24, ...d}}>
        <div style={{flex: 1, background: C.greenSoft, borderRadius: 16, padding: '18px 26px'}}>
          <div style={{fontSize: 22, fontWeight: 800, color: C.green}}>바꾼 이유</div>
          <div style={{fontSize: 30, marginTop: 6, lineHeight: 1.35}}>{why}</div>
        </div>
        <div style={{flex: 1.25, background: C.roseSoft, border: `2px solid ${C.roseLine}`, borderRadius: 16, padding: '18px 26px'}}>
          <div style={{fontSize: 22, fontWeight: 800, color: C.roseInk}}>내가 AI에게 한 말</div>
          <div style={{fontSize: 28, marginTop: 6, lineHeight: 1.35}}>“{said}”</div>
        </div>
      </div>
    </Page>
  );
};
