// 만든 과정 소개 영상(약 2분 52초): 고치기 전/후 비교, 바꾼 이유, 실제로 AI에게 한 말.
// 고치기 전 화면은 저장소의 예전 커밋을 그대로 빌드해서 찍은 것이다(video/README.md 참고).
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {BeforeAfter, C, Caption, Page, Pill, Shot, useIn} from './ui.jsx';
import VOICE from './voice.json';

const S = 30;
const Intro = () => {
  const a = useIn(0), b = useIn(14), c = useIn(30);
  return (
    <Page>
      <div style={{position: 'absolute', left: 140, top: 200, ...a}}><Pill color={C.roseInk} soft={C.roseSoft}>기말과제 · 만든 과정</Pill></div>
      <div style={{position: 'absolute', left: 140, top: 290, fontSize: 110, fontWeight: 800, letterSpacing: -3, lineHeight: 1.1, ...b}}>공간을 읽는 기하 <span style={{color: C.rose}}>2.0</span><br />이렇게 고쳐 왔어요</div>
      <div style={{position: 'absolute', left: 144, top: 600, fontSize: 36, color: C.muted, lineHeight: 1.6, ...c}}>
        고등학교 2학년 기하를 배우는 학생을 위한 학습 사이트 · 2026336001 류주연<br />
        Codex로 시작해 Claude와 이어서 다듬음 · 2026년 11월 16일 ~ 12월 8일
      </div>
    </Page>
  );
};

const Stats = () => {
  const items = [['12주차 수업일(11/18)부터 커밋한 날', '7일', '11/22 · 11/27 · 12/3 · 12/4 · 12/5 · 12/6 · 12/8'], ['병합한 PR', '47개', '기능마다 브랜치 → 검증 → 병합'], ['자동 테스트', '27개', '화면 폭 320~1440px · 오류 상태까지'], ['창작 문제', '190+30', '교과서 문제를 옮기지 않고 새로 만듦']];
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
      <Caption text="고치기 전과 고친 뒤를 차례로 보고, 마지막에 이 사이트의 강점을 보여 드릴게요." delay={70} />
    </Page>
  );
};


// 이 사이트의 강점: 학생이 실제로 쓰는 흐름(난이도 선택 → 오답 → 변형 → 시간 제한·예상 점수 → 선생님께 보내기)
const StrengthPanel = ({no, title, sub, shots, said}) => {
  const a = useIn(0), b = useIn(10), c = useIn(30);
  return (
    <Page label="이 사이트의 강점" step={`강점 ${no} / 5`}>
      <div style={{position: 'absolute', left: 80, top: 120, width: 560, ...a}}>
        <div style={{fontSize: 30, fontWeight: 800, color: C.rose}}>강점 {String(no).padStart(2, '0')}</div>
        <div style={{fontSize: 60, fontWeight: 800, letterSpacing: -1.5, lineHeight: 1.18, marginTop: 8}}>{title}</div>
        <div style={{fontSize: 30, color: C.muted, marginTop: 20, lineHeight: 1.5}}>{sub}</div>
      </div>
      <div style={{position: 'absolute', right: 80, top: 120, display: 'flex', gap: 26, ...b}}>
        {shots.map(([src, tag, y1], i) => <Shot key={src} src={src} w={shots.length > 1 ? 560 : 1140} h={680} tag={tag} tagColor={i % 2 ? C.rose : C.green} y1={y1 || 0} />)}
      </div>
      {said && <div style={{position: 'absolute', left: 80, right: 80, bottom: 50, display: 'flex', justifyContent: 'center', ...c}}>
        <div style={{background: C.roseSoft, border: `2px solid ${C.roseLine}`, borderRadius: 14, padding: '12px 28px', fontSize: 28, maxWidth: 1600}}><b style={{color: C.roseInk}}>내가 AI에게 한 말</b> “{said}”</div>
      </div>}
    </Page>
  );
};
const strengthList = [
  {title: <>난이도를 골라<br />바로 채점</>, sub: '문제은행 190문항을 단원·기본/적용/도전·풀이 상태로 골라 풀어요. 분수·루트·π도 입력하면 자동 채점.', shots: [['now-bank-level.jpg', '도전만 골라 보기', 40]]},
  {title: <>틀린 문제는<br />숫자를 바꿔 다시</>, sub: '오답노트에 모인 문제를 유형별로 묶고, 같은 유형을 숫자만 바꾼 변형 문제로 3번 연속 맞히면 완료. 다른 날 원래 문제를 맞히면 졸업.', shots: [['now-custom.jpg', '오답 유형 맞춤 복습', 40], ['now-drill2.jpg', '숫자 바꾼 변형 문제', 40]]},
  {title: <>제한 시간 안에<br />풀고 점수 예측</>, sub: '난이도마다 제한 시간이 달라요. 답(자동 채점 60%)과 풀이(채점 기준 40%)를 함께 보고 이번 연습의 예상 점수를 보여 줘요.', shots: [['now-timed-result.jpg', '예상 점수 44점 / 100', 0]], said: '맞추기만 하는게 아니라 풀이에 답변하는 것도 포함해서 점수 예측하도록 하는거지'},
  {title: <>내 시험 범위의<br />준비도가 보여요</>, sub: '정한 시험 범위 안에서 단원별 준비도와 준비 단계(기본 다지기 → 탄탄해요)를 보여 주고, 다음에 풀 문제를 추천해요.', shots: [['now-readiness.jpg', '준비도 · 준비 단계', 0]]},
  {title: <>내 오답 분석을<br />선생님께 보내기</>, sub: '이름 없는 결과 요약 코드 한 줄로 내 준비도·오답 유형·틀린 이유를 보내면, 선생님은 반 전체 결과를 모아 표로 봐요.', shots: [['now-code.jpg', '결과 요약 코드', 60], ['now-classsum.jpg', '반 결과 모아 보기', 40]]},
];
const Strengths = () => (
  <AbsoluteFill>{strengthList.map((p, i) => <Sequence key={i} from={i * 7 * S} durationInFrames={7 * S}><Audio src={staticFile(`voice/m09${'abcde'[i]}.mp3`)} startFrom={0} /><StrengthPanel no={i + 1} {...p} /></Sequence>)}</AbsoluteFill>
);

const States = () => {
  const a = useIn(0), b = useIn(12), c = useIn(24);
  return (
    <Page label="만든 과정" step="고친 곳 07">
      <div style={{position: 'absolute', top: 104, left: 80, fontSize: 56, fontWeight: 800, ...a}}><span style={{color: C.rose}}>07</span> 휴대폰 · 처음 방문 · 오류 상태까지</div>
      <div style={{position: 'absolute', top: 210, left: 80, display: 'flex', gap: 26, alignItems: 'flex-start'}}>
        <div style={b}><Shot src="now-mobile.jpg" w={300} h={600} tag="휴대폰" y1={0} from={1} to={1} /></div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 22, ...b}}>
          <Shot src="now-guide.jpg" w={620} h={289} tag="처음이라면 세 걸음" from={1} to={1} />
          <div style={{display: 'flex', gap: 22}}>
            <Shot src="now-404.jpg" w={299} h={289} tag="없는 주소" tagColor={C.rose} from={1} to={1} />
            <Shot src="now-offline.jpg" w={299} h={289} tag="인터넷 끊김" tagColor={C.rose} from={1} to={1} y1={0} />
          </div>
        </div>
        <div style={{width: 640, ...c}}>
          {[['처음 방문', '시험 범위 → 문제 5개 → 오답노트, 세 걸음 안내와 완료 표시'], ['오류', '없는 주소는 404 안내, 인터넷이 끊기면 무엇이 계속 되는지 안내, 데이터베이스가 끊겨도 채점·오답노트 유지'], ['휴대폰', '320px까지 가로 넘침 없음, 터치로 음악 켜기(무음 스위치 대비), 분할 글꼴로 첫 화면 가볍게'], ['읽기 쉬움', '글자 크기 3단계, 글자·배경 대비 4.5:1 이상을 자동 테스트로 확인']].map(([k, v], i) => (
            <div key={k} style={{background: i % 2 ? C.roseSoft : C.greenSoft, borderRadius: 14, padding: '14px 22px', marginBottom: 14}}>
              <div style={{fontSize: 24, fontWeight: 800, color: i % 2 ? C.roseInk : C.green}}>{k}</div>
              <div style={{fontSize: 26, marginTop: 4, lineHeight: 1.35}}>{v}</div>
            </div>
          ))}
        </div>
      </div>
      <Caption text="“데이터베이스 연결이 실패해도 기존 사이트 기능이 정상적으로 작동하도록 구현해 줘.”" delay={40} />
    </Page>
  );
};


// 채점 기준에 맞춰 정리
const Rubric = () => {
  const rows = [['결과물', 'AI 기본 디자인(가운데 제목·시작 버튼·카드)에서 벗어나 7곳을 고침 · 모든 기능이 배포 사이트에서 작동 · 휴대폰·빈 화면·오류 상태'],
    ['과정 영상', '고치기 전/후 6번 비교 · 바꾼 이유 · 실제로 AI에게 한 말'],
    ['체크리스트', 'CHECKLIST.md 디자인 17줄 + DB 2줄, 1~5차 수정 기록·실제 요청·확인 방법'],
    ['트레일러', '첫 5초에 대상(고등학교 2학년 기하 학습자)과 쓸모(보고·움직이고·풀고·다시 풀기)'],
    ['DB 연결', 'Supabase에 익명 코드로 저장 · RLS · 배포 사이트에서 실제 작동']];
  return (
    <Page label="만든 과정" step="정리">
      <div style={{position: 'absolute', top: 120, left: 80, fontSize: 60, fontWeight: 800, ...useIn(0)}}>평가 기준에 맞춰 보면</div>
      <div style={{position: 'absolute', top: 230, left: 80, right: 80, display: 'flex', flexDirection: 'column', gap: 18}}>
        {rows.map(([k, v], i) => <div key={k} style={{display: 'flex', alignItems: 'center', gap: 28, background: '#fff', border: `2px solid ${i % 2 ? C.roseLine : C.line}`, borderLeft: `10px solid ${i % 2 ? C.rose : C.green}`, borderRadius: 14, padding: '20px 28px', ...useIn(8 + i * 8)}}>
          <div style={{width: 230, fontSize: 34, fontWeight: 800, color: i % 2 ? C.roseInk : C.green}}>{k}</div>
          <div style={{fontSize: 30, lineHeight: 1.4}}>{v}</div>
        </div>)}
      </div>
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
  [Math.max(10, VOICE.m01 + 1.4), <Intro />, 'm01'],
  [Math.max(10, VOICE.m02 + 1.4), <Stats />, 'm02'],
  [Math.max(15, VOICE.m03 + 1.4), <BeforeAfter no={1} title="첫 화면: 차시 안내지 → 학습 플랫폼" before="v1-first-home.jpg" after="now-home.jpg"
    beforeNote="AI가 처음 준 화면: 가운데 큰 제목, '1차시 시작하기' 버튼, 메뉴는 1차시·2차시뿐" afterNote="왼쪽 제목 + 6개 카테고리 구성 안내, 메뉴 순서 = 페이지 순서"
    why="두 차시 수업만이 아니라 기하 전 범위를 학생이 스스로 찾아 공부하게 하고 싶었어요."
    said="기말고사 범위뿐만 아니라 기하 전 범위에 대해서 만들어 줘" />, 'm03'],
  [Math.max(16, VOICE.m04 + 1.4), <BeforeAfter no={2} title="2차시 기말 범위 → 전 범위 + 시험 범위 직접 설정" before="prescope-exam.jpg" after="now-scope.jpg"
    beforeNote="처음 계획: 2차시 수업으로 기말고사 범위만. 시험 준비도 '기말 범위'로 고정" afterNote="이차곡선·공간·벡터 전 범위. 교사·학생이 교과서 소단원을 체크해 매 학기 범위 설정 → 그 범위 안에서 문제은행·준비도"
    why="학기마다 시험 범위가 달라서, 한 번 만들고 끝나는 기말 대비가 아니라 계속 쓰는 사이트가 되게 하고 싶었어요."
    said="매 학기 시험 범위가 달라지니까 나의 시험 준비라고 해 놓고 시험 범위를 그때마다 맞춰서 설정 가능하도록 만들고 싶어" />, 'm04'],
  [Math.max(13, VOICE.m05 + 1.4), <BeforeAfter no={3} title="색: 남색 → 초록 → 초록과 분홍" before="pregreen-home.jpg" after="now-home.jpg"
    beforeNote="남색(네이비) 한 가지 색으로 된 화면" afterNote="눈이 편한 초록으로 구조를, 분홍으로 강조를. 단원색도 이차곡선=분홍"
    why="학생이 오래 보는 화면이라 눈의 피로를 줄이고, 여고 분위기에 맞게 초록과 분홍이 어울리도록."
    said="색감을 초록으로 만들고 싶은데 눈의 피로도를 낮추고 싶어 … 너무 초록색만 있어" />, 'm05'],
  [Math.max(13, VOICE.m06 + 1.4), <BeforeAfter no={4} title="메인의 차시 블록 → 문제은행 아카이브" before="prearchive-lesson.jpg" after="now-archive.jpg"
    beforeNote="메인 한가운데 'LESSON 01~03'과 '이 차시 필수 0/8' 진행 표시" afterNote="문제은행 아래 '집중 복습 아카이브'로 단원별 정리(기록은 그대로)"
    why="어느 카테고리에도 속하지 않고 문제은행과 겹쳐서, 메인 흐름을 끊었어요."
    said="이 부분은 문제은행에서 접할 수 있는 거니까 굳이 안 넣어도 될 것 같아" />, 'm06'],
  [Math.max(13, VOICE.m07 + 1.4), <BeforeAfter no={5} title="PDF 목록 → 출력 탭(오답 출력 · 동형 학습지)" before="preprint-downloads.jpg" after="now-worksheet.jpg"
    beforeNote="차시별 PDF 10종을 내려받는 카드 목록" afterNote="내 오답 A4 출력 + 숫자를 바꾼 동형 문제 학습지(답지는 마지막 쪽)"
    why="한 번 뽑으면 끝나는 PDF보다, 내가 틀린 유형을 매번 새 숫자로 종이에 풀어 보는 게 시험에 도움이 돼요."
    said="틀린 문제를 출력하게 하거나 아니면 무작위로 동형 문제 출력 가능하게 하는 게 더 나을 것 같은데?" />, 'm07'],
  [Math.max(13, VOICE.m08 + 1.4), <BeforeAfter no={6} title="기기에만 남던 기록 → 학급 데이터베이스(Supabase)" before="predb-mistakes.jpg" after="now-teacher.jpg"
    beforeNote="풀이 기록이 학생 기기(localStorage)에만 남음. 기기를 바꾸면 사라짐" afterNote="익명 학습 코드로 저장, 학생=자기 기록만 · 교사=담당 학급만(RLS)"
    why="수업에서 반 전체가 어디서 틀리는지 보고 싶었지만, 학생 이름 같은 개인정보는 저장하지 않기로 했어요."
    said="학생의 실명이나 개인정보 대신 익명 학습 코드를 사용해 줘 … 교사 권한은 서버에서 검증해 줘" />, 'm08'],
  [35, <Strengths />, null],
  [Math.max(10, VOICE.m10 + 1.4), <States />, 'm10'],
  [Math.max(12, VOICE.m11 + 1.4), <Rubric />, 'm11'],
  [Math.max(9, VOICE.m12 + 1.4), <Outro />, 'm12'],
];
export const MAKING_FRAMES = Math.round(scenes.reduce((s, [d]) => s + d, 0) * S);
export const MakingOf = () => {
  const f = useCurrentFrame();
  const vol = interpolate(f, [0, 30, MAKING_FRAMES - 60, MAKING_FRAMES], [0, .13, .13, 0], {extrapolateRight: 'clamp'});
  let t = 0;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Audio src={staticFile('music.mp3')} volume={vol} />
      {scenes.map(([d, el, v], i) => { const from = Math.round(t * S); t += d; return <Sequence key={i} from={from} durationInFrames={Math.round(t * S) - from}>{v && <Sequence from={12}><Audio src={staticFile(`voice/${v}.mp3`)} /></Sequence>}{el}</Sequence>; })}
    </AbsoluteFill>
  );
};
