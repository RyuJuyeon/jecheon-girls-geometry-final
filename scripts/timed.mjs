import fs from 'node:fs/promises';
import {bankQuestions} from '../content/bank.mjs';
import {examScope,examSubunits,examUnitOrder,normalizeScope,subunitOf} from '../content/exam.mjs';
import {head,rich} from './render.mjs';
import {platformHeader} from './platform.mjs';
const header=()=>platformHeader().replace(/href="#([^"]+)"/g,(_,id)=>`href="${id==='bank'?'bank.html':id==='mistakes'?'mistakes.html':'index.html#'+id}"`);
// 시간 제한 실전 연습: 문제마다 난이도에 맞는 제한 시간, 답과 풀이 서술을 함께 채점해 이번 연습의 예상 점수를 낸다.
export async function buildTimed(){
 const qs=bankQuestions.filter(q=>q.checks.length).map(q=>({id:q.id,unit:q.unit,stage:q.stage,sub:subunitOf(q),title:q.title,minutes:q.minutes,prompt:rich(q.prompt),solution:rich(q.solution),answer:rich(q.answer),mis:q.misconception,checks:q.checks.map(c=>({type:c.type,label:rich(c.label),answer:c.answer,options:c.options}))}));
 const data={questions:qs,scope:normalizeScope(examScope),subunits:Object.fromEntries(examUnitOrder.map(u=>[u,examSubunits[u].map(x=>({id:x.id,title:x.title}))])),unitOrder:examUnitOrder};
 await fs.writeFile('dist/timed.html',head('시간 제한 실전 연습 | 공간을 읽는 기하 2.0','<link rel="stylesheet" href="platform.css"><link rel="stylesheet" href="bank.css"><link rel="stylesheet" href="exam.css">')
 +`<body><a class="skip" href="#main">본문으로 건너뛰기</a>${header()}<main id="main" class="section-wrap timed-page"><p class="eyebrow">TIMED PRACTICE</p><h1>시간 안에 풀고,<br>풀이까지 써 보기.</h1><p class="lead">문제마다 난이도에 맞는 제한 시간이 있어요. 답만 맞히는 것이 아니라 풀이 과정도 서술하고, 끝나면 답과 풀이를 함께 채점해 이번 연습의 예상 점수를 보여 줘요.</p>
<section id="timed-app" aria-live="polite"><noscript><p>시간 제한 연습은 JavaScript가 필요합니다.</p></noscript></section>
<p class="notice">예상 점수는 이번 연습만의 참고용 점수예요. 답은 자동으로 채점하고, 풀이 서술은 모범 풀이와 채점 기준을 보며 스스로 채점해요. 기록은 이 브라우저에만 저장되고, 틀린 문제는 오답노트에 모여요.</p></main>
<footer><b>공간을 읽는 기하 2.0</b><span>창작 학습 자료 · 개인정보 수집 없음</span><span class="credit">만든 사람 · 제천여고 류주연</span><a href="index.html">메인으로</a></footer>
<script type="application/json" id="timed-data">${JSON.stringify(data).replace(/</g,'\\u003c')}</script><script src="answer.js" defer></script><script src="supabase-config.js"></script><script src="db.js" defer></script><script src="mistakes.js" defer></script><script src="backup.js" defer></script><script src="timed.js" defer></script></body></html>`);
}
