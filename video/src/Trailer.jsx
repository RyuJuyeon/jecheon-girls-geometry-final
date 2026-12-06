// 트레일러(59초): 누구에게 무엇이 좋은 앱인지 앞부분에서 바로 보여 준다.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, Caption, Page, Pill, Shot, useIn} from './ui.jsx';

const S = 30; // fps
const Hook = () => {
  const a = useIn(0), b = useIn(14), c = useIn(34);
  return (
    <Page>
      <div style={{position: 'absolute', left: 140, top: 230, ...a}}><Pill color={C.roseInk} soft={C.roseSoft}>고등학교 2학년 기하</Pill></div>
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
        <div style={{fontSize: 34, color: '#f2c4d0', fontWeight: 700, ...a}}>고등학교 2학년 학생을 위한 기하 학습 사이트</div>
        <div style={{fontSize: 130, fontWeight: 800, letterSpacing: -4, marginTop: 10, ...b}}>공간을 읽는 기하 <span style={{color: '#f2c4d0'}}>2.0</span></div>
        <div style={{display: 'flex', gap: 18, marginTop: 34, ...c}}>
          {['보고', '움직이고', '풀고', '다시 풀기'].map((t, i) => <span key={t} style={{fontSize: 40, fontWeight: 700, padding: '10px 26px', borderRadius: 999, background: i % 2 ? '#7a3d52' : 'rgba(255,255,255,.14)'}}>{t}</span>)}
        </div>
      </div>
    </Page>
  );
};

const Feature = ({no, title, sub, points, src, video, rate, skip, y1 = 0, cap}) => {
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
      <div style={{position: 'absolute', right: 80, top: 150, ...b}}><Shot src={src} video={video} rate={rate} skip={skip} w={1040} h={video ? 623 : 690} y1={y1} from={1} to={1.04} tag={video ? '실제 화면 녹화' : undefined} tagColor={C.rose} /></div>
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
        <div style={{marginTop: 14, fontSize: 30, color: C.muted, ...b}}>로그인 없이 바로 · 휴대폰에서도 · 만든 사람 2026336001 류주연</div>
      </div>
    </Page>
  );
};

export const TRAILER_FRAMES = 59 * S;
export const Trailer = () => {
  const f = useCurrentFrame();
  const vol = interpolate(f, [0, 20, TRAILER_FRAMES - 45, TRAILER_FRAMES], [0, .2, .2, 0], {extrapolateRight: 'clamp'});
  const seq = [
    [0, 5, <Hook />],
    [5, 5, <TitleCard />],
    [10, 9, <Feature no="01 개념·실험" title={<>손으로 접어 보는<br />이차곡선 실험</>} sub="종이를 접을 때마다 접는 선이 쌓여 포물선이 생겨요. 3D·2D 실험 16개를 직접 움직여 봐요." points={['예측 → 조작 → 설명', '이차곡선 · 공간 · 벡터']} video="lab.webm" skip={15} cap="그림이 움직이면, 공식이 왜 그런지 보입니다." />],
    [19, 9, <Feature no="02 문제은행" title={<>내 수준에 맞게<br />골라 풀고 바로 채점</>} sub="창작 문제 190개를 기본·적용·도전 중에서 골라 풀어요. 분수·루트·π도 그대로 입력하면 자동 채점." points={['기본 · 적용 · 도전', '틀리면 오답노트로']} video="grade.webm" rate={0.75} cap="틀려도 괜찮아요. 바로 알려 주고, 다시 풀게 해요." />],
    [28, 9, <Feature no="03 오답노트" title={<>틀린 문제는<br />숫자를 바꿔 다시</>} sub="틀린 문제는 오답노트에 자동으로 모이고, 같은 유형을 숫자만 바꾼 변형 문제로 다시 풀어요." points={['틀린 이유 기록', '변형 문제 3연속 정답']} src="now-custom.jpg" y1={40} cap="같은 실수를 두 번 하지 않도록." />],
    [37, 9, <Feature no="04 시험 대비" title={<>내 시험 범위에서<br />예상 점수까지</>} sub="매 학기 시험 범위를 정하고, 난이도별 제한 시간 안에 답과 풀이를 쓰면 이번 연습의 예상 점수를 보여 줘요." points={['매 학기 시험 범위 설정', '답 + 풀이 예상 점수']} src="now-timed-result.jpg" cap="시험 시간의 압박, 미리 연습해요." />],
    [46, 8, <Feature no="05 선생님께" title={<>내 오답 분석을<br />선생님께 보내기</>} sub="이름 없는 요약 코드로 오답 유형·틀린 이유를 보내면, 선생님은 반 전체 결과를 한눈에 봐요." points={['결과 요약 코드', '개인정보 저장 없음']} src="now-classsum.jpg" y1={30} cap="학생은 코드만, 선생님은 담당 학급만 봅니다." />],
    [54, 5, <Outro />],
  ];
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Audio src={staticFile('music.mp3')} volume={vol} />
      {seq.map(([s, d, el], i) => <Sequence key={i} from={s * S} durationInFrames={d * S}><Sequence from={i ? 12 : 18}><Audio src={staticFile(`voice/t0${i + 1}.mp3`)} /></Sequence>{el}</Sequence>)}
    </AbsoluteFill>
  );
};
