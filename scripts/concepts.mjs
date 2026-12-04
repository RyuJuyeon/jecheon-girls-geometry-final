import fs from 'node:fs/promises';
import {head,esc,rich} from './render.mjs';
import {platformHeader} from './platform.mjs';
import {conceptUnits} from '../content/concepts.mjs';
import {labs} from '../content/labs.mjs';
import {bankQuestions} from '../content/bank.mjs';
const header=()=>platformHeader().replace(/href="#([^"]+)"/g,(_,id)=>`href="${id==='bank'?'bank.html':id==='mistakes'?'mistakes.html':'index.html#'+id}"`);
const labTitle=id=>labs.find(l=>l.id===id)?.title;
export function conceptCount(unit,topic){return bankQuestions.filter(q=>q.unit===unit&&q.topic===topic).length}
function links(u,s){return [...s.labs.map(id=>`<a class="concept-link lab" href="lab-${id}.html">실험 · ${esc(labTitle(id))}</a>`),
  ...s.topics.map(t=>`<a class="concept-link bank" href="bank.html?unit=${u.id}&amp;search=${encodeURIComponent(t)}">문제은행 · ${esc(t)} ${conceptCount(u.id,t)}문항</a>`),...(u.id==='conics'?[]:['<a class="concept-link drill" href="drill.html">변형 문제 연습</a>'])].join('')}
function body(u,s){return `<ul class="concept-points">${s.points.map(p=>`<li>${rich(p)}</li>`).join('')}</ul>
${s.formulas.length?`<div class="concept-formulas"><p class="concept-label">꼭 기억할 식</p><ul>${s.formulas.map(f=>`<li>${rich(f)}</li>`).join('')}</ul></div>`:''}
${s.after?`<p class="concept-after">${rich(s.after)}</p>`:''}
<div class="concept-pitfalls"><p class="concept-label">자주 하는 실수</p><ul>${s.pitfalls.map(p=>`<li>${rich(p)}</li>`).join('')}</ul></div>
<nav class="concept-links" aria-label="${esc(s.title)} 이어서 학습하기">${links(u,s)}</nav>`}
function section(u,s,i){
 return `<section class="concept-card" id="${u.id}-${s.id}" aria-labelledby="${u.id}-${s.id}-title"><p class="concept-num">${String(i+1).padStart(2,'0')}</p><h2 id="${u.id}-${s.id}-title">${esc(s.title)}</h2>
${body(u,s)}</section>`;
}
// 메인 페이지용: 주제를 누르면 펼쳐지는 개념 정리
export function conceptAccordion(unitId){const u=conceptUnits.find(x=>x.id===unitId);
 return `<section class="concept-acc" id="acc-${u.id}" aria-labelledby="acc-${u.id}-title"><div class="concept-acc-head"><h3 id="acc-${u.id}-title">${esc(u.title)} 핵심 개념</h3><p>주제를 누르면 열려요. 다시 누르면 닫혀요.</p></div>
${u.sections.map((s,i)=>`<details class="concept-item" id="acc-${u.id}-${s.id}"><summary><span class="concept-num">${String(i+1).padStart(2,'0')}</span><span class="concept-item-title">${esc(s.title)}</span></summary><div class="concept-item-body">${body(u,s)}</div></details>`).join('')}
<p class="concept-acc-foot"><a href="concept-${u.id}.html">한 페이지로 모아 보기 · 인쇄</a><button type="button" class="small-button" data-acc-toggle="${u.id}">모두 펼치기</button></p></section>`}
export async function buildConcepts(){
 for(const u of conceptUnits){
  const others=conceptUnits.filter(x=>x.id!==u.id);
  const html=head(`${u.title} 핵심 개념 정리 | 공간을 읽는 기하 2.0`,'<link rel="stylesheet" href="platform.css"><link rel="stylesheet" href="bank.css"><link rel="stylesheet" href="concepts.css">')
  +`<body><a class="skip" href="#main">본문으로 건너뛰기</a>${header()}<main id="main" class="section-wrap concept-page" data-concept-unit="${u.id}">
<p class="eyebrow">CONCEPTS · 기하 ${{conics:1,space:2,vectors:3}[u.id]}단원</p><h1>${esc(u.title)}<br><em>핵심 개념 정리</em></h1><p class="lead">${esc(u.lead)} 한 번 훑어보고, 헷갈리는 곳은 바로 실험이나 문제로 이어서 확인하세요.</p>
<div class="concept-tools"><button type="button" class="small-button" data-print>인쇄하거나 PDF로 저장</button>${others.map(o=>`<a class="small-button" href="concept-${o.id}.html">${esc(o.title)} 정리 보기</a>`).join('')}<a class="small-button" href="index.html#concepts">단원 안내로</a></div>
<nav class="concept-toc" aria-label="${esc(u.title)} 목차"><ol>${u.sections.map(s=>`<li><a href="#${u.id}-${s.id}">${esc(s.title)}</a></li>`).join('')}</ol></nav>
${u.sections.map((s,i)=>section(u,s,i)).join('\n')}
<p class="work-help concept-note">이 정리는 교육과정 내용을 이 사이트에서 새로 쓴 것입니다. 교과서마다 표현과 순서가 조금 다를 수 있어요.</p></main>
<footer><b>공간을 읽는 기하 2.0</b><span>창작 학습 자료 · 개인정보 수집 없음</span><span class="credit">만든 사람 · 제천여고 류주연</span><a href="index.html">메인으로</a></footer><script src="bank.js" defer></script><script>document.querySelector('[data-print]')?.addEventListener('click',()=>print())</script></body></html>`;
  await fs.writeFile(`dist/concept-${u.id}.html`,html);
 }
}
