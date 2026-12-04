// 트레일러(45초): 누구에게 무엇이 좋은 앱인지 앞부분에서 바로 보여 준다.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, Caption, Page, Pill, Shot, useIn} from './ui.jsx';

const S = 30; // fps
const Hook = () => {
  const a = useIn(0), b = useIn(14), c = useIn(34);
  return (
    <Page>
      <div style={{position: 'absolute', left: 140, top: 230, ...a}}><Pill color={C.roseInk} soft={C.roseSoft}>제천여고 2학년 기하</Pill></div>
      <div style={{position: 'absolute', left: 140, top: 320, fontSize: 104, fontWeight: 800, letterSpacing: -3, lineHeight: 1.12, ...b}}>
        공간도형, 아직도<br /><span style={{color: C.rose}}>머릿속으로만</span> 그리나요?
      </div>
      <div style={{position: 'absolute', left: 144, top: 640, fontSize: 42, color: C.muted, ...c}}>교과서 그림은 멈춰 있고, 시험은 다가옵니다.</div>
    </Page>
  );
};

const TitleCard = () => {
  const a = useIn(0), b = useIn(12), c = useIn(26);
  return (
    <Page bg={C.green}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 140, color: '#fff'}}>
        <div style={{fontSize: 34, color: '#f2c4d0', fontWeight: 700, ...a}}>학생을 위한 기하 학습 사이트</div>
        <div style={{fontSize: 130, fontWeight: 800, letterSpacing: -4, marginTop: 10, ...b}}>공간을 읽는 기하 <span style={{color: '#f2c4d0'}}>2.0</span></div>
        <div style={{display: 'flex', gap: 18, marginTop: 34, ...c}}>
          {['보고', '움직이고', '풀고', '다시 풀기'].map((t, i) => <span key={t} style={{fontSize: 40, fontWeight: 700, padding: '10px 26px', borderRadius: 999, background: i % 2 ? '#7a3d52' : 'rgba(255,255,255,.14)'}}>{t}</span>)}
        </div>
      </div>
    </Page>
  );
};

const Feature = ({no, title, sub, points, src, y1 = 0, cap}) => {
  const a = useIn(0), b = useIn(12);
  return (
    <Page label="이렇게 써요" step={no}>
      <div style={{position: 'absolute', left: 90, top: 150, width: 640, ...a}}>
        <div style={{fontSize: 72, fontWeight: 800, letterSpacing: -2, lineHeight: 1.15}}>{title}</div>
        <div style={{fontSize: 34, color: C.muted, marginTop: 18, lineHeight: 1.4}}>{sub}</div>
        <div style={{marginTop: 30, display: 'flex', flexDirection: 'column', gap: 14}}>
          {points.map((p, i) => <Pill key={p} color={i % 2 ? C.roseInk : C.green} soft={i % 2 ? C.roseSoft : C.greenSoft} style={{alignSelf: 'flex-start', fontSize: 30}}>{p}</Pill>)}
        </div>
      </div>
      <div style={{position: 'absolute', right: 80, top: 150, ...b}}><Shot src={src} w={1040} h={690} y1={y1} from={1} to={1.04} /></div>
      <Caption text={cap} delay={20} />
    </Page>
  );
};

const Outro = () => {
  const a = useIn(0), b = useIn(14);
  return (
    <Page>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', paddingLeft: 140}}>
        <div style={{fontSize: 92, fontWeight: 800, letterSpacing: -3, ...a}}>오늘 배운 공간,<br /><span style={{color: C.rose}}>오늘 바로</span> 확인하기.</div>
        <div style={{marginTop: 40, fontSize: 40, fontWeight: 700, color: C.green, ...b}}>ryujuyeon.github.io/jecheon-girls-geometry-final</div>
        <div style={{marginTop: 14, fontSize: 30, color: C.muted, ...b}}>로그인 없이 바로 · 휴대폰에서도 · 만든 사람 제천여고 류주연</div>
      </div>
    </Page>
  );
};

export const TRAILER_FRAMES = 45 * S;
export const Trailer = () => {
  const f = useCurrentFrame();
  const vol = interpolate(f, [0, 20, TRAILER_FRAMES - 45, TRAILER_FRAMES], [0, .5, .5, 0], {extrapolateRight: 'clamp'});
  const seq = [
    [0, 5, <Hook />],
    [5, 5, <TitleCard />],
    [10, 8, <Feature no="01 개념·실험" title={<>손으로 돌려 보는<br />3D·2D 실험 16개</>} sub="종이접기로 만드는 이차곡선, 원뿔의 단면, 정사영을 직접 움직여 봐요." points={['이차곡선 · 공간 · 벡터', '예측 → 조작 → 설명']} src="feat-lab.jpg" cap="그림이 움직이면, 공식이 왜 그런지 보입니다." />],
    [18, 8, <Feature no="02 문제 연습" title={<>창작 문제 190개,<br />바로 자동 채점</>} sub="분수·루트·π도 그대로 입력하면 채점돼요. 틀린 문제는 오답노트에 자동으로 모입니다." points={['힌트 2단계 · 해설', '오답노트 자동 수집']} src="feat-bank.jpg" y1={60} cap="풀고, 채점하고, 틀린 이유까지 남겨요." />],
    [26, 8, <Feature no="03 시험 대비" title={<>내 시험 범위로<br />준비도와 실전 연습</>} sub="학기마다 범위를 정하고, 제한 시간 안에 답과 풀이를 써 보며 시험 감각을 익혀요." points={['시간 제한 실전 연습', '동형 문제 학습지 인쇄']} src="now-timed.jpg" cap="숫자만 바꾼 같은 유형으로 다시 풀고, 종이로 뽑아요." />],
    [34, 6, <Feature no="04 선생님" title={<>이름 없이,<br />학급 기록을 한눈에</>} sub="익명 학습 코드로 저장된 풀이 기록을 담당 선생님만 볼 수 있어요(Supabase · RLS)." points={['개인정보 저장 없음', '반 전체 오답 유형']} src="now-teacher.jpg" cap="학생은 코드만, 선생님은 담당 학급만 봅니다." />],
    [40, 5, <Outro />],
  ];
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Audio src={staticFile('music.mp3')} volume={vol} />
      {seq.map(([s, d, el], i) => <Sequence key={i} from={s * S} durationInFrames={d * S}>{el}</Sequence>)}
    </AbsoluteFill>
  );
};
