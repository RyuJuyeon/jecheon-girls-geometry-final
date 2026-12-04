// 동형 문제 학습지 만들기. 문제는 브라우저에서 생성하며 아무것도 서버로 보내지 않는다.
import {TYPES,byId,generate,TOPIC_TYPES,ITEM_TYPES} from './drill/generators.js';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const K=()=>window.katex;
const math=s=>String(s).split(/(\$[^$]+\$)/g).map(x=>x.startsWith('$')&&x.length>2?(K()?K().renderToString(x.slice(1,-1),{throwOnError:false}):esc(x.slice(1,-1))):esc(x)).join('');
const UNIT={conics:'이차곡선',space:'공간도형과 공간좌표',vectors:'벡터'};
const bank=(()=>{try{return JSON.parse($('#ws-bank').textContent)}catch{return []}})();
const load=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'{}');return v&&typeof v==='object'?v:{}}catch{return {}}};
// 오답노트에 남은(졸업 전) 문제의 유형
function mistakeTypes(){const m=load('geometry-mistakes-v1'),out=new Set();for(const [id,e] of Object.entries(m)){if(!e||e.status!=='open')continue;const b=bank.find(q=>q.id===id);for(const t of (b?TOPIC_TYPES[b.unit+'|'+b.topic]:ITEM_TYPES[id])||[])if(byId[t])out.add(t)}return [...out]}
// 같은 seed면 같은 학습지
function rng(seed){let a=seed>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function makeSheet({types,n,seed}){const r=rng(seed),pool=[...types].sort(()=>r()-.5),out=[];for(let i=0;i<n;i++){const t=pool[i%pool.length];out.push(generate(t,Math.floor(r()*1e9)+1))}return out}
const form=$('#ws-form'),sheet=$('#ws-sheet'),status=$('#ws-status'),print=$('#ws-print');
function scope(){const from=form.elements.from.value;if(from==='mistakes')return mistakeTypes();const units=[...form.querySelectorAll('[name=unit]:checked')].map(x=>x.value);return TYPES.filter(t=>units.includes(t.unit)).map(t=>t.id)}
function note(){const m=mistakeTypes();$('#ws-mistake-note').textContent=m.length?`오답노트에 남은 유형 ${m.length}개: ${m.map(t=>byId[t].title).join(', ')}`:'오답노트에 변형 문제가 있는 유형이 아직 없어요. 단원을 골라 만들어 보세요.';form.querySelector('[value=mistakes]').disabled=!m.length;form.querySelector('.ws-units').hidden=form.elements.from.value==='mistakes'}
function render(seed){
 const types=scope();if(!types.length){status.textContent='범위를 하나 이상 골라 주세요.';sheet.innerHTML='';print.disabled=true;return}
 const n=Number(form.elements.n.value),qs=makeSheet({types,n,seed}),answers=form.elements.answers.checked;
 const units=[...new Set(qs.map(q=>UNIT[q.unit]))].join(' · ');
 const ans=q=>q.fields.map(f=>`${math(f.label)}: <b>${f.type==='choice'?esc(f.options[f.answer]):esc(f.answer)}</b>`).join(' / ');
 sheet.innerHTML=`<div class="ws-head"><h2>기하 동형 문제 학습지</h2><p class="ws-meta">${esc(units)} · ${n}문항 · 학습지 번호 ${seed}</p><p class="ws-who">학년 ____ 반 ____ 번호 ____ 이름 __________</p></div>
<ol class="ws-list">${qs.map(q=>`<li class="ws-q"><p class="ws-type">${esc(UNIT[q.unit])} · ${esc(q.title)}</p><p>${math(q.prompt)}</p><p class="ws-blanks">${q.fields.map(f=>`${math(f.label)} <span class="ws-line"></span>`).join(' ')}</p><div class="ws-space" aria-hidden="true"></div></li>`).join('')}</ol>
${answers?`<section class="ws-answers"><h2>답지 · 학습지 번호 ${seed}</h2><ol>${qs.map(q=>`<li><p>${ans(q)}</p><p class="ws-sol">${math(q.solution)}</p></li>`).join('')}</ol></section>`:''}`;
 print.disabled=false;status.textContent=`학습지 번호 ${seed}로 ${n}문항을 만들었어요. 같은 번호를 주소에 넣으면 같은 학습지가 다시 나와요.`;
 const url=new URL(location.href);url.searchParams.set('seed',seed);url.searchParams.set('n',n);if(form.elements.from.value==='mistakes'){url.searchParams.set('from','mistakes');url.searchParams.delete('u')}else{url.searchParams.delete('from');url.searchParams.set('u',[...form.querySelectorAll('[name=unit]:checked')].map(x=>x.value).join(','))}try{history.replaceState(null,'',url)}catch{}
 window.renderedWorksheet={seed,n,types:qs.map(q=>q.type),answers};
}
form.addEventListener('change',note);
form.addEventListener('submit',e=>{e.preventDefault();render(Math.floor(Math.random()*9e5)+1e5)});
print.addEventListener('click',()=>window.print());
note();
{const p=new URLSearchParams(location.search),s=Number(p.get('seed'));if(p.has('u')){const u=p.get('u').split(',');form.querySelectorAll('[name=unit]').forEach(x=>x.checked=u.includes(x.value))}if(p.get('from')==='mistakes'&&!form.querySelector('[value=mistakes]').disabled){form.querySelector('[value=mistakes]').checked=true;note()}if([4,6,8,12].includes(Number(p.get('n'))))form.elements.n.value=p.get('n');if(s>0){const go=()=>render(s);window.katex?go():window.addEventListener('load',go)}}
