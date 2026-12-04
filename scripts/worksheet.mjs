// 동형 문제 학습지: 변형 문제 생성기로 단원·유형을 골라 인쇄용 학습지를 만든다(2026-12-05 사용자 요청).
// 만들 때마다 숫자가 바뀌고, 학습지 번호(seed)로 같은 학습지를 다시 만들 수 있다. 답지는 마지막 쪽에 따로 나온다.
import fs from 'node:fs/promises';
import {bankQuestions} from '../content/bank.mjs';
import {head} from './render.mjs';
import {platformHeader} from './platform.mjs';
const header=()=>platformHeader().replace(/href="#([^"]+)"/g,(_,id)=>`href="${id==='bank'?'bank.html':id==='mistakes'?'mistakes.html':'index.html#'+id}"`);
export async function buildWorksheet(){
 const bank=bankQuestions.map(q=>({id:q.id,unit:q.unit,topic:q.topic}));
 await fs.writeFile('dist/worksheet.html',head('동형 문제 학습지 | 공간을 읽는 기하 2.0','<link rel="stylesheet" href="platform.css"><link rel="stylesheet" href="bank.css"><link rel="stylesheet" href="exam.css">')
 +`<body><a class="skip" href="#main">본문으로 건너뛰기</a>${header()}<main id="main" class="section-wrap ws-page"><div class="ws-setup"><p class="eyebrow">PRINT · 동형 문제 학습지</p><h1>숫자를 바꾼 같은 유형,<br>종이에 풀어 보기.</h1><p class="lead">단원과 문항 수를 고르면 같은 유형을 숫자만 바꾼 문제로 학습지를 만들어요. 만들 때마다 새 숫자가 나오고, 답지는 마지막 쪽에 따로 인쇄돼요.</p>
<form id="ws-form" class="ws-form"><fieldset><legend>범위</legend><label><input type="radio" name="from" value="units" checked> 단원 고르기</label><label><input type="radio" name="from" value="mistakes"> 내 오답노트 유형으로</label><div class="ws-units">${[['conics','이차곡선'],['space','공간도형과 공간좌표'],['vectors','벡터']].map(([u,t])=>`<label><input type="checkbox" name="unit" value="${u}" checked> ${t}</label>`).join('')}</div><p class="work-help" id="ws-mistake-note"></p></fieldset>
<label>문항 수<select name="n">${[4,6,8,12].map(n=>`<option${n===8?' selected':''}>${n}</option>`).join('')}</select></label>
<label class="lab-toggle"><input type="checkbox" name="answers" checked> 마지막 쪽에 답지 넣기</label>
<div class="db-actions"><button type="submit" class="small-button er-primary">학습지 만들기</button><button type="button" class="small-button" id="ws-print" disabled>인쇄하기</button></div><p class="work-help" id="ws-status" role="status"></p></form>
<noscript><p>학습지 만들기는 JavaScript가 필요합니다.</p></noscript></div>
<section id="ws-sheet" class="ws-sheet" aria-live="polite"></section>
<p class="notice ws-setup">변형 문제는 유형별 규칙에 따라 숫자를 바꿔 만든 창작 문제입니다. 학습지에 적는 이름은 종이에만 남고 사이트에 저장되지 않습니다.</p></main>
<footer class="ws-setup"><b>공간을 읽는 기하 2.0</b><span>창작 학습 자료 · 개인정보 수집 없음</span><span class="credit">만든 사람 · 제천여고 류주연</span><a href="index.html">메인으로</a></footer>
<script type="application/json" id="ws-bank">${JSON.stringify(bank).replace(/</g,'\\u003c')}</script><script src="assets/katex/katex.min.js" defer></script><script src="bank.js" defer></script><script type="module" src="worksheet.js"></script></body></html>`);
}
