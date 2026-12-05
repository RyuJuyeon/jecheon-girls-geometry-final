import {examScope,examSubunits,examUnitOrder,normalizeScope,subunitOf} from '../content/exam.mjs';
import {buildBank,reviewHref} from './bank.mjs';
import {buildLabs} from './labs.mjs';
import {buildMistakes} from './mistakes.mjs';
import {buildDrill} from './drill.mjs';
import {buildWorksheet} from './worksheet.mjs';
import {buildNotFound} from './notfound.mjs';
import {buildTimed} from './timed.mjs';
import {buildTeacherDB} from './teacherdb.mjs';
import {buildClassSummary} from './classsum.mjs';
import {buildConcepts} from './concepts.mjs';
import {counts,downloadList,lessonCounts} from '../content/counts.mjs';
import {bankQuestions} from '../content/bank.mjs';
import {labs} from '../content/labs.mjs';
import {units,summaryFormUrl} from '../content/platform.mjs';
import {question} from './question.mjs';
import {platformHeader,platformHero,bandHead,conceptsSection,labsSection,practiceSection,mistakesSection,playSection,teacherEntry} from './platform.mjs';
import fs from 'node:fs/promises';
import {lessons,questions,checks} from '../content/course.mjs';
import {head,rich,esc} from './render.mjs';
await fs.mkdir('dist/assets/katex',{recursive:true});
await fs.cp('node_modules/katex/dist','dist/assets/katex',{recursive:true});
await fs.mkdir('dist/assets/files',{recursive:true});
const font=await fs.readFile('node_modules/@fontsource/noto-sans-kr/400.css','utf8');
await fs.writeFile('dist/assets/font.css',font);
for(const name of new Set([...font.matchAll(/files\/([^)]*)\)/g)].map(x=>x[1]))) await fs.copyFile('node_modules/@fontsource/noto-sans-kr/files/'+name,'dist/assets/files/'+name);
await fs.copyFile('node_modules/@fontsource/noto-sans-kr/LICENSE','dist/assets/FONT-LICENSE.txt');
await fs.copyFile('node_modules/katex/LICENSE','dist/assets/katex/LICENSE');
await fs.cp('public','dist',{recursive:true});
// Supabase 연동(선택): 환경 변수 SUPABASE_URL·SUPABASE_PUBLISHABLE_KEY(공개용 sb_publishable_ 키, 예전 anon 키도 가능) 또는 git에 올리지 않는
// content/supabase.local.json이 있을 때만 켠다. service_role 키는 절대 쓰지 않는다(아래에서 막는다).
{let cfg={url:process.env.SUPABASE_URL||'',anonKey:process.env.SUPABASE_PUBLISHABLE_KEY||process.env.SUPABASE_ANON_KEY||''};
 if(!cfg.url){try{cfg={...cfg,...JSON.parse(await fs.readFile('content/supabase.local.json','utf8'))}}catch(e){if(e.code!=='ENOENT')throw e}}
 const role=(()=>{try{return JSON.parse(Buffer.from(String(cfg.anonKey).split('.')[1]||'','base64url').toString()).role}catch{return ''}})();
 if(role==='service_role'||/^sb_secret_/.test(cfg.anonKey))throw new Error('service_role/secret 키는 사이트에 넣을 수 없습니다. anon(publishable) 키를 쓰세요.');
 if(cfg.url&&!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(cfg.url))console.warn('SUPABASE_URL 형식을 확인하세요:',cfg.url);
 await fs.writeFile('dist/supabase-config.js',`// 자동 생성. 공개용 anon 키만 담는다(Row Level Security로 보호됨).\nwindow.GEOMETRY_DB_CONFIG=${JSON.stringify({url:cfg.url.replace(/\/$/,''),anonKey:cfg.anonKey})};\n`);
 await fs.mkdir('dist/vendor',{recursive:true});await fs.copyFile('node_modules/@supabase/supabase-js/dist/umd/supabase.js','dist/vendor/supabase.js');await fs.copyFile('node_modules/@supabase/supabase-js/LICENSE','dist/vendor/SUPABASE-LICENSE.txt');
 console.log(cfg.url?'Supabase 연동: 켜짐':'Supabase 연동: 꺼짐(설정 없음)');}
const standards=JSON.parse(await fs.readFile('content/standards.json','utf8'));
const diagram=`<svg viewBox="0 0 560 420" role="img" aria-label="좌표공간의 구와 이동벡터를 표현한 그림"><defs><pattern id="grid" width="35" height="35" patternUnits="userSpaceOnUse"><path d="M35 0H0V35" fill="none" stroke="#ffffff" stroke-opacity=".08"/></pattern><radialGradient id="sphere"><stop stop-color="#87cbb7" stop-opacity=".32"/><stop offset="1" stop-color="#87cbb7" stop-opacity=".04"/></radialGradient><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="#f2cf92"/></marker></defs><rect width="560" height="420" fill="url(#grid)"/><g fill="none" stroke="#b2d1c9" stroke-width="1.3"><path d="M95 320L480 320M170 380L390 125M270 370V40"/><circle cx="292" cy="210" r="122" fill="url(#sphere)"/><ellipse cx="292" cy="210" rx="122" ry="36"/><ellipse cx="292" cy="210" rx="47" ry="122"/><path d="M202 293L378 128" stroke="#f2cf92" stroke-width="3" marker-end="url(#arrow)"/><path d="M292 210L380 210L380 130" stroke-dasharray="5 6" opacity=".7"/></g><g fill="#f8ecd8" font-family="sans-serif" font-size="18"><text x="482" y="343">x</text><text x="418" y="107">y</text><text x="280" y="46">z</text><text x="302" y="235">C</text><text x="390" y="128">B</text><text x="176" y="310">A</text></g><g fill="#f2cf92"><circle cx="292" cy="210" r="5"/><circle cx="202" cy="293" r="5"/><circle cx="380" cy="130" r="5"/></g><text x="34" y="50" fill="#b2d1c9" font-size="12" letter-spacing="3">POINT → VECTOR → SPACE</text></svg>`;
const examItems=[...bankQuestions.map(q=>({id:q.id,unit:q.unit,stage:q.stage,topic:q.topic,sub:subunitOf(q),title:q.title,href:`practice-${q.id}.html`})),...labs.map(l=>({id:'lab-'+l.id,unit:l.unit,stage:'실험',subs:[...new Set(l.related.map(id=>bankQuestions.find(b=>b.id===id)).filter(b=>b&&b.unit===l.unit).map(subunitOf).filter(Boolean))],title:l.title+' (실험)',href:`lab-${l.id}.html`}))];
const examData=JSON.stringify({items:examItems,scope:normalizeScope(examScope),subunits:Object.fromEntries(examUnitOrder.map(u=>[u,examSubunits[u].map(x=>({id:x.id,title:x.title,n:examItems.filter(i=>i.sub===x.id||i.subs?.includes(x.id)).length}))])),unitOrder:examUnitOrder,review:questions.map(q=>({id:q.id,unit:units.find(u=>u.questionIds.includes(q.id))?.id||'space',title:q.title,href:reviewHref(q.id)})),formUrl:/^https:\/\/(docs\.google\.com\/forms|forms\.gle)\//.test(summaryFormUrl)?summaryFormUrl:''}).replace(/</g,'\\u003c');
const html=head('공간을 읽는 기하 2.0 | 기하 학습 플랫폼', '<link rel="stylesheet" href="platform.css"><link rel="stylesheet" href="notebook.css"><link rel="stylesheet" href="mistakes.css"><link rel="stylesheet" href="exam.css">')+`<body><a class="skip" href="#main">본문으로 건너뛰기</a>${platformHeader()}<main id="main">${platformHero(diagram)}${bandHead('explore')}${conceptsSection()}${labsSection()}${bandHead('play')}${playSection()}${bandHead('practice')}${practiceSection()}${bandHead('mistakes')}${mistakesSection()}${bandHead('exam')}<section id="review" class="section-wrap exam-ready" aria-labelledby="exam-ready-title"><p class="eyebrow">시험 대비 · 범위를 정해 준비하기</p><h2 id="exam-ready-title">나의 시험 준비</h2><p class="lead">이번 시험 범위를 정하고, 그 범위의 문제를 풀고 채점할수록 단원별 준비도가 차오르고 나의 준비 단계가 보여요. 틀린 유형은 변형 문제로 다시 연습해요.</p><div class="db-link" data-db-link></div><div id="exam-ready-app"><noscript><p>나의 시험 준비는 JavaScript가 필요합니다. 문제은행의 집중 복습 아카이브 ${counts.review}문항은 그대로 이용할 수 있습니다.</p></noscript></div><p class="notice">준비도와 준비 단계는 이 브라우저에 저장된 문제은행·실험 채점 기록으로 계산한 <b>참고용</b>이며 시험 점수가 아닙니다. 범위에 넣은 단원을 같은 비중으로 반영하고, 난이도가 높을수록 비중을 크게 둡니다. 기록은 서버로 보내지 않으니 기기를 바꿀 때는 기록을 내보내 두세요.</p><script type="application/json" id="exam-ready-data">${examData}</script></section><section id="check" class="section-wrap check-section"><p class="eyebrow">BEFORE THE EXAM</p><h2>시험 전, 나에게 묻는 ${checks.length}가지.</h2><p>설명할 수 있는 항목을 체크하세요. 빈 항목이 다음 복습의 출발점입니다.</p><div class="checks">${checks.map((c,i)=>`<label><input type="checkbox" data-save="check-${i}"><span>${String(i+1).padStart(2,'0')} &nbsp; ${c}</span></label>`).join('')}</div><p id="check-progress" role="status"></p><button class="small-button" id="reset" type="button">이 기기의 학습 기록 초기화</button><p id="storage-note" class="meta">체크 기록은 이 브라우저에만 저장됩니다. 이름이나 풀이를 서버로 전송하지 않습니다.</p></section>${bandHead('teachers')}${teacherEntry()}<section id="downloads" class="section-wrap print-section"><div class="section-heading"><div><p class="eyebrow">PRINT</p><h2>손으로 풀고, 오래 기억하기.</h2><p>틀린 문제를 모아 인쇄하거나, 같은 유형을 숫자만 바꾼 학습지를 만들어 종이에 풀어 보세요.</p></div></div><div class="feature-grid"><article class="feature-card"><span class="status">A4 인쇄</span><h3>내 오답 출력</h3><p>오답노트에 모인 문제를 단원·상태별로 골라 A4로 인쇄해요. 정답과 해설을 함께 넣을지도 고를 수 있어요.</p><a class="small-button" href="mistakes.html#m-print">오답노트에서 인쇄하기</a></article><article class="feature-card"><span class="status">만들 때마다 새 숫자</span><h3>동형 문제 학습지</h3><p>단원이나 내 오답 유형을 고르면 숫자만 바꾼 같은 유형 문제로 학습지를 만들어요. 답지는 마지막 쪽에 따로 나와요.</p><a class="small-button" href="worksheet.html">학습지 만들기</a></article></div></section><section class="section-wrap sources"><details><summary>성취기준 · 자료 출처 · 이용 안내</summary><p>교육부 고시 제2022-33호 [별책 8] 수학과 교육과정. MCP curriculum-kr-secondary에서 조회한 기하 성취기준(원문 자료 PDF 165~166쪽)을 기준으로 제작했습니다. 이차곡선 성취기준 4개는 교육과정 MCP 자료에 없어 공개 교육과정 안내 자료와 문장을 대조해 넣었습니다.</p><ul>${standards.map(s=>`<li><b>${s.code}</b> ${esc(s.officialText)}</li>`).join('')}</ul><p>단계형 문제·발문·지도안은 자체 제작 자료입니다. MCP의 일반적인 관찰·평가 관점을 참고했으며 공식 지도서나 실제 학교 기출을 재현한 자료가 아닙니다. 정사영은 도입 복습에만 사용합니다.</p><p><a href="https://github.com/raphysicst-create/korean-secondary-learning-map-mcp" target="_blank" rel="noopener">교육과정 MCP 출처 ↗</a> · 글꼴 Noto Sans KR (OFL), 수식 KaTeX (MIT). 학습자료는 출처를 표시하여 수업에 활용할 수 있습니다. 학교 로고·실제 시설도·학생 개인정보는 사용하지 않았습니다.</p></details></section></main><footer><b>공간을 읽는 기하</b><span>제천여자고등학교 학생을 위한 수업 자료 · 2022 개정</span><span class="credit">만든 사람 · 제천여고 류주연</span><a href="#home">처음으로 ↑</a></footer><script src="app.js" defer></script><script src="supabase-config.js"></script><script src="db.js" defer></script><script src="mistakes.js" defer></script><script src="backup.js" defer></script><script type="module" src="exam-ready.js"></script><script src="notebook.js" defer></script><script src="play.js" defer></script></body></html>`;
await fs.writeFile('dist/index.html',html);
await fs.mkdir('dist/pdf',{recursive:true});
try{await fs.cp('output/pdf','dist/pdf',{recursive:true});}catch(e){if(e.code!=='ENOENT')throw e;}
await fs.writeFile('dist/.nojekyll','');
console.log('정적 사이트 생성 완료 / 문항 '+questions.length+'개');

await buildBank();
await buildLabs();
await buildMistakes();
await buildDrill();await buildWorksheet();await buildNotFound();
await buildTimed();
await buildTeacherDB();
await buildClassSummary();
await buildConcepts();

await (await import('./reading.mjs')).buildReading();
