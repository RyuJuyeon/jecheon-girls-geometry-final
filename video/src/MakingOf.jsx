// 만든 과정 소개 영상(약 2분 40초): 고치기 전/후 비교, 바꾼 이유, 실제로 AI에게 한 말.
// 고치기 전 화면은 저장소의 예전 커밋을 그대로 빌드해서 찍은 것이다(video/README.md 참고).
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {BeforeAfter, C, Caption, Page, Pill, Shot, useIn} from './ui.jsx';

const S = 30;
const Intro = () => {
  const a = useIn(0), b = useIn(14), c = useIn(30);
  return (
    <Page>
      <div style={{position: 'absolute', left: 140, top: 200, ...a}}><Pill color={C.roseInk} soft={C.roseSoft}>기말과제 · 만든 과정</Pill></div>
      <div style={{position: 'absolute', left: 140, top: 290, fontSize: 110, fontWeight: 800, letterSpacing: -3, lineHeight: 1.1, ...b}}>공간을 읽는 기하 <span style={{color: C.rose}}>2.0</span><br />이렇게 고쳐 왔어요</div>
      <div style={{position: 'absolute', left: 144, top: 600, fontSize: 36, color: C.muted, lineHeight: 1.6, ...c}}>
        제천여고 2학년 기하 수업용 학습 사이트 · 제천여고 류주연<br />
        Codex로 시작해 Claude와 이어서 다듬음 · 2026년 11월 10일 ~ 12월 5일
      </div>
    </Page>
  );
};

const Stats = () => {
  const items = [['커밋한 날', '6일', '11/10 · 11/22 · 11/27 · 12/3 · 12/4 · 12/5'], ['병합한 PR', '35+', '기능마다 브랜치 → 검증 → 병합'], ['자동 테스트', '24개', '화면 폭 320~1440px · 오류 상태까지'], ['창작 문제', '190+30', '교과서 문제를 옮기지 않고 새로 만듦']];
  return (
    <Page label="만든 과정" step="한눈에">
      <div style={{position: 'absolute', top: 130, left: 80, fontSize: 60, fontWeight: 800, ...useIn(0)}}>요청하고, 확인하고, 다시 고치기</div>
      <div style={{position: 'absolute', top: 260, left: 80, right: 80, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 26}}>
        {items.map(([k, v, s], i) => {
          const st = useIn(10 + i * 8);
          return <div key={k} style={{background: '#fff', border: `2px solid ${i % 2 ? C.roseLine : C.line}`, borderTop: `8px solid ${i % 2 ? C.rose : C.green}`, borderRadius: 18, padding: 30, ...st}}>
            <div style={{fontSize: 28, color: C.muted, fontWeight: 700}}>{k}</div>
            <div style={{fontSize: 84, fontWeight: 800, color: i % 2 ? C.roseInk : C.green, marginTop: 8}}>{v}</div>
            <div style={{fontSize: 24, color: C.muted, marginTop: 8, lineHeight: 1.4}}>{s}</div>
          </div>;
        })}
      </div>
      <div style={{position: 'absolute', top: 640, left: 80, right: 80, fontSize: 32, lineHeight: 1.6, color: C.ink, ...useIn(50)}}>
        한 번에 다 맡기지 않고, <b style={{color: C.rose}}>화면을 보고 마음에 안 드는 곳을 한 군데씩</b> 말했습니다.<br />
        고칠 때마다 이유를 CHECKLIST.md에 적고, 테스트가 통과한 뒤에만 배포했습니다.
      </div>
      <Caption text="지금부터 고치기 전과 고친 뒤를 차례로 보여 드릴게요." delay={70} />
    </Page>
  );
};

const States = () => {
  const a = useIn(0), b = useIn(12), c = useIn(24);
  return (
    <Page label="만든 과정" step="고친 곳 06">
      <div style={{position: 'absolute', top: 104, left: 80, fontSize: 56, fontWeight: 800, ...a}}><span style={{color: C.rose}}>06</span> 휴대폰 · 빈 화면 · 오류 상태까지</div>
      <div style={{position: 'absolute', top: 210, left: 80, display: 'flex', gap: 36, alignItems: 'flex-start'}}>
        <div style={b}><Shot src="now-mobile.jpg" w={360} h={640} tag="휴대폰" y1={300} /></div>
        <div style={b}><Shot src="now-teacher.jpg" w={640} h={640} tag="DB 연결 없음" tagColor={C.rose} y1={120} /></div>
        <div style={{width: 640, ...c}}>
          {[['휴대폰', '320px 폭까지 가로 넘침 없음. 메뉴 열기·닫기, 키보드로도 이동'], ['빈 화면', '오답노트가 비었을 때, 시험 범위에 문제가 없을 때 할 일을 안내'], ['오류', '데이터베이스가 끊겨도 채점·오답노트는 그대로. 기록은 기기에 모았다가 다시 보냄'], ['읽기 쉬움', '글자 크기 3단계, 글자·배경 대비 4.5:1 이상을 테스트로 확인']].map(([k, v], i) => (
            <div key={k} style={{background: i % 2 ? C.roseSoft : C.greenSoft, borderRadius: 14, padding: '16px 22px', marginBottom: 16}}>
              <div style={{fontSize: 24, fontWeight: 800, color: i % 2 ? C.roseInk : C.green}}>{k}</div>
              <div style={{fontSize: 27, marginTop: 4, lineHeight: 1.35}}>{v}</div>
            </div>
          ))}
        </div>
      </div>
      <Caption text="“데이터베이스 연결이 실패해도 기존 사이트 기능이 정상적으로 작동하도록 구현해 줘.”" delay={40} />
    </Page>
  );
};

const Outro = () => {
  const a = useIn(0), b = useIn(14), c = useIn(28);
  return (
    <Page>
      <div style={{position: 'absolute', left: 140, top: 210, fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1.15, ...a}}>AI가 처음 준 화면에서<br /><span style={{color: C.rose}}>우리 반 수업에 맞는</span> 사이트로</div>
      <div style={{position: 'absolute', left: 144, top: 520, fontSize: 34, lineHeight: 1.7, color: C.ink, ...b}}>
        배포 · <b style={{color: C.green}}>ryujuyeon.github.io/jecheon-girls-geometry-final</b><br />
        저장소 · <b style={{color: C.green}}>github.com/RyuJuyeon/jecheon-girls-geometry-final</b><br />
        바꾼 내용과 이유 · 저장소 맨 위 <b style={{color: C.roseInk}}>CHECKLIST.md</b>
      </div>
      <div style={{position: 'absolute', left: 144, top: 790, fontSize: 28, color: C.muted, ...c}}>이 영상도 Claude가 Remotion 코드로 만들었습니다 · 코드는 저장소 video 폴더</div>
    </Page>
  );
};

const scenes = [
  [8, <Intro />],
  [12, <Stats />],
  [20, <BeforeAfter no={1} title="첫 화면: 차시 안내지 → 학습 플랫폼" before="v1-first-home.jpg" after="now-home.jpg"
    beforeNote="AI가 처음 준 화면: 가운데 큰 제목, '1차시 시작하기' 버튼, 메뉴는 1차시·2차시뿐" afterNote="왼쪽 제목 + 6개 카테고리 구성 안내, 메뉴 순서 = 페이지 순서"
    why="두 차시 수업만이 아니라 기하 전 범위를 학생이 스스로 찾아 공부하게 하고 싶었어요."
    said="기말고사 범위 뿐만 아니라 기하 전 범위에 대해서 만들어줘" />],
  [20, <BeforeAfter no={2} title="색: 남색 → 초록 → 초록과 분홍" before="pregreen-home.jpg" after="now-home.jpg"
    beforeNote="남색(네이비) 한 가지 색으로 된 화면" afterNote="눈이 편한 초록으로 구조를, 분홍으로 강조를. 단원색도 이차곡선=분홍"
    why="학생이 오래 보는 화면이라 눈의 피로를 줄이고, 여고 분위기에 맞게 초록과 분홍이 어울리도록."
    said="색감을 초록으로 만들고 싶은데 눈에 피로도를 낮추고 싶어 … 너무 초록색만 있어" />],
  [20, <BeforeAfter no={3} title="메인의 차시 블록 → 문제은행 아카이브" before="prearchive-lesson.jpg" after="now-archive.jpg"
    beforeNote="메인 한가운데 'LESSON 01~03'과 '이 차시 필수 0/8' 진행 표시" afterNote="문제은행 아래 '집중 복습 아카이브'로 단원별 정리(기록은 그대로)"
    why="어느 카테고리에도 속하지 않고 문제은행과 겹쳐서, 메인 흐름을 끊었어요."
    said="이부분은 문제 은행에서 접할 수 있는거니까 굳이 안 넣어도 될 것 같아" />],
  [20, <BeforeAfter no={4} title="PDF 목록 → 출력 탭(오답 출력 · 동형 학습지)" before="preprint-downloads.jpg" after="now-worksheet.jpg"
    beforeNote="차시별 PDF 10종을 내려받는 카드 목록" afterNote="내 오답 A4 출력 + 숫자를 바꾼 동형 문제 학습지(답지는 마지막 쪽)"
    why="한 번 뽑으면 끝나는 PDF보다, 내가 틀린 유형을 매번 새 숫자로 종이에 풀어 보는 게 시험에 도움이 돼요."
    said="틀린 문제를 출력하게 하거나 아니면 무작위로 동형 문제 출력 가능하게 하는게 더 나을거 같은데?" />],
  [20, <BeforeAfter no={5} title="기기에만 남던 기록 → 학급 데이터베이스(Supabase)" before="predb-mistakes.jpg" after="now-teacher.jpg"
    beforeNote="풀이 기록이 학생 기기(localStorage)에만 남음. 기기를 바꾸면 사라짐" afterNote="익명 학습 코드로 저장, 학생=자기 기록만 · 교사=담당 학급만(RLS)"
    why="수업에서 반 전체가 어디서 틀리는지 보고 싶었지만, 학생 이름 같은 개인정보는 저장하지 않기로 했어요."
    said="학생의 실명이나 개인정보 대신 익명 학습 코드를 사용해 줘 … 교사 권한은 서버에서 검증해 줘" />],
  [20, <States />],
  [12, <Outro />],
];
export const MAKING_FRAMES = scenes.reduce((s, [d]) => s + d, 0) * S;
export const MakingOf = () => {
  const f = useCurrentFrame();
  const vol = interpolate(f, [0, 30, MAKING_FRAMES - 60, MAKING_FRAMES], [0, .32, .32, 0], {extrapolateRight: 'clamp'});
  let t = 0;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Audio src={staticFile('music.mp3')} volume={vol} />
      {scenes.map(([d, el], i) => { const from = t; t += d; return <Sequence key={i} from={from * S} durationInFrames={d * S}>{el}</Sequence>; })}
    </AbsoluteFill>
  );
};
