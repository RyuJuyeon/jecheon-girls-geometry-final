import fs from 'node:fs/promises';
import {head} from './render.mjs';
import {platformHeader} from './platform.mjs';
const header=()=>platformHeader().replace(/href="#([^"]+)"/g,(_,id)=>`href="${id==='bank'?'bank.html':id==='mistakes'?'mistakes.html':'index.html#'+id}"`);
// 교사용 학습 기록 데이터베이스 화면(Supabase). 설정이 없으면 안내만 보여 준다.
export async function buildTeacherDB(){
 await fs.writeFile('dist/teacher-db.html',head('학습 기록 데이터베이스 | 공간을 읽는 기하 2.0','<link rel="stylesheet" href="platform.css"><link rel="stylesheet" href="bank.css"><link rel="stylesheet" href="exam.css">')
 +`<body><a class="skip" href="#main">본문으로 건너뛰기</a>${header()}<main id="main" class="section-wrap tdb-page"><p class="eyebrow">FOR TEACHERS · DATABASE</p><h1>학습 기록 데이터베이스</h1><p class="lead">학생이 학습 코드로 연결하면 채점 기록이 Supabase 데이터베이스에 저장돼요. 승인된 교사는 담당 학급의 기록만 볼 수 있어요. 학생 이름은 저장하지 않고 표시 번호(S01, S02…)로만 보여요.</p>
<h2 class="sr-only">학급 관리</h2><section id="tdb-app" aria-live="polite"><noscript><p>이 화면은 JavaScript가 필요합니다.</p></noscript></section>
<p class="notice">권한은 데이터베이스가 직접 확인해요(Row Level Security). 교사 승인은 관리자가 Supabase에서 해요. 데이터베이스가 연결되지 않아도 <a href="class-summary.html">반 결과 모아 보기</a>(요약 코드)는 그대로 쓸 수 있어요.</p></main>
<footer><b>공간을 읽는 기하 2.0</b><span>창작 학습 자료 · 학생 개인정보 수집 없음</span><span class="credit">만든 사람 · 제천여고 류주연</span><a href="index.html">메인으로</a></footer>
<script src="supabase-config.js"></script><script src="roster.js" defer></script><script src="teacher-db.js" defer></script></body></html>`);
}
