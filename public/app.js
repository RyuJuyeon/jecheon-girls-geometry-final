// 예전 링크(차시 블록 시절의 #q-1-01, #lesson-1, #review-path)는 옮긴 곳으로 안내한다.
(()=>{const h=decodeURIComponent(location.hash||'');let m;
 if((m=h.match(/^#q-(\d-\d\d)$/)))location.replace(`review-${m[1]}.html`);
 else if((m=h.match(/^#lesson-([123])$/)))location.replace(`bank.html#archive-${({1:'space',2:'vectors',3:'conics'})[m[1]]}`);
 else if(h==='#review-path')location.replace('bank.html#review-archive');})();
'use strict';
const key='jecheon-geometry-v1';let saved={};
try{saved=JSON.parse(localStorage.getItem(key)||'{}');if(!saved||typeof saved!=='object')saved={};}catch{saved={};}
function progress(){const out=document.querySelector('#check-progress');if(!out)return;const boxes=[...document.querySelectorAll('#check [data-save]')];out.textContent=`설명할 수 있는 개념 ${boxes.filter(x=>x.checked).length} / ${boxes.length}`}
document.querySelectorAll('[data-save]').forEach(input=>{input.checked=saved[input.dataset.save]===true;input.addEventListener('change',()=>{saved[input.dataset.save]=input.checked;try{localStorage.setItem(key,JSON.stringify(saved))}catch{document.querySelector('#storage-note').textContent='이 브라우저에서는 저장할 수 없습니다. 현재 화면에서만 체크가 유지됩니다.'}progress()})});
document.querySelector('#reset')?.addEventListener('click',()=>{if(!confirm('이 기기의 완료 체크와 자기 점검을 모두 초기화할까요? 손풀이 필기는 유지됩니다.'))return;saved={};try{localStorage.removeItem(key)}catch{}document.querySelectorAll('[data-save]').forEach(x=>x.checked=false);progress()});
document.querySelector('#print')?.addEventListener('click',()=>window.print());progress();


// JavaScript가 없는 환경에서도 메뉴 링크를 표시합니다.
document.documentElement.classList.add('js');
const menuToggle=document.querySelector('.menu-toggle');
const platformNav=document.querySelector('#platform-nav');
if(menuToggle)menuToggle.dataset.bound='1';
menuToggle?.addEventListener('click',()=>{const open=menuToggle.getAttribute('aria-expanded')!=='true';menuToggle.setAttribute('aria-expanded',String(open));platformNav.classList.toggle('is-open',open)});
platformNav?.addEventListener('click',event=>{if(event.target.closest('a')){menuToggle.setAttribute('aria-expanded','false');platformNav.classList.remove('is-open')}});
platformNav?.addEventListener('keydown',event=>{if(event.key==='Escape'){menuToggle.setAttribute('aria-expanded','false');platformNav.classList.remove('is-open');menuToggle.focus()}});

// 처음 온 학생을 위한 세 걸음 안내: 기록을 보고 완료 표시, 닫으면 다시 나오지 않는다.
(()=>{const box=document.getElementById('start-guide');if(!box)return;
 const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
 const state=read('geometry-onboard-v1')||{};if(state.closed)return;
 const grades=read('geometry-bank-grade-v1')||{},solved=Object.keys(grades).length;
 const done={scope:!!localStorage.getItem('geometry-exam-scope-v2'),solve:solved>=5,mistakes:!!state.mistakes};
 for(const [k,v] of Object.entries(done)){const li=box.querySelector(`[data-sg="${k}"]`);li.classList.toggle('is-done',v);if(v)li.querySelector('a').setAttribute('aria-label',li.querySelector('b').textContent+' (완료)')}
 const c=box.querySelector('.sg-count');if(c)c.textContent=solved?`(지금 ${Math.min(solved,5)}/5)`:'';
 const all=Object.values(done).every(Boolean);box.querySelector('.sg-finish').hidden=!all;
 box.hidden=false;window.startGuide={...done,all};
 box.querySelector('[data-sg-close]').addEventListener('click',()=>{try{localStorage.setItem('geometry-onboard-v1',JSON.stringify({...state,closed:true}))}catch{}box.hidden=true});
})();
