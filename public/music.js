'use strict';
// 잔잔하고 밝은 배경 음악: 음원 파일 없이 Web Audio로 연주하는 오르골풍 클래식.
// 곡: 미뉴에트 G장조(C. 페촐트, 1725년경 · 바흐의 「안나 막달레나 노트」), 「아, 어머니께 말씀드릴게요」 주제(모차르트 변주곡 K.265, 1781년경).
// 모두 저작권 보호 기간이 끝난 곡을 이 사이트에서 직접 편곡·연주한 것이다.
// 처음에는 꺼져 있고, 사용자가 누를 때만 소리가 난다. 네트워크 요청과 저장은 하지 않는다.
(function(){
 const buttons=[...document.querySelectorAll('[data-music]')];
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!buttons.length)return;
 if(!AC){buttons.forEach(b=>{b.hidden=true});document.querySelectorAll('[data-music-track]').forEach(s=>{s.hidden=true});return}
 buttons.forEach(b=>{b.hidden=false});
 const volumeInput=document.querySelector('[data-music-volume]'),trackSelect=document.querySelector('[data-music-track]'),nowEl=document.querySelector('[data-music-now]');
 // 음이름 → MIDI 번호
 const N=s=>{const m=/^([A-G])(#|b)?(\d)$/.exec(s);return 12*(+m[3]+1)+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)};
 const seq=str=>str.trim().split(/\s+/).map(t=>{const [n,d]=t.split(':');return [n==='r'?null:N(n),+d]});
 // 미뉴에트 G장조 앞부분 16마디(3/4박자). 화음은 마디마다 하나: 왈츠 반주(쿵-짝-짝)
 const minuetMel=seq(`D5:1 G4:.5 A4:.5 B4:.5 C5:.5 D5:1 G4:1 G4:1 E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 G5:1 G4:1 G4:1
  C5:1 D5:.5 C5:.5 B4:.5 A4:.5 B4:1 C5:.5 B4:.5 A4:.5 G4:.5 F#4:1 G4:.5 A4:.5 B4:.5 G4:.5 A4:3
  D5:1 G4:.5 A4:.5 B4:.5 C5:.5 D5:1 G4:1 G4:1 E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 G5:1 G4:1 G4:1
  C5:1 D5:.5 C5:.5 B4:.5 A4:.5 B4:1 C5:.5 B4:.5 A4:.5 G4:.5 A4:1 B4:.5 A4:.5 G4:.5 F#4:.5 G4:3`);
 const minuetChords=['G','G','C','G','C','G','D','D','G','G','C','G','C','G','D','G'];
 // 모차르트 주제(작은 별 선율) 12마디(4/4박자). 화음은 반 마디마다: 알베르티 반주
 const twinkleMel=seq(`C5:1 C5:1 G5:1 G5:1 A5:1 A5:1 G5:2 F5:1 F5:1 E5:1 E5:1 D5:1 D5:1 C5:2
  G5:1 G5:1 F5:1 F5:1 E5:1 E5:1 D5:2 G5:1 G5:1 F5:1 F5:1 E5:1 E5:1 D5:2
  C5:1 C5:1 G5:1 G5:1 A5:1 A5:1 G5:2 F5:1 F5:1 E5:1 E5:1 D5:1 D5:1 C5:2`);
 const twinkleChords=['C','C','F','C','F','C','G','C','C','G','C','G','C','G','C','G','C','C','F','C','F','C','G','C'];
 const CH={C:['C3','G3','E4'],F:['F3','C4','A4'],G:['G3','D4','B4'],D:['D3','A3','F#4']};
 const tracks={
  minuet:{title:'미뉴에트 G장조 (페촐트)',beat:.58,mel:minuetMel,chords:minuetChords,style:'waltz'},
  mozart:{title:'작은 별 주제 (모차르트)',beat:.6,mel:twinkleMel,chords:twinkleChords,style:'alberti'}
 };
 let ctx=null,master=null,bus=null,playing=false,timer=0,queue=[],loopStart=0,loopN=0,current=trackSelect?.value||'minuet';
 const hz=m=>440*Math.pow(2,(m-69)/12);
 const level=()=>((volumeInput?Number(volumeInput.value):45)/100)*0.5;
 function build(){
  ctx=new AC();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  bus=ctx.createGain();bus.connect(master);
  const d=ctx.createDelay(1);d.delayTime.value=.23;const fb=ctx.createGain();fb.gain.value=.16;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4500;
  const wet=ctx.createGain();wet.gain.value=.15;bus.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(wet);wet.connect(master);
 }
 // 오르골 소리(멜로디)와 부드러운 반주
 function bell(m,t,vel,len){for(const [mult,amp] of [[1,1],[2,.22],[4,.05]]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=hz(m)*mult;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel*amp*.42,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+len/Math.sqrt(mult));o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.05)}}
 function soft(m,t,vel,len){const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=hz(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel*.2,t+.02);g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.05)}
 // 한 바퀴(곡 전체)의 연주 일정. 두 번째 바퀴는 멜로디를 한 옥타브 올려 오르골 느낌을 살린다.
 function events(tr,start,n){
  const ev=[],B=tr.beat,up=n%2===1?12:0;let t=0;
  for(const [m,d] of tr.mel){if(m!==null)ev.push([start+t*B,'bell',m+up,.7,Math.max(.9,d*B*1.6)]);t+=d}
  const total=t;
  if(tr.style==='waltz')tr.chords.forEach((c,i)=>{const [b,x,y]=CH[c].map(N),s=start+i*3*B;ev.push([s,'soft',b,1,B*2.6]);for(const k of [1,2]){ev.push([s+k*B,'soft',x+12,.45,B*.9]);ev.push([s+k*B,'soft',y,.4,B*.9])}});
  else tr.chords.forEach((c,i)=>{const [b,x,y]=CH[c].map(N),s=start+i*2*B;[b+12,x+12,y,x+12].forEach((m,k)=>ev.push([s+k*B/2,'soft',m,k?.42:.6,B*.8]))});
  return {ev:ev.sort((a,b)=>a[0]-b[0]),length:total*B};
 }
 function schedule(){
  const now=ctx.currentTime,tr=tracks[current];
  while(!queue.length||queue[queue.length-1][0]<now+1.5){const {ev,length}=events(tr,loopStart,loopN);queue.push(...ev);loopStart+=length+tr.beat;loopN++;if(queue.length>2000)break}
  while(queue.length&&queue[0][0]<now+1.2){const [t,kind,m,vel,len]=queue.shift();if(t>=now-.05)(kind==='bell'?bell:soft)(m,Math.max(t,now),vel,len)}
  timer=setTimeout(schedule,250);
 }
 function render(){buttons.forEach(b=>{b.setAttribute('aria-pressed',String(playing));const label=b.querySelector('.music-label')||b;label.textContent=playing?'잔잔한 음악 끄기':'잔잔한 음악 켜기'});if(nowEl)nowEl.textContent=playing?`지금 연주 중: ${tracks[current].title}`:''}
 function restart(){queue=[];loopN=0;loopStart=ctx.currentTime+.15}
 async function start(){
  if(!ctx)build();
  try{await ctx.resume()}catch{}
  const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(level(),t+1);
  restart();playing=true;clearTimeout(timer);schedule();render();
 }
 function stop(){
  if(!ctx)return;const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(0,t+.8);
  playing=false;clearTimeout(timer);queue=[];setTimeout(()=>{if(!playing)ctx.suspend().catch(()=>{})},1000);render();
 }
 buttons.forEach(b=>b.addEventListener('click',()=>playing?stop():start()));
 trackSelect?.addEventListener('change',()=>{current=trackSelect.value in tracks?trackSelect.value:'minuet';if(playing){restart();render()}});
 volumeInput?.addEventListener('input',()=>{if(ctx&&playing){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(level(),t,.1)}});
 window.geometryMusic={get playing(){return playing},get track(){return current},start,stop,tracks:Object.keys(tracks)};
 render();
})();
