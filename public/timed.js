'use strict';
// 시간 제한 실전 연습. 문제마다 난이도(기본·적용·도전)에 맞는 제한 시간 안에 답과 풀이를 쓰고,
// 끝나면 답(자동 채점)과 풀이(채점 기준 자기 채점)를 합쳐 이번 연습의 예상 점수(100점 만점)를 낸다.
(function(){
 const app=document.getElementById('timed-app'),data=JSON.parse(document.getElementById('timed-data').textContent);
 const A=window.GeometryAnswer;
 const UNIT={conics:'이차곡선',space:'공간도형과 공간좌표',vectors:'벡터'};
 const POINTS={'기본':3,'적용':4,'도전':5},STAGES=['기본','적용','도전'];
 const SPEED={relaxed:{label:'넉넉하게',f:1,desc:'문제별 권장 시간 그대로'},real:{label:'실전',f:.75,desc:'권장 시간의 75%, 학교 시험 속도'},fast:{label:'빠르게',f:.5,desc:'권장 시간의 절반, 시간 압박 적응'}};
 const MIX={5:[2,2,1],8:[3,3,2],12:[5,5,2]};
 const RUBRIC=['조건을 식이나 그림으로 정리했다','알맞은 개념·공식을 골라 썼다','계산과 논리의 과정을 빠짐없이 썼다','답을 검산하거나 근거로 설명했다'];
 const SCOPE_KEY='geometry-exam-scope-v2',GRADE='geometry-bank-grade-v1',HIST='geometry-timed-v1';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const load=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'{}');return v&&typeof v==='object'?v:{}}catch{return {}}};
 const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
 const mmss=s=>{s=Math.max(0,Math.ceil(s));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
 const limitOf=(q,speed)=>Math.max(60,Math.round(q.minutes*60*SPEED[speed].f/15)*15);
 // 시험 범위: '나의 시험 준비'에서 고른 범위(이 기기) 또는 선생님이 정한 기본 범위
 function scope(){const s=load(SCOPE_KEY);if(s&&s.units&&typeof s.units==='object'){const units={};for(const u of data.unitOrder){if(!(u in s.units))continue;const v=s.units[u];if(v===null)units[u]=null;else if(Array.isArray(v)){const t=data.subunits[u].map(x=>x.id).filter(x=>v.includes(x));if(t.length)units[u]=t}}if(Object.keys(units).length)return {name:String(s.name||data.scope.name).slice(0,30),units}}return data.scope}
 const inScope=(q,sc)=>q.unit in sc.units&&(!sc.units[q.unit]||sc.units[q.unit].includes(q.sub));
 const scopeText=sc=>data.unitOrder.filter(u=>u in sc.units).map(u=>sc.units[u]?`${UNIT[u]}(${sc.units[u].map(id=>data.subunits[u].find(x=>x.id===id)?.title).join(', ')})`:`${UNIT[u]} 전체`).join(' · ');
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function pick(n,sc){const pool=data.questions.filter(q=>inScope(q,sc)),by=Object.fromEntries(STAGES.map(s=>[s,shuffle(pool.filter(q=>q.stage===s))]));const out=[];
  MIX[n].forEach((k,i)=>out.push(...by[STAGES[i]].splice(0,k)));
  const rest=shuffle(STAGES.flatMap(s=>by[s]));while(out.length<n&&rest.length)out.push(rest.shift());
  return out.sort((a,b)=>STAGES.indexOf(a.stage)-STAGES.indexOf(b.stage))}
 let st={phase:'setup',n:8,speed:'real'},timer=null;
 const publish=()=>{window.timedState={phase:st.phase,n:st.n,speed:st.speed,index:st.i,total:st.qs?.length,ids:st.qs?.map(q=>q.id),limits:st.qs?.map(q=>limitOf(q,st.speed)),result:st.result||null}};

 // ---- 1. 준비 ----
 function setup(){
  const sc=scope(),pool=data.questions.filter(q=>inScope(q,sc));
  const total=n=>{const qs=pick(n,sc);return qs.reduce((s,q)=>s+limitOf(q,st.speed),0)};
  const hist=Object.values(load(HIST)).filter(h=>h&&Number.isFinite(h.score)).sort((a,b)=>b.at-a.at).slice(0,5);
  app.innerHTML=`<div class="tp-setup"><div class="er-scope"><p class="er-label">시험 범위</p><h3>${esc(sc.name)}</h3><p class="er-scope-text">${esc(scopeText(sc))} · 풀 수 있는 문제 ${pool.length}개</p><p class="work-help"><a href="index.html#review">시험 대비</a>에서 '시험 범위 설정'으로 범위를 바꿀 수 있어요.</p></div>
  <fieldset class="tp-choice"><legend>문제 수</legend>${Object.keys(MIX).map(n=>`<label><input type="radio" name="n" value="${n}"${+n===st.n?' checked':''}> ${n}문제 <small>(기본 ${MIX[n][0]} · 적용 ${MIX[n][1]} · 도전 ${MIX[n][2]})</small></label>`).join('')}</fieldset>
  <fieldset class="tp-choice"><legend>속도</legend>${Object.entries(SPEED).map(([k,v])=>`<label><input type="radio" name="speed" value="${k}"${k===st.speed?' checked':''}> <b>${v.label}</b> <small>${v.desc}</small></label>`).join('')}</fieldset>
  <table class="tp-limits"><caption>문제별 제한 시간</caption><thead><tr><th scope="col">난이도</th><th scope="col">배점</th><th scope="col">제한 시간</th></tr></thead><tbody>${STAGES.map(s=>{const q=data.questions.find(x=>x.stage===s);return `<tr><td>${s}</td><td>${POINTS[s]}점</td><td>${mmss(limitOf(q,st.speed))}</td></tr>`}).join('')}</tbody></table>
  <p class="tp-total">예상 소요 시간 약 <b id="tp-total">${Math.round(total(st.n)/60)}분</b></p>
  <ul class="tp-rules"><li>한 문제씩 나와요. 시간이 끝나면 쓴 데까지 자동으로 제출되고 다음 문제로 넘어가요.</li><li>답 칸과 함께 <b>풀이 칸</b>에 풀이 과정을 써 주세요. 풀이도 점수에 들어가요(문제 점수의 40%).</li><li>연습 중에는 힌트와 해설을 볼 수 없어요. 지나간 문제로 돌아갈 수 없어요.</li></ul>
  <button type="button" class="button" id="tp-start"${pool.length?'':' disabled'}>시작하기</button>${pool.length?'':'<p class="er-empty">시험 범위에 풀 수 있는 문제가 없어요. 범위를 바꿔 주세요.</p>'}
  ${hist.length?`<div class="tp-hist"><h3>최근 연습 기록</h3><ol>${hist.map(h=>`<li>${new Date(h.at).toLocaleDateString('ko-KR')} · ${h.n}문제 · ${SPEED[h.speed]?.label||''} · <b>${h.score}점</b> (답 ${h.ans} · 풀이 ${h.write}) · 시간 안에 ${h.inTime}/${h.n}</li>`).join('')}</ol></div>`:''}</div>`;
  app.querySelectorAll('input[name=n],input[name=speed]').forEach(r=>r.addEventListener('change',()=>{st[r.name]=r.name==='n'?+r.value:r.value;setup()}));
  app.querySelector('#tp-start').addEventListener('click',()=>{st={...st,phase:'run',qs:pick(st.n,sc),i:0,answers:[],result:null};run()});
  st.phase='setup';publish();
 }

 // ---- 2. 풀기 ----
 const keys=['√','π','/','-','(',')'];
 function fieldHtml(c,i){if(c.type==='choice')return `<fieldset class="check-field" data-type="choice"><legend>${c.label}</legend><div class="check-options">${c.options.map((o,j)=>`<label><input type="radio" name="tf${i}" value="${j}"> ${esc(o)}</label>`).join('')}</div></fieldset>`;
  return `<div class="check-field" data-type="${c.type}"><label for="tf${i}">${c.label}${c.type==='angle'?' <small>(도 또는 π로)</small>':''}</label><input id="tf${i}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60"></div>`}
 function run(){
  clearInterval(timer);
  const q=st.qs[st.i],limit=limitOf(q,st.speed),start=Date.now(),deadline=start+limit*1000;
  app.innerHTML=`<div class="tp-run"><div class="tp-top"><span class="tp-progress">${st.i+1} / ${st.qs.length}</span><span class="status">${UNIT[q.unit]} · ${q.stage} · ${POINTS[q.stage]}점</span><span class="tp-clock" role="timer" aria-live="off"><span id="tp-left">${mmss(limit)}</span> 남음</span></div>
  <div class="tp-bar" aria-hidden="true"><span id="tp-fill"></span></div>
  <article class="tp-q"><h2>${esc(q.title)}</h2><div class="tp-prompt">${q.prompt}</div>
  <form id="tp-form" novalidate><div class="check-keys" role="group" aria-label="기호 입력">${keys.map(k=>`<button type="button" data-key="${k}" aria-label="${k} 입력">${k}</button>`).join('')}</div><div class="check-fields">${q.checks.map(fieldHtml).join('')}</div>
  <label class="tp-work-label" for="tp-work">풀이 과정 <small>조건 정리 → 개념·공식 → 계산 → 검산 순서로 써 보세요</small></label><textarea id="tp-work" rows="7" maxlength="2000" placeholder="예: 초점이 (p, 0)이고 4p = 16이므로 p = 4 …"></textarea>
  <div class="tp-actions"><button type="submit" class="button">${st.i+1<st.qs.length?'제출하고 다음 문제':'제출하고 채점하기'}</button><button type="button" class="small-button" id="tp-quit">그만하고 채점하기</button></div><p class="tp-warn" role="status"></p></form></article></div>`;
  let last=null;const form=app.querySelector('#tp-form');
  form.addEventListener('focusin',e=>{if(e.target.matches('input[type=text]'))last=e.target});
  form.querySelectorAll('[data-key]').forEach(b=>b.addEventListener('click',()=>{const inp=last||form.querySelector('input[type=text]');if(!inp)return;const s=inp.selectionStart??inp.value.length;inp.value=(inp.value.slice(0,s)+b.dataset.key+inp.value.slice(inp.selectionEnd??s)).slice(0,60);inp.focus()}));
  const fill=app.querySelector('#tp-fill'),left=app.querySelector('#tp-left'),warn=app.querySelector('.tp-warn');let warned=false;
  const submit=(timeout,end=false)=>{clearInterval(timer);const fields=[...form.querySelectorAll('.check-field')];
   st.answers[st.i]={id:q.id,inputs:fields.map(f=>f.dataset.type==='choice'?(f.querySelector('input:checked')?.value??''):f.querySelector('input').value.trim()),work:form.querySelector('#tp-work').value.trim().slice(0,2000),used:Math.min(limit,Math.round((Date.now()-start)/1000)),limit,timeout};
   if(!end&&st.i+1<st.qs.length){st.i++;run()}else review()};
  const tick=()=>{const rest=(deadline-Date.now())/1000;left.textContent=mmss(rest);fill.style.width=`${Math.max(0,rest/limit*100)}%`;fill.classList.toggle('low',rest<=limit*.2);
   if(!warned&&rest<=Math.min(60,limit*.25)){warned=true;warn.textContent=`${mmss(rest)} 남았어요. 풀이를 마무리하세요.`}
   if(rest<=0)submit(true)};
  timer=setInterval(tick,250);tick();
  form.addEventListener('submit',e=>{e.preventDefault();submit(false)});
  app.querySelector('#tp-quit').addEventListener('click',()=>submit(false,true));
  app.querySelector('#tp-work').focus({preventScroll:true});
  st.phase='run';publish();
 }

 // ---- 3. 채점: 답은 자동, 풀이는 채점 기준으로 자기 채점 ----
 function grade(q,a){if(!a)return {states:q.checks.map(()=>'empty'),ans:0};const states=q.checks.map((c,i)=>A.grade({type:c.type,answer:c.type==='choice'?Number(c.answer):c.answer},a.inputs[i]??''));return {states,ans:states.filter(s=>s==='correct'||s==='approx').length/q.checks.length}}
 function record(){const grades=load(GRADE),M=window.GeometryMistakes;
  st.qs.forEach((q,i)=>{const a=st.answers[i];if(!a||a.inputs.every(v=>v===''))return;const all=grade(q,a).ans===1,prev=grades[q.id]&&typeof grades[q.id].tries==='number'?grades[q.id]:{tries:0,solved:false};
   grades[q.id]={tries:prev.tries+1,solved:prev.solved||all,inputs:a.inputs,at:Date.now()};if(M)M.recordAttempt(q.id,all,a.inputs,'bank',{mode:'timed',duration:a.used,limit:a.limit})});store(GRADE,grades)}
 function review(){
  clearInterval(timer);if(st.phase==='review')return;st.phase='review';record();
  const NOTE={correct:'✓',approx:'✓ (근삿값)',wrong:'✗',invalid:'✗ 읽을 수 없는 식',empty:'입력 없음'};
  app.innerHTML=`<div class="tp-review"><h2>풀이 채점하기</h2><p class="lead">답은 자동으로 채점했어요. 이제 문제마다 <b>내 풀이</b>를 <b>모범 풀이</b>와 비교하고, 채점 기준 가운데 해당하는 것에 체크하세요. 풀이를 쓰지 않은 문제는 풀이 점수가 0점이에요.</p>
  ${st.qs.map((q,i)=>{const a=st.answers[i],g=grade(q,a),noWork=!a||!a.work;return `<article class="tp-rev" data-i="${i}"><p class="meta">${i+1}번 · ${UNIT[q.unit]} · ${q.stage} ${POINTS[q.stage]}점 · ${a?`${mmss(a.used)} / ${mmss(a.limit)}${a.timeout?' · 시간 종료로 제출':''}`:'풀지 않음'}</p><h3>${esc(q.title)}</h3><div class="tp-prompt">${q.prompt}</div>
   <ul class="tp-ans">${q.checks.map((c,j)=>`<li class="${g.states[j]==='correct'||g.states[j]==='approx'?'ok':'no'}">${c.label}: <b>${esc(a?.inputs[j]===''||a?.inputs[j]===undefined?'—':c.type==='choice'?c.options[+a.inputs[j]]:a.inputs[j])}</b> ${NOTE[g.states[j]]}</li>`).join('')}</ul>
   <div class="tp-cmp"><div><h4>내 풀이</h4><pre class="tp-mywork">${noWork?'(풀이를 쓰지 않았어요)':esc(a.work)}</pre></div><div><h4>모범 답과 풀이</h4><p><b>답</b> ${q.answer}</p><div>${q.solution}</div>${q.mis?`<p class="tp-mis">자주 하는 실수: ${esc(q.mis)}</p>`:''}</div></div>
   <fieldset class="tp-rubric"${noWork?' disabled':''}><legend>풀이 채점 기준 (해당하는 것에 체크)</legend>${RUBRIC.map((r,k)=>`<label><input type="checkbox" data-r="${k}"> ${r}</label>`).join('')}</fieldset></article>`}).join('')}
  <button type="button" class="button" id="tp-score">점수 계산하기</button></div>`;
  app.querySelector('#tp-score').addEventListener('click',score);
  window.scrollTo({top:app.offsetTop-160});publish();
 }

 // ---- 4. 결과 ----
 function score(){
  let P=0,ans=0,write=0;const byStage={};
  st.qs.forEach((q,i)=>{const a=st.answers[i],p=POINTS[q.stage],g=grade(q,a),checked=a&&a.work?app.querySelectorAll(`.tp-rev[data-i="${i}"] input[data-r]:checked`).length:0;
   P+=p;ans+=p*.6*g.ans;write+=p*.4*checked/RUBRIC.length;const b=byStage[q.stage]??={n:0,p:0,got:0};b.n++;b.p+=p;b.got+=p*(.6*g.ans+.4*checked/RUBRIC.length)});
  const pct=v=>Math.round(v/P*100),answered=st.answers.filter(Boolean),inTime=answered.filter(a=>!a.timeout).length,usage=answered.length?Math.round(answered.reduce((s,a)=>s+a.used/a.limit,0)/answered.length*100):0;
  const r={score:pct(ans+write),ans:pct(ans),write:pct(write),inTime,n:st.qs.length,usage,speed:st.speed,at:Date.now()};st.result=r;
  const hist=load(HIST);hist['t'+r.at]=r;store(HIST,hist);try{window.dispatchEvent(new CustomEvent('geometry-timed',{detail:r}))}catch{}
  const timeouts=answered.filter(a=>a.timeout).length,skipped=r.n-answered.length,tips=[];if(timeouts)tips.push(`시간이 끝나 자동으로 제출된 문제가 ${timeouts}개예요. 막히면 표시해 두고 다음 문제로 넘어가는 연습을 해 보세요.`);if(skipped)tips.push(`풀지 않고 끝낸 문제가 ${skipped}개 있어요. 풀지 않은 문제는 0점으로 계산했어요.`);
  if(r.write<r.ans*.6)tips.push('답에 비해 풀이 점수가 낮아요. 조건 정리와 근거를 한두 줄이라도 꼭 쓰는 습관을 들여 보세요.');
  if(r.ans<60)tips.push('틀린 문제는 오답노트에 모였어요. 변형 문제로 같은 유형을 다시 연습해 보세요.');
  if(!tips.length)tips.push(st.speed==='fast'?'빠른 속도에서도 잘 해냈어요!':'잘했어요! 다음에는 한 단계 빠른 속도에 도전해 보세요.');
  app.innerHTML=`<div class="tp-result"><div class="er-stage"><p class="er-label">이번 연습 예상 점수 (참고용)</p><p class="er-big"><b>${r.score}</b>점 <small>/ 100</small></p><p class="er-range">답 ${r.ans}점 + 풀이 ${r.write}점 · ${SPEED[st.speed].label} 속도</p></div>
  <div class="metric-row"><div class="metric"><span>시간 안에 제출</span><strong>${inTime} / ${r.n}</strong></div><div class="metric"><span>평균 시간 사용</span><strong>${usage}%</strong></div><div class="metric"><span>문제 수</span><strong>${r.n}</strong></div></div>
  <table class="tp-limits"><caption>난이도별 점수</caption><thead><tr><th scope="col">난이도</th><th scope="col">문제</th><th scope="col">얻은 점수 / 배점</th></tr></thead><tbody>${STAGES.filter(s=>byStage[s]).map(s=>`<tr><td>${s}</td><td>${byStage[s].n}</td><td>${(byStage[s].got).toFixed(1)} / ${byStage[s].p}</td></tr>`).join('')}</tbody></table>
  <ul class="tp-tips">${tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
  <p class="work-help">점수는 문제마다 답 60%(자동 채점, 칸별 부분 점수)와 풀이 40%(채점 기준 4개 × 10%)를 더하고, 배점(기본 3 · 적용 4 · 도전 5점)으로 100점 만점에 맞춘 값이에요.</p>
  <div class="tp-actions"><button type="button" class="button" id="tp-again">새 문제로 다시 하기</button><a class="small-button" href="mistakes.html">오답노트 보기</a><a class="small-button" href="index.html#review">시험 대비로 돌아가기</a></div></div>`;
  app.querySelector('#tp-again').addEventListener('click',()=>{st={phase:'setup',n:st.n,speed:st.speed};setup();window.scrollTo({top:0})});
  st.phase='result';publish();window.scrollTo({top:app.offsetTop-160});
 }
 if(!A){app.innerHTML='<p>채점 도구를 불러오지 못했어요. 새로고침해 주세요.</p>';return}
 setup();
})();
