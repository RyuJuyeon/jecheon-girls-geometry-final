'use strict';
// 문제 풀 때 듣는 잔잔한 배경 음악: 음원 파일 없이 Web Audio로 연주하는 클래식.
// 곡: 바흐 「평균율 클라비어곡집 1권」 프렐류드 C장조 BWV 846(1722년) 앞부분 19마디(기본, 집중용),
//     미뉴에트 G장조(C. 페촐트, 1725년경 · 바흐의 「안나 막달레나 노트」, 휴식용),
//     짐노페디 1번(E. 사티, 1888년) 앞부분, 그리고 이 사이트를 위해 새로 만든 왈츠 「공간 왈츠」(F장조, 창작곡).
// 모두 저작권 보호 기간이 끝난 곡을 이 사이트에서 직접 편곡·연주한 것이다.
// 처음에는 꺼져 있고, 사용자가 누를 때만 소리가 난다. 네트워크 요청과 저장은 하지 않는다.
(function(){
 const buttons=[...document.querySelectorAll('[data-music]')];
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!buttons.length)return;
 if(!AC){buttons.forEach(b=>{b.hidden=true});document.querySelectorAll('[data-music-track]').forEach(s=>{s.hidden=true});return}
 buttons.forEach(b=>{b.hidden=false});document.querySelectorAll('.music-bar').forEach(b=>{b.hidden=false});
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
 // 프렐류드 C장조: 마디마다 다섯 음(낮은 음부터). 한 마디는 16분음표 16개로 [1 2 3 4 5 3 4 5]를 두 번 연주한다.
 const preludeBars=`C4 E4 G4 C5 E5|C4 D4 A4 D5 F5|B3 D4 G4 D5 F5|C4 E4 G4 C5 E5|C4 E4 A4 E5 A5|C4 D4 F#4 A4 D5|B3 D4 G4 D5 G5|B3 C4 E4 G4 C5|A3 C4 E4 G4 C5|D3 A3 D4 F#4 C5|G3 B3 D4 G4 B4|G3 Bb3 E4 G4 C#5|F3 A3 D4 A4 D5|F3 Ab3 D4 F4 B4|E3 G3 C4 G4 C5|E3 F3 A3 C4 F4|D3 F3 A3 C4 F4|G2 D3 G3 B3 F4|C3 E3 G3 C4 E4`.split('|').map(b=>b.trim().split(/\s+/).map(N));
 const CH={C:['C3','G3','E4'],F:['F3','C4','A4'],G:['G3','D4','B4'],D:['D3','A3','F#4'],Dm:['D3','A3','F4'],Bb:['Bb2','F3','D4']};
 // 짐노페디 1번(사티) 앞부분: 3/4박자, 마디마다 G장7 · D장7 화음이 번갈아 나온다(낮은 음 + 2박째 화음)
 const gymnoMel=seq(`r:3 r:3 r:3 r:3 r:1 F#5:1 A5:1 G5:1 F#5:1 C#5:1 B4:1 C#5:1 D5:1 A4:3 F#4:3 F#4:3 F#4:3
  r:1 F#5:1 A5:1 G5:1 F#5:1 C#5:1 B4:1 C#5:1 D5:1 A4:3 C#5:3 F#5:3 E5:3 E5:3`);
 const GY={G:['G2','B3','D4','F#4'],D:['D2','A3','C#4','F#4']};
 const gymnoChords=Array.from({length:19},(_,i)=>i%2?'D':'G');
 // 「공간 왈츠」: 이 사이트를 위해 새로 만든 16마디 왈츠(F장조, 3/4). 기존 곡을 옮긴 것이 아니다.
 const spaceMel=seq(`A4:1 C5:1 F5:1 E5:1.5 D5:.5 C5:1 D5:1 F5:1 A5:1 G5:2 F5:1 Bb4:1 D5:1 F5:1 E5:1.5 D5:.5 C5:1 A4:1 C5:1 F5:1 E5:3
  A4:1 C5:1 F5:1 A5:1.5 G5:.5 F5:1 D5:1 E5:1 F5:1 A5:2 G5:1 F5:1 D5:1 Bb4:1 C5:1 E5:1 G5:1 G5:1.5 E5:.5 C5:1 F5:3`);
 const spaceChords=['F','F','Dm','Dm','Bb','C','F','C','F','F','Dm','Dm','Bb','C','C','F'];
 const tracks={
  prelude:{title:'프렐류드 C장조 (바흐)',gain:1.9,beat:.92,bars:preludeBars,style:'prelude'},
  minuet:{title:'미뉴에트 G장조 (페촐트)',beat:.58,mel:minuetMel,chords:minuetChords,style:'waltz'},
  gymnopedie:{title:'짐노페디 1번 (사티)',beat:.82,mel:gymnoMel,chords:gymnoChords,style:'gymno',gain:1.2},
  'space-waltz':{title:'공간 왈츠 (이 사이트 창작곡)',beat:.5,mel:spaceMel,chords:spaceChords,style:'waltz'}
 };
 let ctx=null,master=null,bus=null,playing=false,timer=0,queue=[],loopStart=0,loopN=0,current=trackSelect?.value||'prelude';
 const hz=m=>440*Math.pow(2,(m-69)/12);
 const level=()=>((volumeInput?Number(volumeInput.value):45)/100)*0.5*(tracks[current]?.gain||1);
 function build(){
  ctx=new AC();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  bus=ctx.createGain();bus.connect(master);
  const d=ctx.createDelay(1);d.delayTime.value=.23;const fb=ctx.createGain();fb.gain.value=.16;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4500;
  const wet=ctx.createGain();wet.gain.value=.15;bus.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(wet);wet.connect(master);
 }
 // 오르골 소리(멜로디)와 부드러운 반주
 function bell(m,t,vel,len){for(const [mult,amp] of [[1,1],[2,.22],[4,.05]]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=hz(m)*mult;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel*amp*.42,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+len/Math.sqrt(mult));o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.05)}}
 function soft(m,t,vel,len){const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=hz(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel*.2,t+.02);g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.05)}
 function piano(m,t,vel,len){for(const [type,mult,amp] of [['triangle',1,1],['sine',2,.18]]){const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=2600;o.type=type;o.frequency.value=hz(m)*mult;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel*amp*.34,t+.01);g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(f);f.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.05)}}
 // 한 바퀴(곡 전체)의 연주 일정. 두 번째 바퀴는 멜로디를 한 옥타브 올려 오르골 느낌을 살린다.
 function events(tr,start,n){
  const ev=[],B=tr.beat,up=n%2===1?12:0;let t=0;
  if(tr.style==='prelude'){const S=B/4;tr.bars.forEach((nt,i)=>{const s0=start+i*16*S;
    for(const h of [0,8]){ev.push([s0+h*S,'soft',nt[0],.9,8*S*1.1]);ev.push([s0+(h+1)*S,'soft',nt[1],.55,7*S]);
     [2,3,4,2,3,4].forEach((k,j)=>ev.push([s0+(h+2+j)*S,'piano',nt[k],j%3===0?.5:.42,1.4]))}});
   return {ev:ev.sort((a,b)=>a[0]-b[0]),length:tr.bars.length*16*S}}
  for(const [m,d] of tr.mel){if(m!==null)ev.push([start+t*B,'bell',m+up,.7,Math.max(.9,d*B*1.6)]);t+=d}
  const total=t;
  if(tr.style==='gymno')tr.chords.forEach((c,i)=>{const [b,...rest]=GY[c].map(N),s=start+i*3*B;ev.push([s,'soft',b,.9,B*3]);for(const m of rest)ev.push([s+B,'soft',m,.38,B*2.2])});
  if(tr.style==='waltz')tr.chords.forEach((c,i)=>{const [b,x,y]=CH[c].map(N),s=start+i*3*B;ev.push([s,'soft',b,1,B*2.6]);for(const k of [1,2]){ev.push([s+k*B,'soft',x+12,.45,B*.9]);ev.push([s+k*B,'soft',y,.4,B*.9])}});
  return {ev:ev.sort((a,b)=>a[0]-b[0]),length:total*B};
 }
 function schedule(){
  const now=ctx.currentTime,tr=tracks[current];
  while(!queue.length||queue[queue.length-1][0]<now+1.5){const {ev,length}=events(tr,loopStart,loopN);queue.push(...ev);loopStart+=length+tr.beat;loopN++;if(queue.length>2000)break}
  while(queue.length&&queue[0][0]<now+1.2){const [t,kind,m,vel,len]=queue.shift();if(t>=now-.05)({bell,soft,piano}[kind])(m,Math.max(t,now),vel,len)}
  timer=setTimeout(schedule,250);
 }
 function render(){buttons.forEach(b=>{b.setAttribute('aria-pressed',String(playing));const label=b.querySelector('.music-label')||b;label.textContent=playing?'잔잔한 음악 끄기':'잔잔한 음악 켜기'});if(nowEl)nowEl.textContent=playing?`지금 연주 중: ${tracks[current].title}`:''}
 function restart(){queue=[];loopN=0;loopStart=ctx.currentTime+.15}
 // 휴대폰(특히 iPhone) 대책: ① 무음 스위치가 켜져 있어도 들리도록 오디오 종류를 '재생'으로 바꾸고,
 // ② 무음 <audio>를 함께 재생해 소리 세션을 열고, ③ 누른 순간(동기)에 아주 짧은 무음을 한 번 울려 Web Audio를 깨운다.
 let keepAlive=null;
 function unlock(){
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  try{if(!keepAlive){keepAlive=new Audio('data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==');keepAlive.loop=true;keepAlive.setAttribute('playsinline','');keepAlive.preload='auto'}keepAlive.volume=0.01;const p=keepAlive.play();if(p&&p.catch)p.catch(()=>{})}catch{}
  try{const b=ctx.createBuffer(1,1,22050),src=ctx.createBufferSource();src.buffer=b;src.connect(ctx.destination);src.start(0)}catch{}
 }
 async function start(){
  if(!ctx)build();
  unlock();
  try{await ctx.resume()}catch{}
  if(ctx.state!=='running'){try{await new Promise(r=>setTimeout(r,120));await ctx.resume()}catch{}}
  const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(level(),t+1);
  restart();playing=true;clearTimeout(timer);schedule();render();
 }
 function stop(){
  if(!ctx)return;try{keepAlive?.pause()}catch{}const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(0,t+.8);
  playing=false;clearTimeout(timer);queue=[];setTimeout(()=>{if(!playing)ctx.suspend().catch(()=>{})},1000);render();
 }
 buttons.forEach(b=>b.addEventListener('click',()=>playing?stop():start()));
 trackSelect?.addEventListener('change',()=>{current=trackSelect.value in tracks?trackSelect.value:'prelude';if(playing){restart();const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(level(),t,.2);render()}});
 volumeInput?.addEventListener('input',()=>{if(ctx&&playing){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(level(),t,.1)}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&playing&&ctx&&ctx.state!=='running')ctx.resume().catch(()=>{})});
 window.geometryMusic={get playing(){return playing},get track(){return current},get state(){return ctx?ctx.state:'none'},start,stop,tracks:Object.keys(tracks)};
 render();
})();
