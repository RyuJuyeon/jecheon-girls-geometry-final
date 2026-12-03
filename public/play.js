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
