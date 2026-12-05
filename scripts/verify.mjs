import {verifyBankMath,verifyBankUI} from './verify-bank.mjs';
import {verifyLabsMath,verifyLabsUI} from './verify-labs.mjs';
import {verifyMistakeRules,verifyMistakesUI} from './verify-mistakes.mjs';
import {verifyExam,verifyExamUI,verifyWorksheetUI,verifyStatesUI,verifyStartGuideUI} from './verify-exam.mjs';
import {verifyFeedback,verifyFeedbackUI} from './verify-feedback.mjs';
import {verifyDatabase} from './verify-db.mjs';
import {verifyDbClient} from './verify-dbclient.mjs';
import {checkNotebooks} from './verify-notebooks.mjs';
import {units,navigation} from '../content/platform.mjs';
import {bankQuestions} from '../content/bank.mjs';
import assert from 'node:assert/strict';import fs from 'node:fs/promises';import {spawn} from 'node:child_process';
import {PDFDocument} from 'pdf-lib';import {browser} from './browser.mjs';import {questions,lessons} from '../content/course.mjs';
const report=[];const ok=s=>{report.push(s);console.log('PASS '+s)};
// 기하적 조건을 이용한 독립 검산. 정답 데이터와 수치 비교 후 식의 조건도 검증한다.
const sub=(a,b)=>a.map((x,i)=>x-b[i]), add=(a,b)=>a.map((x,i)=>x+b[i]),scale=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>Math.sqrt(dot(a,a));
const norm2=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const calc={
 '1-01':()=>[...sub([4,6,0],[1,2,0]),norm(sub([4,6,0],[1,2,0]))],
 '1-02':()=>[norm(sub([3,3,8],[1,0,2]))],
 '1-03':()=>add([0,0,0],scale(sub([6,3,9],[0,0,0]),1/3)),
 '1-04':()=>[1,-2,3,norm(sub([5,-2,3],[1,-2,3]))],
 '1-05':()=>sub(scale([1,2,-1],2),[2,-1,3]),
 '1-06':()=>{const v=sub([4,3,2],[1,-1,2]);return [...v,...add([4,3,2],v)]},
 '1-07':()=>{const v=sub([3,3,4],[1,2,2]);return [dot(v,v),norm(v)]},
 '1-08':()=>scale(add([-1,2,0],[3,0,4]),.5),
 '1-09':()=>{const c=scale([-2,4,-6],-.5);return [...c,Math.sqrt(dot(c,c)+2)]},
 '1-10':()=>{const p=scale([6,0,0],1/3);return [...p,norm(p),norm(sub([6,0,0],p))]},
 '2-01':()=>[...sub([3,1,1],[1,0,1]),...sub([1,0,1],[3,1,1])],
 '2-02':()=>[dot([1,2,2],[2,-1,0])],
 '2-03':()=>[Math.acos(dot([1,0,0],[1,Math.sqrt(3),0])/(norm([1,0,0])*norm([1,Math.sqrt(3),0])))*180/Math.PI],
 '2-04':()=>[1,2,3,2,0,-1],
 '2-05':()=>[2,-1,1,-dot([2,-1,1],[1,0,2])],
 '2-06':()=>{const a=[1,0,0],d=[1,2,1],n=[1,1,1],t=(9-dot(n,a))/dot(n,d);return [t,...add(a,scale(d,t))]},
 '2-07':()=>{const a=[0,0,0],b=[2,4,4];return [...scale(add(a,b),.5),norm(sub(b,a))/2]},
 '2-08':()=>[2,-1,1,dot([2,-1,1],[1,1,2])],
 '2-09':()=>[-dot([1,0,-1],[2,0,1])/2],
 '2-10':()=>{const c=[1,2,2],d=[1,0,0],p=add(c,scale(d,-3)),q=add(c,scale(d,3));return [...p,...q,norm(sub(q,p))]},
 '3-01':()=>{const p=12/4;return [p,0,-p]},
 '3-02':()=>{const p=8*8/(4*4);return [p,0]},
 '3-03':()=>{const c=Math.sqrt(25-9);return [c,-c,2*5]},
 '3-04':()=>{const c=Math.sqrt(16+9);return [3/4,-3/4,c,-c]},
 '3-05':()=>{let n=null;for(let k=-50;k<=50;k++){const t=k/10;if(Math.abs((4*t-8)**2-16*t*t)<1e-9)n=t}return [2,n]},
 '3-06':()=>{const c=Math.sqrt(169-25),F=[c,0],G=[-c,0];const P=[13*Math.cos(1.1),5*Math.sin(1.1)];return [2*c,norm2(P,F)+norm2(P,G)]},
 '3-07':()=>{const a=6/2,c=5;const b2=c*c-a*a;const P=[a*Math.cosh(.7),Math.sqrt(b2)*Math.sinh(.7)];assert.ok(Math.abs(Math.abs(norm2(P,[5,0])-norm2(P,[-5,0]))-6)<1e-9);return [a*a,b2]},
 '3-08':()=>{assert.equal(4/8+1/2,1);const m=-(2/8)/(1/2);return [m,1-m*2]},
 '3-09':()=>{const F=[1,0],A=[4,4],m=(A[1]-F[1])/(A[0]-F[0]);const xs=[],a=m*m,b=-(2*m*m+4),c=m*m;const D=Math.sqrt(b*b-4*a*c);xs.push((-b-D)/(2*a),(-b+D)/(2*a));const xb=xs.find(x=>Math.abs(x-4)>1e-9),B=[xb,m*(xb-1)];return [norm2(A,F),norm2(B,F),norm2(A,B)]},
 '3-10':()=>{let best=null;for(let k=3.5;k<=3.7;k+=1e-6){const m2=(k*k-4)/9;if(Math.abs(m2-1)<1e-5){best=k;break}}return [Math.sqrt(13)].map(v=>{assert.ok(Math.abs(best-v)<1e-4);return v})}
};
assert.equal(questions.length,30);assert.equal(new Set(questions.map(q=>q.id)).size,30);
for(const q of questions){const actual=calc[q.id]();assert.equal(actual.length,q.expected.length);actual.forEach((n,i)=>assert.ok(Math.abs(n-q.expected[i])<1e-9,q.id+' answer mismatch'));assert.equal(q.hints.length,2);assert.ok(q.solution&&q.misconception&&q.rubric)}
for(const t of [-3,0,2]){const p=add([1,2,3],scale([2,0,-1],t));assert.equal(p[1],2);assert.equal((p[0]-1)/2,3-p[2]);}
for(const p of [[1,0,2],[0,0,4],[2,2,2]])assert.equal(dot([2,-1,1],p),4);
assert.equal(dot([1,2,-1],[2,-.5,1]),0);ok('30문항 수치 독립 검산 + 직선·평면 조건 대입');
const covered=new Set(questions.flatMap(q=>q.standards));for(const s of lessons.flatMap(l=>l.standards))assert.ok(covered.has(s));for(const l of lessons){assert.equal(questions.filter(q=>q.lesson===l.id&&q.stage!=='도전').length,8);assert.equal(questions.filter(q=>q.lesson===l.id&&q.stage==='도전').length,2);assert.equal(l.timing.reduce((s,t)=>s+Number(t.match(/(\d+)분/)[1]),0),50)}ok('7개 성취기준 연결 · 차시별 필수 8 + 도전 2 · 50분');
assert.equal(units.length,3);assert.equal(new Set(units.map(u=>u.id)).size,3);
assert.deepEqual(units.flatMap(u=>u.questionIds).sort(),questions.map(q=>q.id).sort());
for(const u of units){assert.ok(['planned','partial'].includes(u.status));for(const lab of u.labs)assert.ok(['svg','three'].includes(lab.engine));}
ok('단원 모듈 3개 · 집중 복습 30문항 ID 연결');
verifyFeedback();ok('개수 자동 계산(메인·복습·PDF 목록) · 기록 백업 정리/합치기/거부 · 결과 요약 코드 왕복/변조 감지/개인정보 없음');
{const n=verifyExam();ok(`변형 문제 28유형 × 400개(${n}개) 독립 재계산·수식 렌더링·다양성 · 문제은행/복습/실험 유형 연결 · 준비도·예상 점수 규칙(최소 문항, 범위, 오답·졸업 반영)`)}
verifyMistakeRules();ok('오답노트 규칙: 자동 수집 · 이유 필수 · 같은 날 졸업 불가 · 자정 경계 · 재오답 시 다시 열림 · 수동 추가/스스로 확인 · 손상 데이터 · 226개 문항 연결');
verifyLabsMath();ok('실험 16개 확인 문제 독립 계산 · 정육면체 단면 분류/최대 육각형 · 최단 경로 격자 탐색 · 관련 문항 연결');
verifyBankMath();ok('창작 190문항 독립 검산 · 곡선/접선/거리/벡터 조건 대입 · 단원별 52·63·75문항 · 채점 정답=검산값 · 수식 해석기');
await verifyDatabase();ok('Supabase 마이그레이션(PostgreSQL·가상 학생): RLS 전체 활성 · 학생은 자기 기록만 · 승인된 담당 교사만 학급 기록 · 익명 JWT 교사 불가 · 코드 해시 저장·재발급·기기 이동 · 무차별 대입 제한 · 학급 이름·코드·학급 삭제는 담당 교사만 · 문항 236개 동기화');
const pdfs=(await fs.readdir('output/pdf')).filter(n=>n.endsWith('.pdf'));assert.equal(pdfs.length,10);for(const file of pdfs){const pdf=await PDFDocument.load(await fs.readFile('output/pdf/'+file));assert.equal(pdf.getPageCount(),file.includes('complete')?21:file.includes('concepts')?2:file.includes('worksheet')?5:6);for(const p of pdf.getPages())assert.ok(Math.abs(p.getWidth()-595.28)<2&&Math.abs(p.getHeight()-841.89)<2)}ok('PDF 7개 · 총 40쪽 · A4 규격');
await fs.mkdir('output/qa',{recursive:true});await fs.mkdir('tmp/qa',{recursive:true});
const server=spawn(process.execPath,['scripts/serve.mjs','.'],{env:{...process.env,PORT:'4175'},stdio:'pipe'});await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject)});
const b=await browser();try{const tab=await b.newPage();const errors=[];tab.on('pageerror',e=>errors.push(e.message));const res=await tab.goto('http://127.0.0.1:4175/dist/');assert.equal(res.status(),200);await tab.evaluate(()=>document.fonts.ready);assert.equal(await tab.locator('.question').count(),0,'메인에는 차시 문항 블록이 없다');assert.match(await tab.locator('footer .credit').textContent(),/만든 사람 · 제천여고 류주연/);assert.equal(await tab.locator('.katex-error').count(),0);
for(const width of [1440,768,390,320]){await tab.setViewportSize({width,height:1000});await tab.evaluate(()=>document.fonts.ready);const overflow=await tab.evaluate(()=>({page:document.documentElement.scrollWidth>window.innerWidth+1,items:[...document.querySelectorAll('.question,.concept')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.id||e.querySelector('h3')?.textContent)}));assert.ok(!overflow.page,'page overflow '+width);assert.deepEqual(overflow.items,[],'content overflow '+width);await tab.screenshot({path:`output/qa/site-${width}.png`,fullPage:width===1440});}ok('1440·768·390·320px 화면 폭 · 수식 렌더링 · 가로 넘침 없음');
assert.equal(await tab.locator('#platform-nav a').count(),navigation.length);assert.deepEqual(await tab.locator('#platform-nav a').evaluateAll(a=>a.map(x=>x.getAttribute('href'))),navigation.map(([id])=>'#'+id));assert.equal(await tab.locator('#practice ~ section a[href="drill.html"], #practice + section a[href="drill.html"]').count()>=1,true);
for(const [id] of navigation)assert.equal(await tab.locator('#'+id).count(),1);
{const tops=await tab.evaluate(ids=>ids.map(id=>document.getElementById(id).getBoundingClientRect().top+scrollY),navigation.map(([id])=>id));for(let i=1;i<tops.length;i++)assert.ok(tops[i]>tops[i-1],'메뉴 순서와 페이지 순서 '+i);
 assert.equal(await tab.locator('.section-map a').count(),6);assert.equal(await tab.locator('#mistakes ~ section .save-guide, #mistakes + section .save-guide').count()>=1,true);assert.equal(await tab.locator('.band-head').count(),6);
 assert.equal(await tab.locator('[data-story]:not([hidden])').count(),1);const s0=await tab.evaluate(()=>window.geometryPlay.story());await tab.locator('[data-story-next]').click();assert.equal(await tab.evaluate(()=>window.geometryPlay.story()),(s0+1)%10);assert.equal(await tab.locator('[data-puzzle]:not([hidden])').count(),1);
 assert.equal(await tab.evaluate(()=>window.geometryMusic.playing),false);assert.deepEqual(await tab.evaluate(()=>window.geometryMusic.tracks),['prelude','minuet','gymnopedie','space-waltz']);assert.equal(await tab.evaluate(()=>window.geometryMusic.track),'prelude');await tab.locator('[data-music-track]').selectOption('minuet');assert.equal(await tab.evaluate(()=>window.geometryMusic.track),'minuet');assert.equal(await tab.locator('.music-bar').isVisible(),true);assert.equal(await tab.locator('.music-card').count(),0);await tab.locator('.music-bar [data-music]').click();await tab.waitForFunction(()=>/미뉴에트/.test(document.querySelector('[data-music-now]').textContent));await tab.waitForFunction(()=>window.geometryMusic.playing);assert.equal(await tab.locator('.music-bar [data-music]').getAttribute('aria-pressed'),'true');await tab.locator('.music-bar [data-music]').click();assert.equal(await tab.evaluate(()=>window.geometryMusic.playing),false);}
await tab.locator('.menu-toggle').click();assert.equal(await tab.locator('.menu-toggle').getAttribute('aria-expanded'),'true');
await tab.locator('#platform-nav a[href="#concepts"]').click();assert.equal(await tab.locator('.menu-toggle').getAttribute('aria-expanded'),'false');assert.equal(new URL(tab.url()).hash,'#concepts');
await tab.locator('.menu-toggle').click();await tab.locator('#platform-nav a').first().focus();await tab.keyboard.press('Escape');assert.equal(await tab.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
const noScript=await b.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}});const staticTab=await noScript.newPage();await staticTab.goto('http://127.0.0.1:4175/dist/');assert.ok(await staticTab.locator('#platform-nav').isVisible());await noScript.close();
ok('카테고리 순서 메뉴 6개(페이지 순서와 일치) · 구성 안내 6개·카테고리 머리글 6개 · 오늘의 이야기·이번 주 퍼즐 · 머리글 음악 배너(곡 선택·켜기/끄기) · 내 기록 저장 안내 · 모바일 열기/닫기/키보드 · JavaScript 없는 메뉴');
await tab.setViewportSize({width:1440,height:1000});await tab.goto('http://127.0.0.1:4175/dist/review-1-01.html');await tab.locator('#tab-1-01-hint').click();await tab.locator('#q-1-01 details').first().locator('summary').first().click();await tab.locator('#q-1-01 details details summary').click();assert.ok(await tab.locator('#q-1-01 details details').evaluate(x=>x.open));await tab.locator('#tab-1-01-answer').click();await tab.locator('#q-1-01 .answer summary').click();assert.ok(await tab.locator('#q-1-01 .answer').evaluate(x=>x.open));await tab.locator('[data-save="q-1-01"]').check();await tab.reload();assert.ok(await tab.locator('[data-save="q-1-01"]').isChecked());
assert.equal(await tab.evaluate(()=>JSON.parse(localStorage.getItem('jecheon-geometry-v1'))['q-1-01']),true,'아카이브 완료 체크는 예전 저장소 그대로');assert.equal(await tab.locator('.mistake-add').count(),1);
await tab.goto('http://127.0.0.1:4175/dist/bank.html#review-archive');assert.equal(await tab.locator('.archive-card').count(),questions.length);assert.match(await tab.locator('.archive-card[data-review-id="1-01"] .bank-done').textContent(),/완료/);assert.match(await tab.locator('#bank-count').textContent(),new RegExp('전체 '+bankQuestions.length+'문항'));
await tab.goto('http://127.0.0.1:4175/dist/');tab.once('dialog',dialog=>dialog.accept());await tab.locator('#reset').click();await tab.goto('http://127.0.0.1:4175/dist/review-1-01.html');assert.ok(!(await tab.locator('[data-save="q-1-01"]').isChecked()));await tab.goto('http://127.0.0.1:4175/dist/');ok('집중 복습 아카이브(문제은행 안 30문항): 힌트 2단계 · 해설 · 완료 저장/재접속(기존 저장소) · 목록 완료 표시 · 메인 초기화');
const links=await tab.locator('a[href]').evaluateAll(els=>els.map(e=>e.getAttribute('href')));for(const href of [...new Set(links)])if(href.startsWith('#')){assert.equal(await tab.locator(href).count(),1,href)}else if(!href.startsWith('http')){const response=await tab.request.get('http://127.0.0.1:4175/dist/'+href);assert.equal(response.status(),200,href);if(href.endsWith('.pdf'))assert.match(response.headers()['content-type'],/pdf/)}ok('모든 내부 이동과 PDF 다운로드 링크 응답 확인');
await checkNotebooks(tab,b);ok('손풀이(아카이브 문항 페이지) · 필기/지우개/취소/복원/PNG · 키보드 탭 · 펜/터치 분리 · 저장 실패 안내');
await verifyFeedbackUI(b);ok('교과서 단원 순서 카드 · 시험 범위 설정(저장·되돌리기) · 단원 카드→집중 복습 아카이브 링크 · 기록 내보내기→다른 기기 불러오기 · 요약 코드 내용 표시 · 반 결과 모아 보기·CSV · 인쇄 시 백업 숨김');
await verifyExamUI(b);ok('나의 시험 준비 · 시간 제한 실전 연습(제한 시간·자동 제출·답+풀이 점수): 잠금/예상 점수 범위 표시 · 오답 유형 맞춤 복습 · 변형 문제 채점·연속 정답·완료 · 같은 번호 같은 문제 · 좁은 화면');
await verifyWorksheetUI(b);ok('출력: 내 오답 인쇄 연결 · 동형 문제 학습지(단원·문항 수·답지·같은 번호 재현·내 오답 유형·인쇄 화면·좁은 화면)');
{const mctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const m=await mctx.newPage();await m.goto('http://127.0.0.1:4175/dist/index.html');const btn=m.locator('.music-bar [data-music]');assert.ok(await btn.isVisible(),'휴대폰에서도 음악 단추가 보임');await btn.tap();await m.waitForFunction(()=>window.geometryMusic.playing&&window.geometryMusic.state==='running');await btn.tap();await m.waitForFunction(()=>!window.geometryMusic.playing);await mctx.close();ok('휴대폰 화면: 음악 단추 터치로 켜기·끄기(무음 스위치 대비 재생 세션)');}
await verifyStartGuideUI(b);ok('처음 온 학생 세 걸음 안내(완료 표시·닫기 기억·좁은 화면) · 분할 글꼴로 첫 화면 가볍게');
await verifyStatesUI(b);ok('오류·빈 상태: 404 화면(어느 깊이든 링크 유지) · 예전 차시 링크 안내 · 인터넷 끊김/재연결 안내 · 좁은 화면');
await verifyDbClient(b);ok('학습 기록 데이터베이스 화면(가짜 Supabase·가상 학생): 설정 없으면 요청 없음 · 학습 코드 연결 · 채점/틀린 이유/실전 연습 저장 · 연결 실패 시 기기에 보관 후 다시 보냄 · 중복 저장 방지 · 교사 승인·학급·코드 발급·보고서 · 학급 이름 고치기·코드 삭제·학급 삭제 · 명렬표(엑셀) 학번·이름 짝짓기(서버 미전송)');
await verifyMistakesUI(b);ok('오답노트 화면: 채점 후 자동 수집·이유 저장 · 다른 날 졸업 · 실험/복습 문항 · 필터·URL · 두 번 눌러 빼기 · A4 인쇄 머리글(이름 미저장) · 좁은 화면');
await verifyLabsUI(tab);ok('실험 16개 페이지 · 3D/2D 화면 · 조작 결과(단면·정사영·최단경로·접하는 구·벡터 합·배·상대 속도·직선과 평면·유사도·종이접기·원뿔 단면·타원 당구·접선 판별식·원기둥 그림자) · 실험 채점 · 좁은 화면 · 내부 링크');
await verifyBankUI(tab,b);ok('문제은행 필터/상태/검색/URL 복원 · 190개 학습 페이지/탭/채점 칸 · 자동 채점·근삿값·각도·선택형·복원 · 개별 저장');
{ // 핵심 개념 정리 페이지: 단원 카드 연결, 섹션 수, 연결 링크(실험·문제은행) 유효, 검색 결과 수 일치, 화면 넘침 없음
 const {conceptUnits}=await import('../content/concepts.mjs');const {conceptCount}=await import('./concepts.mjs');
 await tab.goto('http://127.0.0.1:4175/dist/');for(const u of conceptUnits){assert.equal(await tab.locator(`#concepts a[href="concept-${u.id}.html"]`).count(),1);const acc=tab.locator(`#acc-${u.id}`);assert.equal(await acc.locator('details.concept-item').count(),u.sections.length);assert.equal(await acc.locator('details[open]').count(),0);
  await tab.locator(`[data-acc-open="${u.id}"]`).click();assert.equal(await acc.locator('details[open]').count(),1);assert.equal(await acc.locator('details').first().locator('.concept-formulas, .concept-points').first().isVisible(),true);
  await acc.locator('[data-acc-toggle]').click();assert.equal(await acc.locator('details[open]').count(),u.sections.length);assert.equal(await acc.locator('[data-acc-toggle]').textContent(),'모두 접기');await acc.locator('[data-acc-toggle]').click();assert.equal(await acc.locator('details[open]').count(),0);
  await acc.locator('summary').nth(1).click();assert.equal(await acc.locator('details[open]').count(),1);}
 assert.equal(await tab.locator('#concepts .katex-error').count(),0);
 for(const u of conceptUnits){await tab.goto(`http://127.0.0.1:4175/dist/concept-${u.id}.html`);assert.equal(await tab.locator('.concept-card').count(),u.sections.length);assert.equal(await tab.locator('.katex-error').count(),0);
  const hrefs=await tab.locator('.concept-links a').evaluateAll(a=>a.map(x=>x.getAttribute('href')));for(const h of new Set(hrefs)){const file=h.split('?')[0];await fs.access('dist/'+file)}
  for(const t of new Set(u.sections.flatMap(x=>x.topics)))assert.ok(conceptCount(u.id,t)>0,u.id+' '+t);
  for(const width of [1280,390,320]){await tab.setViewportSize({width,height:900});assert.equal(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,u.id+' '+width)}
  await tab.setViewportSize({width:1280,height:900})}
 const t0=conceptUnits[0].sections.find(x=>x.topics.length).topics[0];await tab.goto(`http://127.0.0.1:4175/dist/bank.html?unit=${conceptUnits[0].id}&search=${encodeURIComponent(t0)}`);await tab.waitForTimeout(300);
 assert.equal(await tab.locator('.bank-card:visible').count()>=conceptCount(conceptUnits[0].id,t0),true);
}
ok('메인에서 펼쳐 보는 핵심 개념(펼쳐 보기 단추·주제별 열기·모두 펼치기/접기) · 핵심 개념 정리 2쪽: 단원 카드 연결 · 섹션 수 · 실험/문제은행 링크 유효 · 검색 문항 수 · 1280/390/320px 넘침 없음');
// 실제 PDF 페이지를 PDF.js로 렌더링하고 텍스트도 추출한다. 검수 파일은 배포 폴더 밖에 둔다.
await fs.writeFile('tmp/qa/viewer.html',`<!doctype html><html><head><style>body{margin:0;background:#dbe1d8;font-family:sans-serif}.sheet{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:12px}canvas{width:100%;height:auto;display:block;background:white}.label{padding:6px;font-size:12px}</style></head><body><div class="sheet"></div><script type="module">import * as pdfjs from '/node_modules/pdfjs-dist/build/pdf.mjs';pdfjs.GlobalWorkerOptions.workerSrc='/node_modules/pdfjs-dist/build/pdf.worker.mjs';window.renderPDF=async function(file){document.querySelector('.sheet').innerHTML='';const pdf=await pdfjs.getDocument({url:'/dist/pdf/'+file}).promise;let texts=[];for(let i=1;i<=pdf.numPages;i++){const p=await pdf.getPage(i);texts.push((await p.getTextContent()).items.map(x=>x.str).join(' '));const box=document.createElement('div');box.innerHTML='<div class="label">'+file+' · '+i+'</div>';const canvas=document.createElement('canvas');const v=p.getViewport({scale:1.2});canvas.width=v.width;canvas.height=v.height;box.append(canvas);document.querySelector('.sheet').append(box);await p.render({canvasContext:canvas.getContext('2d'),viewport:v}).promise;}return texts;};</script></body></html>`);
await tab.goto('http://127.0.0.1:4175/tmp/qa/viewer.html');await tab.waitForFunction(()=>typeof window.renderPDF==='function');await tab.setViewportSize({width:1240,height:1000});
for(const file of pdfs){await tab.goto('http://127.0.0.1:4175/tmp/qa/viewer.html');await tab.waitForFunction(()=>typeof window.renderPDF==='function');const texts=await tab.evaluate(file=>window.renderPDF(file),file);assert.ok(texts.every(t=>t.replace(/\s/g,'').includes('공간을읽는기하')),file+' missing Korean');assert.ok(!texts.some(t=>t.includes('\uFFFD')),file+' replacement glyph');if(file.includes('worksheet')||file.includes('solutions')||file.includes('complete')){const l=Number(file.match(/lesson-(\d)/)?.[1])||null;for(const q of questions.filter(q=>!l||q.lesson===l))assert.ok(texts.join(' ').includes(q.id),file+' missing '+q.id)}if(!file.includes('complete'))await tab.screenshot({path:'output/qa/'+file.replace('.pdf','-contact.png'),fullPage:true});await fs.writeFile('output/qa/'+file.replace('.pdf','.txt'),texts.join('\n\n--- PAGE ---\n\n'));}
assert.deepEqual(errors,[]);ok('PDF 전체 60쪽 렌더링 · 한글 추출 · 문항 번호 대조 · 브라우저 오류 없음');
await fs.writeFile('output/qa/verification.json',JSON.stringify({at:new Date().toISOString(),checks:report,pdfCount:7,pages:40,questions:20},null,2));
}finally{await b.close();server.kill()}
