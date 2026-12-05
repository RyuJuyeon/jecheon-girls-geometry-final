import {examScope,examSubunits,normalizeScope,subunitOf} from '../content/exam.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';import katex from 'katex';
import {TYPES,generate,TOPIC_TYPES,ITEM_TYPES,byId} from '../public/drill/generators.js';
import {compute,credit} from '../public/readiness.js';
import {bankQuestions} from '../content/bank.mjs';
import {questions} from '../content/course.mjs';
import {labs} from '../content/labs.mjs';
const sandbox={};vm.createContext(sandbox);vm.runInContext(fs.readFileSync(new URL('../public/answer.js',import.meta.url),'utf8'),sandbox);const {parse,grade}=sandbox.GeometryAnswer;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),scale=(a,k)=>a.map(x=>x*k),norm=a=>Math.hypot(...a),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const rad=d=>d*Math.PI/180;
// 유형별 독립 계산: 생성기 내부 정답 문자열과 별도로 params(또는 문제 문장)에서 다시 계산한다.
const expect={
 'parabola-focus':p=>{const F=p.vert?[p.m,p.n+p.p]:[p.m+p.p,p.n],D=p.vert?p.n-p.p:p.m-p.p;for(const t of [-3,-1,.5,2]){const Q=p.vert?[p.m+t,p.n+t*t/(4*p.p)]:[p.m+t*t/(4*p.p),p.n+t];assert.ok(Math.abs(Math.hypot(Q[0]-F[0],Q[1]-F[1])-Math.abs((p.vert?Q[1]:Q[0])-D))<1e-9)}return [...F,D]},
 'parabola-dist':p=>{assert.equal(p.y1*p.y1,4*p.p*p.x1);return [p.p,Math.hypot(p.x1-p.p,p.y1)]},
 'ellipse-foci':p=>{assert.equal(p.a*p.a-p.b*p.b,p.c*p.c);return [2*p.a,2*Math.sqrt(p.a*p.a-p.b*p.b),p.tall?1:0]},
 'ellipse-def':p=>{assert.ok(p.d1>=p.a-p.c&&p.d1<=p.a+p.c);return [p.a*p.a,p.a*p.a-p.c*p.c,2*p.a-p.d1]},
 'hyperbola-asym':p=>[p.b/p.a,2*Math.sqrt(p.a*p.a+p.b*p.b),p.s>0?0:1],
 'tangent-slope':p=>{if(p.kind==='parabola'){const n=p.p/p.m;assert.ok(Math.abs((2*p.m*n-4*p.p)**2-4*p.m*p.m*n*n)<1e-9);return [n]}const sg=p.kind==='ellipse'?1:-1,a2=p.a*p.a,b2=p.b*p.b;
  // 대입한 이차방정식 (b²±a²m²)x² ± 2a²mn x ± a²(n² ∓ b²) = 0 의 판별식이 n²에 대해 일차식이므로 두 점에서 값을 구해 0이 되는 n²을 찾는다
  const D=N=>{const A=b2+sg*a2*p.m*p.m,B=2*sg*a2*p.m,C=sg*a2*(N-sg*b2);return B*B*N-4*A*C};const d0=D(0),d1=D(1);return [-d0/(d1-d0)]},
 'tangent-point':p=>{if(p.kind==='parabola'){const m=2*p.p/p.y1;return [m,p.y1-m*p.x1]}assert.ok(Math.abs(p.x1*p.x1/p.A+p.y1*p.y1/p.B-1)<1e-12);const m=-(p.x1/p.A)/(p.y1/p.B);return [m,p.y1-m*p.x1]},
 dist:p=>[norm(sub(p.B,p.A))],
 sym:p=>{const f={'xy평면':[1,1,-1],'yz평면':[-1,1,1],'zx평면':[1,-1,1],'x축':[1,-1,-1],'y축':[-1,1,-1],'z축':[-1,-1,1],'원점':[-1,-1,-1]}[p.target];return p.P.map((x,i)=>x*f[i])},
 divide:p=>scale(add(scale(p.A,p.n),scale(p.B,p.m)),1/(p.m+p.n)),
 centroid:p=>scale(add(add(p.A,p.B),p.C),1/3),
 'sphere-eq':(p,g)=>{const m=g.prompt.match(/x\^2\+y\^2\+z\^2(.*)=0/)[1];const co={x:0,y:0,z:0,c:0};for(const t of m.match(/[+-]\d+[xyz]?/g)||[]){const v=parseInt(t);const k=/[xyz]$/.test(t)?t.slice(-1):'c';co[k]+=v}const c=['x','y','z'].map(k=>-co[k]/2);return [...c,Math.sqrt(dot(c,c)-co.c)]},
 'sphere-section':p=>{const i={'xy평면':2,'yz평면':0,'zx평면':1}[p.plane],s=Math.sqrt(p.r*p.r-p.c[i]**2);return [s,Math.PI*s*s]},
 'sphere-tangent':p=>{const b=dot(p.n,p.C),l=norm(p.n);return [b-l*p.r,b+l*p.r]},
 projection:(p,g)=>g.fields[0].type==='angle'?[Math.acos(p.area/p.S)]:[p.S*Math.cos(rad(p.deg))],
 'three-perp':(p,g)=>g.fields.length===2?[Math.hypot(p.PH,p.HQ),0]:[Math.sqrt(p.PQ**2-p.PH**2)],
 skew:p=>{const n=cross(p.d1,p.d2);if(norm(n)<1e-12){assert.ok(norm(cross(sub(p.B,p.A),p.d1))>1e-9,'평행인데 같은 직선');return [0]}return [Math.abs(dot(sub(p.B,p.A),n))<1e-12?1:2]},
 'vec-op':p=>add(scale(p.a,p.p),scale(p.b,p.q)),
 'vec-parallel':p=>[p.k*p.a[p.i],p.k>0?0:1],
 'vec-perp':(p,g)=>{const b=[...p.b];b[p.i]=parse(g.fields[0].answer);assert.ok(Math.abs(dot(p.a,b))<1e-9);return [-(dot(p.a,p.b)-p.a[p.i]*p.b[p.i])/p.a[p.i]]},
 'vec-dotdef':p=>{const d=p.A*p.B*Math.cos(rad(p.deg));return [d,Math.sqrt(p.A**2+p.B**2+(p.plus?2:-2)*d)]},
 'vec-norm':p=>{const n=norm(p.a);return [n,p.a[0]/n,p.a[1]/n,p.a[2]/n]},
 'vec-angle':p=>[dot(p.a,p.b),Math.acos(dot(p.a,p.b)/(norm(p.a)*norm(p.b)))],
 'line-foot':p=>{const t=dot(sub(p.P,p.A),p.d)/dot(p.d,p.d),Q=add(p.A,scale(p.d,t));return [...Q,norm(sub(p.P,Q))]},
 'plane-eq':p=>[dot(p.n,p.A)],
 'plane-dist':p=>[Math.abs(dot(p.n,p.A)-p.k)/norm(p.n)],
 'line-plane':p=>{const t=(p.k-dot(p.n,p.A))/dot(p.n,p.d);return [t,...add(p.A,scale(p.d,t))]},
 'min-length':p=>[p.ab/p.B**2,Math.sqrt(p.A**2-p.ab**2/p.B**2)]
};
const tex=s=>{for(const m of String(s).matchAll(/\$([^$]+)\$/g))katex.renderToString(m[1],{throwOnError:true})};
export function verifyExam(){
 assert.equal(TYPES.length,28);assert.deepEqual(Object.keys(expect).sort(),TYPES.map(t=>t.id).sort());
 let count=0;
 for(const t of TYPES){const seen=new Set();
  for(let seed=1;seed<=400;seed++){const g=generate(t.id,seed);count++;
   const text=JSON.stringify(g);assert.ok(!/NaN|undefined|Infinity|\[object/.test(text),`${t.id} #${seed}: ${text.slice(0,200)}`);
   tex(g.prompt);tex(g.solution);g.hints.forEach(tex);g.fields.forEach(f=>tex(f.label));assert.equal(g.hints.length,2);
   const want=expect[t.id](g.params,g);assert.equal(want.length,g.fields.length,t.id);
   g.fields.forEach((f,i)=>{if(f.type==='choice'){assert.equal(f.answer,want[i],`${t.id} #${seed} 선택형`);return}const v=parse(f.answer);assert.ok(Number.isFinite(v),`${t.id} #${seed} ${f.answer}`);assert.ok(Math.abs(v-want[i])<1e-9,`${t.id} #${seed} 칸${i}: ${f.answer} vs ${want[i]}`);assert.equal(grade(f,f.answer),'correct')});
   seen.add(g.prompt)}
  assert.ok(seen.size>=30,`${t.id} 변형이 너무 적음(${seen.size})`);
  assert.equal(JSON.stringify(generate(t.id,77)),JSON.stringify(generate(t.id,77)));
 }
 // 문제은행 유형·복습·실험 → 변형 유형 연결
 for(const q of bankQuestions){const ts=TOPIC_TYPES[q.unit+'|'+q.topic];assert.ok(ts&&ts.length,`${q.id} ${q.topic} 연결 없음`);ts.forEach(id=>assert.ok(byId[id]))}
 for(const q of questions)assert.ok(ITEM_TYPES[q.id]?.every(id=>byId[id]),q.id);
 for(const l of labs)assert.ok(ITEM_TYPES['lab-'+l.id]?.every(id=>byId[id]),l.id);
 // 준비도·예상 점수
 const items=[...bankQuestions.filter(q=>q.unit!=='conics').map(q=>({id:q.id,unit:q.unit,stage:q.stage})),...labs.filter(l=>l.unit!=='conics').map(l=>({id:'lab-'+l.id,unit:l.unit,stage:'실험'}))];
 assert.equal(items.length,150);
 let r=compute({items});assert.equal(r.prediction,null);assert.equal(r.need.total,15);assert.equal(r.units.space.mastery,0);
 const all=(fn)=>Object.fromEntries(items.map((i,k)=>[i.id,fn(i,k)]));
 r=compute({items,grades:all(()=>({tries:1,solved:true}))});assert.ok(r.prediction.low>=90&&r.prediction.high===100,JSON.stringify(r.prediction));assert.equal(r.level,'탄탄해요');near(r.units.space.mastery,1);
 r=compute({items,grades:all(()=>({tries:1,solved:false}))});assert.ok(r.prediction.high<=15,JSON.stringify(r.prediction));
 // 15문항 이상이어도 한 단원이 4문항 미만이면 예측하지 않는다
 const sp=items.filter(i=>i.unit==='space').slice(0,14),ve=items.filter(i=>i.unit==='vectors').slice(0,3);
 r=compute({items,grades:Object.fromEntries([...sp,...ve].map(i=>[i.id,{tries:1,solved:true}]))});assert.equal(r.prediction,null);assert.equal(r.need.perUnit.vectors,1);
 // 남은 오답은 맞혔어도 0.5, 졸업은 1, 여러 번 만에 맞히면 0.8
 assert.equal(credit('x',{x:{tries:1,solved:true}},{x:{status:'open'}}),.5);assert.equal(credit('x',{x:{tries:3,solved:false}},{x:{status:'graduated'}}),1);assert.equal(credit('x',{x:{tries:2,solved:true}},{}),.8);assert.equal(credit('x',{},{}),null);assert.equal(credit('x',{},{x:{status:'open'}}),0);
 // 범위: 푼 문제가 많을수록 좁아지고, 항상 0~100 안
 const half=n=>{const pick=items.filter((_,k)=>k%Math.ceil(items.length/n)===0);const g=Object.fromEntries(pick.map((i,k)=>[i.id,{tries:1,solved:k%3!==0}]));const x=compute({items,grades:g});return x.prediction?x.prediction.high-x.prediction.low:null};
 const w16=half(16),w48=half(items.length);assert.ok(w16!==null&&w48!==null&&w48<w16,`${w16} ${w48}`);
 for(let s=0;s<200;s++){const g=all((i,k)=>Math.random()<.6?{tries:1+(k%3),solved:Math.random()<.7}:undefined);for(const k in g)if(!g[k])delete g[k];const x=compute({items,grades:g});if(x.prediction){assert.ok(x.prediction.low>=0&&x.prediction.high<=100&&x.prediction.low<=x.prediction.mid&&x.prediction.mid<=x.prediction.high)}}
 return count;
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
const base='http://127.0.0.1:4175/dist/';
export async function verifyExamUI(b){
 const ctx=await b.newContext({viewport:{width:1280,height:900}});const tab=await ctx.newPage();const errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(base+'index.html#review');await tab.waitForFunction(()=>window.examReady);assert.match(await tab.locator('.er-score').textContent(),/15문항 더 풀면/);assert.equal(await tab.locator('.er-gauge').count(),2);assert.equal(await tab.locator('#review-path').count(),0);assert.ok(await tab.locator('#check').count(),'자기 점검은 시험 대비에 남는다');
 await tab.evaluate(()=>{const items=JSON.parse(document.querySelector('#exam-ready-data').textContent).items,sp=items.filter(i=>i.unit==='space').map(i=>i.id),ve=items.filter(i=>i.unit==='vectors').map(i=>i.id);const g={};sp.slice(0,10).forEach(id=>g[id]={tries:1,solved:true});ve.slice(0,10).forEach((id,k)=>g[id]={tries:1,solved:k%2===0});localStorage.setItem('geometry-bank-grade-v1',JSON.stringify(g));localStorage.setItem('geometry-mistakes-v1',JSON.stringify({'b-v03':{id:'b-v03',status:'open',reason:'calc',lastWrong:'2026-11-26',wrongCount:1},'2-06':{id:'2-06',status:'open',reason:'',lastWrong:'2026-11-26',wrongCount:1}}))});
 await tab.reload();await tab.waitForFunction(()=>window.examReady?.prediction);const p=await tab.evaluate(()=>window.examReady.prediction);assert.match(await tab.locator('.er-score').textContent(),new RegExp(`준비도 ${p.low}~${p.high}%`));assert.ok(!/예상 (기말고사 )?점수/.test(await tab.locator('#review').textContent()));assert.equal(await tab.locator('.er-steps li.now').count(),1);
 assert.equal(await tab.locator('.er-type').count(),2);{const c=await tab.locator('.er-type .er-primary').first().evaluate(e=>{const s=getComputedStyle(e);return [s.color,s.backgroundColor]});assert.notEqual(c[0],c[1],'변형 문제 버튼 글자와 배경색이 같으면 안 보인다');assert.equal(c[1],'rgb(44, 84, 70)')}const links=await tab.locator('.er-type .er-primary').evaluateAll(a=>a.map(x=>x.getAttribute('href')));assert.deepEqual(links.sort(),['drill.html?type=line-plane','drill.html?type=vec-perp']);
 for(const w of [390,320]){await tab.setViewportSize({width:w,height:800});assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))}
 await tab.setViewportSize({width:1280,height:900});await tab.locator('#review').screenshot({path:'output/qa/exam-ready.png'});
 // 시험 범위 설정: 기본은 선생님 범위, 이차곡선(타원·접선)만 고르면 그 범위로 바뀌고 저장·되돌리기가 된다
 assert.match(await tab.locator('.er-scope').textContent(),/선생님이 정한 범위/);const before=await tab.evaluate(()=>window.examReady.items);
 await tab.locator('#er-scope-toggle').click();const f=tab.locator('#er-scope-form');await f.locator('input[name=name]').fill('1학기 중간고사');
 for(const u of ['space','vectors'])await f.locator(`input[name=unit][value=${u}]`).uncheck();await f.locator('input[name=unit][value=conics]').check();
 for(const t of ['parabola','hyperbola'])await f.locator(`input[name=sub-conics][value="${t}"]`).uncheck();await f.getByRole('button',{name:'이 범위로 저장'}).click();
 await tab.waitForFunction(()=>window.examReady.scope.custom);let sc=await tab.evaluate(()=>window.examReady);assert.deepEqual(sc.scope.units,{conics:['ellipse','conic-tangent']});assert.equal(sc.scope.name,'1학기 중간고사');assert.ok(sc.items<before&&sc.items>0);
 assert.equal(await tab.locator('.er-gauge').count(),1);assert.match(await tab.locator('.er-gauge').textContent(),/이차곡선/);assert.match(await tab.locator('.er-scope').textContent(),/1학기 중간고사.*이차곡선\(타원, 이차곡선의 접선의 방정식\)/s);
 await tab.reload();await tab.waitForFunction(()=>window.examReady);assert.equal(await tab.evaluate(()=>window.examReady.scope.name),'1학기 중간고사');
 for(const w of [390,320]){await tab.setViewportSize({width:w,height:800});await tab.locator('#er-scope-toggle').click();assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'scope '+w);await tab.locator('#er-scope-toggle').click()}
 await tab.setViewportSize({width:1280,height:900});await tab.locator('#er-scope-toggle').click();await tab.getByRole('button',{name:'선생님이 정한 범위로 되돌리기'}).click();await tab.waitForFunction(()=>!window.examReady.scope.custom);assert.equal(await tab.locator('.er-gauge').count(),2);assert.equal(await tab.evaluate(()=>window.examReady.items),before);
 // 변형 문제 연습: 같은 번호는 같은 문제, 정답 입력 → 연속 정답, 오답 → 초기화, 3연속 → 완료
 await tab.goto(base+'drill.html?type=vec-perp&seed=42');await tab.waitForFunction(()=>window.renderedDrill);const first=await tab.locator('.drill-prompt').textContent();await tab.reload();await tab.waitForFunction(()=>window.renderedDrill);assert.equal(await tab.locator('.drill-prompt').textContent(),first);assert.equal(await tab.locator('.katex-error').count(),0);
 const solve=async(right)=>{const fields=await tab.evaluate(()=>window.renderedDrill.fields);for(const [i,f] of fields.entries()){if(f.type==='choice')await tab.locator(`input[name=f${i}][value="${right?f.answer:(f.answer+1)%f.options.length}"]`).check();else await tab.locator(`input[name=f${i}]`).fill(right?f.answer:'12345')}await tab.locator('.drill-form button[type=submit]').click()};
 await solve(true);await tab.locator('.check-result').filter({hasText:'맞았어요'}).waitFor();assert.match(await tab.locator('#drill-stats').textContent(),/연속 정답 1/);
 await tab.locator('#drill-next').click();await solve(false);await tab.locator('.check-result').filter({hasText:'다시 확인'}).waitFor();assert.match(await tab.locator('#drill-stats').textContent(),/연속 정답 0/);
 for(let k=0;k<3;k++){await tab.locator('#drill-next').click();await solve(true);await tab.locator('.check-result').filter({hasText:'맞았어요'}).waitFor()}assert.match(await tab.locator('#drill-stats').textContent(),/연습 완료/);
 await tab.locator('#drill-type').selectOption('skew');await tab.waitForFunction(()=>window.renderedDrill.type==='skew');await solve(true);await tab.locator('.check-result').filter({hasText:'맞았어요'}).waitFor();
 for(const t of ['dist','sphere-eq','projection','line-foot','min-length','vec-dotdef']){await tab.goto(base+`drill.html?type=${t}&seed=9`);await tab.waitForFunction(()=>window.renderedDrill);assert.equal(await tab.locator('.katex-error').count(),0);await solve(true);await tab.locator('.check-result').filter({hasText:'맞았어요'}).waitFor()}
 for(const w of [390,320]){await tab.setViewportSize({width:w,height:800});assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))}
 await tab.goto(base+'index.html#review');await tab.waitForFunction(()=>window.examReady);assert.match(await tab.locator('.er-type',{hasText:'수직 조건'}).textContent(),/완료/);
 assert.deepEqual(errors,[]);await ctx.close();
 await verifyTimedUI(b);
}
// 시간 제한 실전 연습: 난이도별 제한 시간, 시간 종료 자동 제출, 그만하기, 답+풀이 자기 채점 점수, 기록 저장
async function verifyTimedUI(b){
 const ctx=await b.newContext({viewport:{width:1280,height:900}});const tab=await ctx.newPage();const errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.clock.install();await tab.goto(base+'index.html#review');await tab.waitForFunction(()=>window.examReady);assert.equal(await tab.locator('.tp-cta a[href="timed.html"]').count(),1);
 await tab.goto(base+'timed.html');await tab.waitForFunction(()=>window.timedState?.phase==='setup');
 await tab.locator('input[name=n][value="5"]').check();await tab.locator('input[name=speed][value="fast"]').check();await tab.waitForFunction(()=>window.timedState.speed==='fast');
 await tab.locator('#tp-start').click();await tab.waitForFunction(()=>window.timedState.phase==='run');
 let st=await tab.evaluate(()=>window.timedState);const data=await tab.evaluate(()=>JSON.parse(document.getElementById('timed-data').textContent));
 const qs=st.ids.map(id=>data.questions.find(q=>q.id===id)),P={'기본':3,'적용':4,'도전':5};
 assert.equal(qs.length,5);assert.deepEqual(qs.map(q=>q.stage),['기본','기본','적용','적용','도전']);
 // 범위: 기본 범위(공간·벡터)만
 assert.ok(qs.every(q=>['space','vectors'].includes(q.unit)));
 // 제한 시간 = 권장 시간(기본 4·적용 6·도전 8분) × 0.5
 assert.deepEqual(st.limits,qs.map(q=>Math.max(60,Math.round(q.minutes*60*.5/15)*15)));assert.deepEqual(st.limits,[120,120,180,180,240]);
 // 1번: 모든 칸 정답 + 풀이
 const q1=qs[0];for(const [j,c] of q1.checks.entries()){if(c.type==='choice')await tab.locator(`input[name=tf${j}][value="${c.answer}"]`).check();else await tab.locator('#tf'+j).fill(String(c.answer))}
 await tab.locator('#tp-work').fill('조건 정리 → 공식 → 계산 → 검산');await tab.clock.runFor(30000);await tab.locator('#tp-form button[type=submit]').click();
 await tab.waitForFunction(()=>window.timedState.index===1);
 // 2번: 아무것도 하지 않고 제한 시간이 지나면 자동 제출
 assert.match(await tab.locator('#tp-left').textContent(),/^2:00$/);await tab.clock.runFor(121000);await tab.waitForFunction(()=>window.timedState.index===2);
 // 3번에서 그만하기
 await tab.locator('#tp-quit').click();await tab.waitForFunction(()=>window.timedState.phase==='review');
 assert.equal(await tab.locator('.tp-rev').count(),5);assert.match(await tab.locator('.tp-rev').nth(1).textContent(),/시간 종료로 제출/);assert.match(await tab.locator('.tp-rev').nth(3).textContent(),/풀지 않음/);
 assert.equal(await tab.locator('.tp-rev').nth(0).locator('fieldset.tp-rubric[disabled]').count(),0);assert.equal(await tab.locator('.tp-rev').nth(1).locator('fieldset.tp-rubric[disabled]').count(),1);
 await tab.locator('.tp-rev').nth(0).locator('input[data-r]').nth(0).check();await tab.locator('.tp-rev').nth(0).locator('input[data-r]').nth(1).check();await tab.locator('.tp-rev').nth(0).locator('input[data-r]').nth(2).check();
 await tab.locator('#tp-score').click();await tab.waitForFunction(()=>window.timedState.phase==='result');
 const tot=qs.reduce((s,q)=>s+P[q.stage],0),p1=P[q1.stage];const want={score:Math.round((p1*.6+p1*.4*3/4)/tot*100),ans:Math.round(p1*.6/tot*100),write:Math.round(p1*.4*3/4/tot*100)};
 st=await tab.evaluate(()=>window.timedState);assert.equal(st.result.score,want.score);assert.equal(st.result.ans,want.ans);assert.equal(st.result.write,want.write);assert.equal(st.result.inTime,2);assert.equal(st.result.n,5);
 assert.match(await tab.locator('.tp-result').textContent(),new RegExp(want.score+'점'));
 const saved=await tab.evaluate(()=>({g:JSON.parse(localStorage.getItem('geometry-bank-grade-v1')||'{}'),h:JSON.parse(localStorage.getItem('geometry-timed-v1')||'{}'),b:window.GeometryBackup.describe(window.GeometryBackup.snapshot().data)}));
 assert.equal(saved.g[q1.id].solved,true);assert.equal(Object.keys(saved.h).length,1);assert.ok(saved.b.some(x=>x.startsWith('시간 제한 연습 기록 1')));
 await tab.locator('#tp-again').click();await tab.waitForFunction(()=>window.timedState.phase==='setup');assert.match(await tab.locator('.tp-hist').textContent(),new RegExp(want.score+'점'));
 for(const w of [390,320]){await tab.setViewportSize({width:w,height:800});assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'timed '+w)}
 assert.deepEqual(errors,[]);await ctx.close();
}
// 출력: 동형 문제 학습지(단원·문항 수·답지·같은 번호 재현·내 오답 유형·인쇄 화면)
export async function verifyWorksheetUI(b){
 const ctx=await b.newContext({viewport:{width:1280,height:900}});const tab=await ctx.newPage();const errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(base+'index.html#downloads');assert.equal(await tab.locator('#downloads a[href="worksheet.html"]').count(),1);assert.equal(await tab.locator('#downloads a[href="mistakes.html#m-print"]').count(),1);assert.equal(await tab.locator('#downloads a[href$=".pdf"]').count(),0,'차시 PDF 목록은 뺐다');
 await tab.goto(base+'worksheet.html');assert.equal(await tab.locator('input[value=mistakes]').isDisabled(),true,'오답이 없으면 내 오답 유형 선택 불가');
 await tab.locator('input[name=unit][value=space]').uncheck();await tab.locator('input[name=unit][value=vectors]').uncheck();await tab.locator('select[name=n]').selectOption('6');await tab.getByRole('button',{name:'학습지 만들기'}).click();
 await tab.waitForFunction(()=>window.renderedWorksheet);const w=await tab.evaluate(()=>window.renderedWorksheet);assert.equal(w.n,6);assert.equal(await tab.locator('.ws-q').count(),6);assert.equal(await tab.locator('.ws-answers li').count(),6);assert.equal(await tab.locator('.ws-sheet .katex-error').count(),0);
 const {TYPES}=await import('../public/drill/generators.js');const conic=new Set(TYPES.filter(t=>t.unit==='conics').map(t=>t.id));assert.ok(w.types.every(t=>conic.has(t)),'고른 단원 유형만');assert.equal(await tab.locator('#ws-print').isDisabled(),false);
 const text=await tab.locator('.ws-list').textContent();await tab.goto(base+`worksheet.html?seed=${w.seed}&n=6&u=conics`);await tab.waitForFunction(()=>window.renderedWorksheet);assert.equal(await tab.locator('.ws-list').textContent(),text,'같은 학습지 번호는 같은 문제');
 await tab.emulateMedia({media:'print'});assert.equal(await tab.locator('.ws-setup').first().isVisible(),false);assert.equal(await tab.locator('.platform-header').isVisible(),false);assert.equal(await tab.locator('.ws-answers').evaluate(e=>getComputedStyle(e).breakBefore),'page');await tab.emulateMedia({media:'screen'});
 // 오답노트에 남은 유형으로 만들기
 await tab.evaluate(()=>localStorage.setItem('geometry-mistakes-v1',JSON.stringify({'b-c03':{id:'b-c03',status:'open',reason:'calc',lastWrong:'2026-12-01',wrongCount:1}})));await tab.goto(base+'worksheet.html');
 assert.match(await tab.locator('#ws-mistake-note').textContent(),/남은 유형 1개/);await tab.locator('input[value=mistakes]').check();assert.equal(await tab.locator('.ws-units').isVisible(),false);await tab.locator('select[name=n]').selectOption('4');await tab.getByRole('button',{name:'학습지 만들기'}).click();
 await tab.waitForFunction(()=>window.renderedWorksheet);assert.deepEqual([...new Set(await tab.evaluate(()=>window.renderedWorksheet.types))],['hyperbola-asym']);
 for(const width of [390,320]){await tab.setViewportSize({width,height:800});assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'worksheet '+width)}
 assert.deepEqual(errors,[]);await ctx.close();
}
// 오류·빈 상태: 404 화면, 예전 차시 링크 안내, 인터넷 연결 끊김 안내
export async function verifyStatesUI(b){
 const ctx=await b.newContext({viewport:{width:1280,height:900}});const tab=await ctx.newPage();const errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await tab.goto(base+'404.html');assert.match(await tab.locator('h1').textContent(),/이 공간에 없어요/);assert.equal(await tab.locator('.nf-links a').count(),4);
 assert.equal(await tab.evaluate(()=>document.baseURI.endsWith('/dist/')),true,'첫 폴더를 기준으로 링크');await tab.locator('.nf-links a[href="bank.html"]').click();await tab.waitForURL(/\/dist\/bank\.html$/);
 await tab.goto(base+'index.html#q-1-01');await tab.waitForURL(/review-1-01\.html$/);await tab.goto(base+'index.html#lesson-3');await tab.waitForURL(/bank\.html#archive-conics$/);await tab.goto(base+'index.html#review-path');await tab.waitForURL(/bank\.html#review-archive$/);
 await tab.goto(base+'mistakes.html');await ctx.setOffline(true);await tab.evaluate(()=>dispatchEvent(new Event('offline')));await tab.waitForSelector('.net-status[data-state=offline]');assert.match(await tab.locator('.net-status').textContent(),/채점·오답노트/);
 await ctx.setOffline(false);await tab.evaluate(()=>dispatchEvent(new Event('online')));await tab.waitForSelector('.net-status[data-state=online]');
 for(const width of [390,320]){await tab.setViewportSize({width,height:800});await tab.goto(base+'404.html');assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'404 '+width);await tab.evaluate(()=>dispatchEvent(new Event('offline')));assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'offline '+width)}
 assert.deepEqual(errors,[]);await ctx.close();
}
// 처음 온 학생 세 걸음 안내 · 분할 글꼴
export async function verifyStartGuideUI(b){
 const ctx=await b.newContext({viewport:{width:1280,height:900}});const tab=await ctx.newPage();const errors=[];tab.on('pageerror',e=>errors.push(e.message));const fonts=[];tab.on('request',r=>{if(/pretendard/i.test(r.url()))fonts.push(r.url())});
 await tab.goto(base+'index.html');await tab.waitForFunction(()=>window.startGuide);assert.equal(await tab.locator('#start-guide').isVisible(),true);assert.equal(await tab.locator('#start-guide .is-done').count(),0);
 assert.ok(await tab.evaluate(()=>document.fonts.check('16px "Pretendard Variable"','가')),'Pretendard 글꼴');assert.ok(fonts.every(u=>!u.endsWith('PretendardVariable.woff2')),'2MB 한 파일 대신 분할 글꼴');assert.ok(fonts.some(u=>/subset/.test(u)));
 await tab.evaluate(()=>{const g={};['b-c01','b-c02','b-c03','b-c04','b-c05'].forEach(id=>g[id]={tries:1,solved:true,inputs:['1'],at:Date.now()});localStorage.setItem('geometry-bank-grade-v1',JSON.stringify(g));localStorage.setItem('geometry-exam-scope-v2',JSON.stringify({name:'2학기 기말',units:'all'}))});
 await tab.goto(base+'mistakes.html');await tab.goto(base+'index.html');await tab.waitForFunction(()=>window.startGuide);assert.equal(await tab.locator('#start-guide .is-done').count(),3);assert.equal(await tab.locator('.sg-finish').isVisible(),true);
 for(const width of [390,320]){await tab.setViewportSize({width,height:800});assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'start guide '+width)}
 await tab.locator('[data-sg-close]').click();assert.equal(await tab.locator('#start-guide').isVisible(),false);await tab.reload();await tab.waitForTimeout(300);assert.equal(await tab.locator('#start-guide').isVisible(),false,'닫으면 다시 안 나옴');
 assert.deepEqual(errors,[]);await ctx.close();
}
