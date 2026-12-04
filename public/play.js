'use strict';
// 기하 놀이터: 날짜에 따라 오늘의 이야기, 주차에 따라 이번 주 퍼즐을 보여 준다. 기록은 저장하지 않는다.
(function(){
 const stories=[...document.querySelectorAll('[data-story]')],puzzles=[...document.querySelectorAll('[data-puzzle]')];
 const count=document.querySelector('.story-count');
 const today=new Date(),start=new Date(today.getFullYear(),0,1);
 const day=Math.floor((today-start)/864e5);
 let current=stories.length?day%stories.length:0;
 function show(i){stories.forEach((s,k)=>{s.hidden=k!==i});if(count)count.textContent=`${i+1} / ${stories.length}`;current=i}
 if(stories.length){show(current);document.querySelector('[data-story-next]')?.addEventListener('click',()=>show((current+1)%stories.length))}
 if(puzzles.length){
  const monday=new Date(today);monday.setDate(today.getDate()-((today.getDay()+6)%7));
  const week=Math.floor((monday-new Date(2026,0,5))/(7*864e5));
  const p=((week%puzzles.length)+puzzles.length)%puzzles.length;
  puzzles.forEach((x,k)=>{x.hidden=k!==p});
 }
 window.geometryPlay={story:()=>current};
})();
// 개념 묶음: "핵심 개념 펼쳐 보기"는 해당 단원의 첫 주제를 열고, "모두 펼치기/접기"는 전체를 여닫는다.
(function(){
 document.querySelectorAll('[data-acc-open]').forEach(a=>a.addEventListener('click',()=>{const box=document.getElementById('acc-'+a.dataset.accOpen);const first=box?.querySelector('details');if(first)first.open=true}));
 document.querySelectorAll('[data-acc-toggle]').forEach(b=>{const box=document.getElementById('acc-'+b.dataset.accToggle);const items=()=>[...box.querySelectorAll('details')];
  const label=()=>{b.textContent=items().every(d=>d.open)?'모두 접기':'모두 펼치기'};
  b.addEventListener('click',()=>{const open=!items().every(d=>d.open);items().forEach(d=>{d.open=open});label()});
  box.addEventListener('toggle',label,true);label()});
})();
