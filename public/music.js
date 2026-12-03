'use strict';
// 잔잔한 배경 음악: 음원 파일 없이 Web Audio로 오음계 음을 그때그때 골라 연주한다.
// 처음에는 꺼져 있고, 사용자가 누를 때만 소리가 난다. 네트워크 요청과 저장은 하지 않는다.
(function(){
 const buttons=[...document.querySelectorAll('[data-music]')];
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!buttons.length)return;
 if(!AC){buttons.forEach(b=>{b.hidden=true});return}
 buttons.forEach(b=>{b.hidden=false});
 const volumeInput=document.querySelector('[data-music-volume]');
 let ctx=null,master=null,bus=null,playing=false,timer=0,nextNote=0,nextChord=0,chordIndex=0;
 const hz=m=>440*Math.pow(2,(m-69)/12);
 // C장조 진행 C - Am - F - G, 멜로디는 오음계(C D E G A)
 const chords=[[48,52,55],[45,48,52],[41,45,48],[43,47,50]];
 const melody=[60,62,64,67,69,72,74,76,79];
 const level=()=>((volumeInput?Number(volumeInput.value):45)/100)*0.32;
 function build(){
  ctx=new AC();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  bus=ctx.createGain();bus.gain.value=1;
  const dry=ctx.createGain();dry.gain.value=.75;bus.connect(dry);dry.connect(master);
  // 잔향: 두 개의 되먹임 지연과 저역 통과 필터
  for(const [time,fb] of [[.37,.42],[.53,.33]]){const d=ctx.createDelay(1);d.delayTime.value=time;const g=ctx.createGain();g.gain.value=fb;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;bus.connect(d);d.connect(lp);lp.connect(g);g.connect(d);const wet=ctx.createGain();wet.gain.value=.28;lp.connect(wet);wet.connect(master)}
 }
 function pluck(m,t,vel){
  for(const [type,mult,amp] of [['triangle',1,1],['sine',2,.35]]){
   const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz(m)*mult;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel*amp*.22,t+.015);g.gain.exponentialRampToValueAtTime(.0005,t+2.8);
   o.connect(g);g.connect(bus);o.start(t);o.stop(t+3)}
 }
 function pad(notes,t,len){
  for(const m of notes){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=hz(m);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+2.2);g.gain.setValueAtTime(.035,t+len-2.5);g.gain.linearRampToValueAtTime(0,t+len+.5);
   o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.6)}
 }
 function schedule(){
  const now=ctx.currentTime;
  while(nextChord<now+1.5){const c=chords[chordIndex%chords.length];pad(c,nextChord,8);pluck(c[0]-12,nextChord,.55);chordIndex++;nextChord+=8}
  while(nextNote<now+1.5){
   const c=chords[(chordIndex-1+chords.length)%chords.length].map(x=>x%12);
   const pool=melody.filter(m=>c.includes(m%12)||Math.random()<.35);
   const m=pool[Math.floor(Math.random()*pool.length)]||melody[0];
   pluck(m,nextNote,.45+Math.random()*.35);
   if(Math.random()<.18)pluck(m+(Math.random()<.5?-5:7),nextNote+.42,.3);
   nextNote+=[.9,1.2,1.2,1.6,1.8,2.4][Math.floor(Math.random()*6)];
  }
  timer=setTimeout(schedule,400);
 }
 function render(){buttons.forEach(b=>{b.setAttribute('aria-pressed',String(playing));const label=b.querySelector('.music-label')||b;label.textContent=playing?'잔잔한 음악 끄기':'잔잔한 음악 켜기'})}
 async function start(){
  if(!ctx)build();
  try{await ctx.resume()}catch{}
  const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(level(),t+1.5);
  nextNote=t+.3;nextChord=t+.1;playing=true;clearTimeout(timer);schedule();render();
 }
 function stop(){
  if(!ctx)return;const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(0,t+1);
  playing=false;clearTimeout(timer);setTimeout(()=>{if(!playing)ctx.suspend().catch(()=>{})},1200);render();
 }
 buttons.forEach(b=>b.addEventListener('click',()=>playing?stop():start()));
 volumeInput?.addEventListener('input',()=>{if(ctx&&playing){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(level(),t,.1)}});
 window.geometryMusic={get playing(){return playing},start,stop};
 render();
})();
