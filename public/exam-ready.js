import {compute,MIN_PER_UNIT,STAGES} from './readiness.js';
import {byId,TOPIC_TYPES,ITEM_TYPES} from './drill/generators.js';
import {encode,isoWeek,REASON_KEYS} from './summary.js';
const app=document.querySelector('#exam-ready-app');
const data=JSON.parse(document.querySelector('#exam-ready-data').textContent);
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const load=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'{}');if(v&&typeof v==='object'&&!Array.isArray(v))return v}catch{}return {}};
const UNIT={conics:'이차곡선',space:'공간도형과 공간좌표',vectors:'벡터'};
// 시험 범위: 선생님이 정한 기본값(data.scope) 또는 이 기기에서 고른 범위(localStorage). units: {단원: null(전체) | [소단원 id]}
const SCOPE_KEY='geometry-exam-scope-v2';
function cleanScope(s){if(!s||typeof s!=='object'||!s.units||typeof s.units!=='object')return null;const units={};for(const u of data.unitOrder){if(!(u in s.units))continue;const v=s.units[u];if(v===null)units[u]=null;else if(Array.isArray(v)){const t=data.subunits[u].map(x=>x.id).filter(x=>v.includes(x));if(t.length)units[u]=t.length===data.subunits[u].length?null:t}}return {name:String(s.name||'').trim().slice(0,30)||data.scope.name,units}}
function loadScope(){try{const v=cleanScope(JSON.parse(localStorage.getItem(SCOPE_KEY)||'null'));if(v)return {...v,custom:true}}catch{}return {...data.scope,custom:false}}
let scope=loadScope(),scopeOpen=false;
const scopeUnits=()=>data.unitOrder.filter(u=>u in scope.units);
const inScope=i=>{if(!(i.unit in scope.units))return false;const t=scope.units[i.unit];if(!t)return true;if(i.sub)return t.includes(i.sub);if(i.subs)return i.subs.some(x=>t.includes(x));return true};
const subTitle=(u,id)=>data.subunits[u].find(x=>x.id===id)?.title||id;
const scopeText=()=>{const U=scopeUnits();return U.length?U.map(u=>scope.units[u]?`${UNIT[u]}(${scope.units[u].map(id=>subTitle(u,id)).join(', ')})`:`${UNIT[u]} 전체`).join(' · '):'아직 고른 단원이 없어요'};
function scopePanel(){
 return `<section class="er-scope" aria-labelledby="er-scope-title"><div class="er-scope-head"><div><p class="er-label">시험 범위${scope.custom?' · 내가 고른 범위':' · 선생님이 정한 범위'}</p><h3 id="er-scope-title">${esc(scope.name)}</h3><p class="er-scope-text">${esc(scopeText())}</p></div><button type="button" class="small-button" id="er-scope-toggle" aria-expanded="${scopeOpen}" aria-controls="er-scope-form">${scopeOpen?'설정 닫기':'시험 범위 설정'}</button></div>
<form id="er-scope-form" class="er-scope-form"${scopeOpen?'':' hidden'}><label class="er-scope-name">시험 이름 <input name="name" maxlength="30" value="${esc(scope.name)}" placeholder="예: 1학기 중간고사"></label>
<div class="er-scope-units">${data.unitOrder.map(u=>{const on=u in scope.units,t=scope.units[u];return `<fieldset class="er-scope-unit" data-unit="${u}"><legend><label><input type="checkbox" name="unit" value="${u}"${on?' checked':''}> <b>${UNIT[u]}</b></label></legend><ol class="er-scope-subs">${data.subunits[u].map((x,k)=>`<li><label><input type="checkbox" name="sub-${u}" value="${x.id}"${on&&(!t||t.includes(x.id))?' checked':''}${on?'':' disabled'}><span class="er-sub-num">${k+1}</span><span class="er-sub-title">${esc(x.title)}</span><span class="er-sub-n">${x.n}문항</span></label></li>`).join('')}</ol></fieldset>`}).join('')}</div>
<p class="work-help">단원을 체크한 뒤 시험에 나오는 소단원만 남기세요. 소단원 이름은 교과서 차례를 따랐어요. 고른 범위는 이 기기에만 저장돼요.</p><div class="er-scope-actions"><button type="submit" class="small-button er-primary">이 범위로 저장</button><button type="button" class="small-button" id="er-scope-reset"${scope.custom?'':' disabled'}>선생님이 정한 범위로 되돌리기</button></div><p class="er-scope-status" role="status"></p></form></section>`}
function bindScope(){
 const form=app.querySelector('#er-scope-form');
 app.querySelector('#er-scope-toggle').addEventListener('click',()=>{scopeOpen=!scopeOpen;render();app.querySelector(scopeOpen?'#er-scope-form input[name=name]':'#er-scope-toggle')?.focus()});
 form.addEventListener('change',e=>{if(e.target.name?.startsWith('sub-')){const fs=e.target.closest('fieldset'),any=[...fs.querySelectorAll('.er-scope-subs input')].some(x=>x.checked);if(!any){fs.querySelector('input[name=unit]').checked=false;fs.querySelectorAll('.er-scope-subs input').forEach(x=>x.disabled=true)}}if(e.target.name==='unit'){const fs=e.target.closest('fieldset');fs.querySelectorAll('.er-scope-subs input').forEach(x=>{x.disabled=!e.target.checked;x.checked=e.target.checked})}});
 form.addEventListener('submit',e=>{e.preventDefault();const units={};for(const u of data.unitOrder){if(!form.querySelector(`input[name=unit][value=${u}]`).checked)continue;const t=[...form.querySelectorAll(`input[name=sub-${u}]:checked`)].map(x=>x.value);if(t.length)units[u]=t}
  if(!Object.keys(units).length){form.querySelector('.er-scope-status').textContent='단원과 소단원을 하나 이상 골라 주세요.';return}
  const next=cleanScope({name:form.elements.name.value,units});try{localStorage.setItem(SCOPE_KEY,JSON.stringify(next))}catch{}scope={...next,custom:true};scopeOpen=false;render();app.querySelector('.er-scope-text')?.setAttribute('data-saved','1')});
 app.querySelector('#er-scope-reset').addEventListener('click',()=>{try{localStorage.removeItem(SCOPE_KEY)}catch{}scope={...data.scope,custom:false};scopeOpen=false;render()});
}
const typesOf=item=>item.topic?(TOPIC_TYPES[item.unit+'|'+item.topic]||[]):(ITEM_TYPES[item.id]||[]);
const REASON_TEXT=['개념 오해','조건 잘못 읽음','계산 실수','풀이 방법 못 떠올림'];
let lastCode='';
function summarize(r,mistakes,drill){
 const open={},reasons=[0,0,0,0];let graduated=0;
 for(const i of [...data.items,...data.review]){const m=mistakes[i.id];if(!m||!inScope(i))continue;if(m.status==='open'){const t=typesOf(i)[0];if(t)open[t]=(open[t]||0)+1}else graduated++;const k=REASON_KEYS.indexOf(m.reason);if(k>=0)reasons[k]++}
 const z={attempted:0,total:0,pct:0};return {week:isoWeek(),name:scope.name,units:Object.fromEntries(data.unitOrder.map(u=>[u,r.units[u]?{attempted:r.units[u].attempted,total:r.units[u].total,pct:Math.round(r.units[u].mastery*100)}:z])),stage:r.stage,open,reasons,graduated,drillDone:Object.keys(drill).filter(t=>drill[t]?.done&&byId[t])};
}
function render(){
 const grades=load('geometry-bank-grade-v1'),mistakes=load('geometry-mistakes-v1'),drill=load('geometry-drill-v1');
 const U=scopeUnits(),items=data.items.filter(inScope),EXAM_UNITS=U;
 const r=compute({items,grades,mistakes,units:U});
 const solved=id=>grades[id]?.solved===true,open=id=>mistakes[id]?.status==='open',pct=x=>Math.round(x*100);
 const parts=u=>{const list=items.filter(i=>i.unit===u);return `문제은행 ${list.filter(i=>i.stage!=='실험').length} · 실험 ${list.filter(i=>i.stage==='실험').length}`};
 const dots=`<ol class="er-steps" aria-label="준비 단계">${STAGES.map((s,k)=>`<li class="${r.stage>k?'on':''}${r.stage===k+1?' now':''}">${s}</li>`).join('')}</ol>`;
 const stageCard=r.prediction?`<div class="er-score"><p class="er-label">나의 준비 단계 (참고용)</p><p class="er-range"><b>${esc(r.level)}</b></p>${dots}<p class="er-level">시험 범위 준비도 ${r.prediction.low}~${r.prediction.high}% · 범위 문항의 ${pct(r.prediction.coverage)}%를 풀었어요</p><p class="work-help">점수가 아니라 지금까지의 채점 기록으로 본 준비 정도예요. 더 많이 풀수록 범위가 좁아져요.</p></div>`
  :`<div class="er-score is-locked"><p class="er-label">나의 준비 단계</p><p class="er-range"><b>${Math.max(r.need.total,EXAM_UNITS.reduce((a,u)=>a+r.need.perUnit[u],0))}</b>문항 더 풀면 보여요</p><progress max="${Math.max(1,r.need.minTotal)}" value="${Math.min(r.need.minTotal,r.attempted)}" aria-label="준비 단계 공개까지 채점한 문항 수"></progress><p class="work-help">시험 범위에서 ${r.need.minTotal}문항 이상, 단원마다 ${MIN_PER_UNIT}문항 이상(단원 문항이 적으면 그 수만큼) 채점하면 준비 단계를 보여 줘요.${EXAM_UNITS.filter(u=>r.need.perUnit[u]>0).map(u=>` ${UNIT[u]} ${r.need.perUnit[u]}문항 더`).join(',')}</p></div>`;
 const gauges=`<h3 class="er-gauges-title">단원별 준비도</h3>`+EXAM_UNITS.map(u=>{const x=r.units[u];return `<div class="er-gauge"><div class="er-gauge-head"><b>${UNIT[u]}</b><span>준비도 ${pct(x.mastery)}%</span></div><div class="er-track" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct(x.mastery)}" aria-label="${UNIT[u]} 준비도"><div class="er-fill ${u}" style="width:${pct(x.mastery)}%"></div></div><p class="er-sub">채점한 문항 ${x.attempted}/${x.total} (${parts(u)}) · 맞힌 문항 ${x.solved}개 · <a href="bank.html?unit=${u}&status=new">안 푼 문제 풀기</a></p></div>`}).join('');
 const openItems=[...data.items,...data.review].filter(i=>inScope(i)&&open(i.id));
 const untyped=openItems.filter(i=>!typesOf(i)[0]);
 const groups=new Map();for(const i of openItems){const t=typesOf(i)[0];if(!t)continue;if(!groups.has(t))groups.set(t,[]);groups.get(t).push(i)}
 const sameType=t=>items.filter(q=>q.topic&&typesOf(q).includes(t)&&!solved(q.id)&&!open(q.id)).slice(0,3);
 const extra=untyped.length?`<article class="er-type"><p class="meta">변형 문제가 없는 유형</p><h4>다시 풀어 볼 오답</h4><p class="er-sub">${untyped.map(i=>`<a href="${esc(i.href)}">${esc(i.title)}</a>`).join(', ')}</p><div class="er-actions"><a class="small-button er-primary" href="mistakes.html">오답노트에서 다시 풀기</a></div></article>`:'';
 const custom=groups.size||untyped.length?[...groups.entries()].map(([t,list])=>{const d=drill[t]||{streak:0,done:false},alt=sameType(t);return `<article class="er-type"><p class="meta">${UNIT[byId[t].unit]}</p><h4>${esc(byId[t].title)}</h4><p class="er-sub">남은 오답: ${list.map(i=>`<a href="${esc(i.href)}">${esc(i.title)}</a>`).join(', ')}</p><div class="er-actions"><a class="small-button er-primary" href="drill.html?type=${t}">변형 문제로 연습 ${d.done?'✓ 완료':`(연속 ${d.streak||0}/3)`}</a>${alt.length?`<span class="er-sub">같은 유형 안 푼 문제: ${alt.map(q=>`<a href="${esc(q.href)}">${esc(q.title)}</a>`).join(' · ')}</span>`:''}</div></article>`}).join('')+extra
  :`<p class="er-empty">시험 범위에 남은 오답이 없어요. 👍 아래 추천 문제로 준비도를 채워 보세요.</p>`;
 const order=['기본','적용','실험','도전'];const weak=[...EXAM_UNITS].sort((a,b)=>r.units[a].mastery-r.units[b].mastery);
 const next=weak.flatMap(u=>items.filter(i=>i.unit===u&&!solved(i.id)&&!open(i.id)).sort((a,b)=>order.indexOf(a.stage)-order.indexOf(b.stage))).slice(0,4);
 const s=summarize(r,mistakes,drill);lastCode=encode(s);
 const openTotal=Object.values(s.open).reduce((a,b)=>a+b,0);
 const body=U.length?`<div class="er-top">${stageCard}<div class="er-gauges">${gauges}</div></div>
<section class="er-custom" aria-labelledby="er-custom-title"><h3 id="er-custom-title">오답 유형 맞춤 복습</h3><p class="work-help">오답노트에 남은 문제를 유형별로 묶었어요. 같은 유형을 숫자만 바꾼 변형 문제로 3번 연속 맞혀 보세요. 그 다음 원래 문제를 다른 날 다시 풀면 오답노트에서 졸업해요.</p><div class="er-types">${custom}</div></section>
${next.length?`<section class="er-next" aria-labelledby="er-next-title"><h3 id="er-next-title">다음에 풀 문제 추천</h3><ul>${next.map(i=>`<li><a href="${esc(i.href)}">${esc(i.title)}</a> <span class="meta">${UNIT[i.unit]} · ${i.stage}</span></li>`).join('')}</ul></section>`:''}
<div class="er-tools"><section class="er-backup" id="er-backup" aria-label="학습 기록 내보내기와 불러오기"></section>
<section class="er-code" aria-labelledby="er-code-title"><h3 id="er-code-title">선생님께 결과 요약 코드 내기</h3><p class="work-help">이름 없이 아래 코드만 복사해 ${data.formUrl?'제출 링크':'선생님이 안내한 곳(구글 폼 등)'}에 붙여넣으세요. 선생님은 반 전체의 오답 경향만 볼 수 있어요.</p>
<details class="er-code-what"><summary>이 코드에 담긴 내용 보기</summary><ul><li>시험 범위 이름: ${esc(scope.name)}</li><li>단원별 준비도: ${EXAM_UNITS.map(u=>`${UNIT[u]} ${s.units[u].pct}% (채점 ${s.units[u].attempted}문항)`).join(', ')}</li><li>준비 단계: ${s.stage?STAGES[s.stage-1]:'아직 없음'}</li><li>유형별 남은 오답 수: ${openTotal?Object.entries(s.open).map(([t,n])=>`${byId[t]?.title} ${n}`).join(', '):'없음'}</li><li>틀린 이유 개수: ${REASON_TEXT.map((t,k)=>`${t} ${s.reasons[k]}`).join(', ')}</li><li>오답노트 졸업 ${s.graduated}문제 · 변형 연습 완료 ${s.drillDone.length}유형 · 작성 주차 ${s.week}</li><li><b>담기지 않는 것:</b> 이름, 학번, 내가 입력한 답, 문제별 기록, 정확한 날짜</li></ul></details>
<textarea class="er-code-text" readonly rows="3" aria-label="결과 요약 코드">${esc(lastCode)}</textarea><div class="er-code-actions"><button type="button" class="small-button" id="er-copy">코드 복사</button>${data.formUrl?`<a class="small-button er-primary" href="${esc(data.formUrl)}" target="_blank" rel="noopener">제출하러 가기</a>`:''}</div><p class="er-copy-status" role="status"></p></section></div>
`:`<p class="er-empty">시험 범위를 먼저 정해 주세요. 위의 ‘시험 범위 설정’에서 단원과 주제를 고를 수 있어요.</p>`;
 app.innerHTML=scopePanel()+`<div class="tp-cta"><div><p class="er-label">시간 제한 실전 연습</p><p>문제마다 난이도에 맞는 제한 시간 안에 답과 풀이를 쓰고, 답과 풀이를 함께 채점한 연습 점수(100점 만점)를 받아 보세요. 시험 시간의 압박에 미리 익숙해질 수 있어요.</p></div><a class="button" href="timed.html">실전 연습 시작</a></div>`+body+`<p class="er-links"><a href="drill.html">변형 문제 연습 전체 보기</a><a href="mistakes.html">오답노트</a><a href="bank.html">문제은행</a></p>`;
 bindScope();window.GeometryBackup&&app.querySelector('#er-backup')&&window.GeometryBackup.mount(app.querySelector('#er-backup'));
 app.querySelector('#er-copy')?.addEventListener('click',async()=>{const st=app.querySelector('.er-copy-status');try{await navigator.clipboard.writeText(lastCode);st.textContent='복사했어요. 제출 칸에 붙여넣으세요.'}catch{const t=app.querySelector('.er-code-text');t.focus();t.select();st.textContent='코드를 선택해 두었어요. 길게 눌러 복사하세요.'}});
 window.examReady={...r,code:lastCode,summary:s,scope:{name:scope.name,units:scope.units,custom:scope.custom},items:items.length};
}
render();
window.addEventListener('storage',render);window.addEventListener('pageshow',render);window.addEventListener('geometry-data-changed',()=>setTimeout(render,0));
