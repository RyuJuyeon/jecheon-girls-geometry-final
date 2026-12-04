import {panel,publish,fmt} from './labkit.js';
// 타원 당구 실험실. 원작: 제천여고 류주연 선생님의 '타원 당구 실험실'(Canvas)을 사이트의 실험 형식(SVG)으로 옮겼다.
// 좌표는 수학 좌표(위쪽이 +y). 공은 점, 벽은 마찰 없는 정반사로 본다.
const el=document.querySelector('#lab-view');el.dataset.ready='svg';
const W=600,H=420,a=10;let b=6.5,c=Math.sqrt(a*a-b*b),S=27;
const X=x=>W/2+x*S,Y=y=>H/2-y*S;
el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="타원 모양 당구대와 공의 경로">
<rect width="${W}" height="${H}" rx="14" fill="#eef2e9"/>
<ellipse id="table" fill="#135b4d" stroke="#8a7659" stroke-width="15"/><ellipse id="rim" fill="none" stroke="#c7b791" stroke-width="3"/>
<line id="axis" stroke="#5b8774" stroke-dasharray="3 6"/>
<line id="g1" stroke="#f5cc6c" stroke-width="1.8"/><line id="g2" stroke="#ed957e" stroke-width="1.8"/>
<line id="tan" stroke="#cfe8df" stroke-width="2"/><line id="nor" stroke="#cbe9f2" stroke-width="1.5" stroke-dasharray="4 4"/>
<polyline id="preview" fill="none" stroke="#f9fcf2" stroke-width="2" stroke-dasharray="6 6"/>
<polyline id="trail" fill="none" stroke="#f9fcf2" stroke-width="2.6"/>
<line id="cue" stroke="#f9fcf2" stroke-width="3"/>
<circle id="F1" r="6" fill="#f5cc6c"/><circle id="F2" r="7" fill="#ed957e"/><circle id="Pt" r="4.5" fill="#f9fcf2"/><circle id="ball" r="7" fill="#f9fcf2" stroke="#173d38"/>
<g font-size="15" font-weight="700" fill="#f9fcf2" text-anchor="middle"><text id="tF1">F₁</text><text id="tF2">F₂</text><text id="tP">P</text><text id="tS"></text></g></svg>`;
const $=id=>el.querySelector('#'+id),set=(e,o)=>{for(const k in o)e.setAttribute(k,o[k])};
const dot=(u,v)=>u[0]*v[0]+u[1]*v[1],sub=(u,v)=>[u[0]-v[0],u[1]-v[1]],len=u=>Math.hypot(u[0],u[1]),unit=u=>{const d=len(u);return [u[0]/d,u[1]/d]};
function hit(p,v){const A=v[0]**2/a**2+v[1]**2/b**2,B=2*(p[0]*v[0]/a**2+p[1]*v[1]/b**2),C=p[0]**2/a**2+p[1]**2/b**2-1,D=Math.max(0,B*B-4*A*C);const t=Math.min(...[(-B-Math.sqrt(D))/(2*A),(-B+Math.sqrt(D))/(2*A)].filter(t=>t>1e-7));return [p[0]+t*v[0],p[1]+t*v[1]]}
const normalAt=p=>unit([p[0]/a**2,p[1]/b**2]);
function reflect(v,p){const n=normalAt(p),d=dot(v,n);return [v[0]-2*d*n[0],v[1]-2*d*n[1]]}
let mode='play',startKey='focus',deg=40,ptDeg=40,guides=true,showNormal=false,showPreview=false,run=null;
const starts={focus:'왼쪽 초점 F₁',center:'타원의 중심 O',offset:'초점 위의 비교 지점 S'};
const start=()=>startKey==='focus'?[-c,0]:startKey==='center'?[0,0]:[-c,b*.24];
function shot(){const s=start(),v=[Math.cos(deg*Math.PI/180),Math.sin(deg*Math.PI/180)],p=hit(s,v),r=reflect(v,p),q=hit(p,r);
 const F2=[c,0],delta=sub(F2,p),along=dot(delta,r),second=len(sub(q,p)),miss=Math.abs(delta[0]*r[1]-delta[1]*r[0]);
 return {s,v,p,r,q,success:along>1e-7&&along<=second&&miss<.02,along,second}}
const ui=panel(document.querySelector('#lab-panel'));
ui.heading('탐구 설정');
ui.select({label:'탐구 모드',options:[['play','당구 체험'],['definition','정의 탐구']],value:mode,onInput:v=>{mode=v;stop();draw()}});
const shape=ui.slider({label:'짧은 반지름 b (긴 반지름 a = 10)',min:4,max:9,step:.1,value:b,onInput:v=>{b=v;c=Math.sqrt(a*a-b*b);stop();draw()}});
const startSel=ui.select({label:'출발 위치',options:Object.entries(starts),value:startKey,onInput:v=>{startKey=v;stop();draw()}});
const dirS=ui.slider({label:'발사 방향',min:0,max:359,step:1,value:deg,unit:'°',onInput:v=>{deg=v;stop();draw()}});
ui.slider({label:'정의 탐구: 타원 위 점 P의 위치',min:0,max:359,step:1,value:ptDeg,unit:'°',onInput:v=>{ptDeg=v;draw()}});
ui.buttons([['공 쏘기',()=>shoot()],['12방향으로 쏘아 보기',()=>sweep()],['처음 상태로',()=>{b=6.5;c=Math.sqrt(a*a-b*b);deg=40;startKey='focus';shape.set(b);dirS.set(deg);startSel.value='focus';stop();draw()}]]);
ui.toggle({label:'초점과 P를 잇는 선',value:guides,onInput:v=>{guides=v;draw()}});
ui.toggle({label:'반사점의 접선·법선',value:showNormal,onInput:v=>{showNormal=v;draw()}});
ui.toggle({label:'예상 경로 먼저 보기',value:showPreview,onInput:v=>{showPreview=v;draw()}});
const out=ui.readouts([['d1','F₁에서 P까지'],['d2','P에서 F₂까지'],['sum','두 거리의 합'],['c','두 초점 사이 거리 2c'],['angle','법선 기준 입사각 / 반사각']]);
const status=ui.status();
ui.note('원작: 제천여고 류주연 선생님의 「타원 당구 실험실」. 공은 점이고, 마찰 없이 정반사한다고 생각해요.');
let sweepResult=null;
function sweep(){if(startKey!=='focus'){status.textContent='출발 위치를 F₁로 바꾼 뒤 시험해 보세요. 다른 곳에서도 해 보고 비교해요!'}
 const keep=deg;let ok=0;for(let k=0;k<12;k++){deg=k*30+7;if(shot().success)ok++}deg=keep;sweepResult={start:startKey,ok,total:12};draw();
 status.textContent=`${starts[startKey]}에서 12방향으로 쏘았더니 ${ok}번 F₂를 지났어요.`+(startKey==='focus'?' 초점에서 쏘면 어느 방향이든 다른 초점을 지나요!':' 초점이 아닌 곳에서는 항상 그렇지는 않아요.')}
function stop(){if(run)cancelAnimationFrame(run.raf);run=null;sweepResult=null}
function shoot(){stop();if(mode!=='play')return;const g=shot(),first=len(sub(g.p,g.s)),total=first+(g.success?g.along:g.second);run={g,first,total,d:0,last:performance.now(),raf:0};
 const tick=now=>{const dt=Math.min((now-run.last)/1000,.05);run.last=now;run.d=Math.min(run.total,run.d+dt*9);drawBall();if(run.d<run.total)run.raf=requestAnimationFrame(tick);else status.textContent=g.success?'성공! 한 번 반사한 공이 다른 초점 F₂를 지났어요.':'F₂를 지나지 않았어요. 출발점을 초점 F₁로 바꾸어 비교해 보세요.'};
 status.textContent='공이 움직이는 중이에요. 첫 반사 뒤의 경로를 지켜보세요.';run.raf=requestAnimationFrame(tick)}
const pts=list=>list.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ');
function drawBall(){if(!run){$('trail').setAttribute('points','');return}const {g,first,d}=run;let ball,list;
 if(d<=first){ball=[g.s[0]+g.v[0]*d,g.s[1]+g.v[1]*d];list=[g.s,ball]}else{const r=d-first;ball=[g.p[0]+g.r[0]*r,g.p[1]+g.r[1]*r];list=[g.s,g.p,ball]}
 $('trail').setAttribute('points',pts(list));set($('ball'),{cx:X(ball[0]),cy:Y(ball[1])})}
const line=(id,p,q,show=true)=>{const e=$(id);e.style.display=show?'':'none';if(show)set(e,{x1:X(p[0]),y1:Y(p[1]),x2:X(q[0]),y2:Y(q[1])})};
function draw(){
 S=Math.min((W-50)/(2*a),(H-44)/(2*b));
 for(const id of ['table','rim'])set($(id),{cx:W/2,cy:H/2,rx:a*S,ry:b*S});line('axis',[-a+.3,0],[a-.3,0]);
 const F1=[-c,0],F2=[c,0],play=mode==='play',g=shot(),P=play?g.p:[a*Math.cos(ptDeg*Math.PI/180),b*Math.sin(ptDeg*Math.PI/180)];
 line('g1',F1,P,guides);line('g2',P,F2,guides);
 const n=normalAt(P),t=[-n[1],n[0]];line('tan',[P[0]-t[0]*2,P[1]-t[1]*2],[P[0]+t[0]*2,P[1]+t[1]*2],showNormal);line('nor',[P[0]-n[0]*2,P[1]-n[1]*2],[P[0]+n[0]*2,P[1]+n[1]*2],showNormal);
 $('preview').setAttribute('points',play&&showPreview?pts([g.s,g.p,g.q]):'');
 const s=start(),tip=[s[0]+Math.cos(deg*Math.PI/180)*1.8,s[1]+Math.sin(deg*Math.PI/180)*1.8];line('cue',s,tip,play&&!run);
 $('ball').style.display=play?'':'none';if(!run){set($('ball'),{cx:X(s[0]),cy:Y(s[1])});$('trail').setAttribute('points','')}
 set($('F1'),{cx:X(F1[0]),cy:Y(F1[1])});set($('F2'),{cx:X(F2[0]),cy:Y(F2[1])});set($('tF1'),{x:X(F1[0]),y:Y(0)+26});set($('tF2'),{x:X(F2[0]),y:Y(0)+26});
 set($('Pt'),{cx:X(P[0]),cy:Y(P[1])});set($('tP'),{x:X(P[0]),y:Y(P[1])+(P[1]>0?24:-12)});
 $('tS').textContent=play&&startKey!=='focus'?(startKey==='center'?'O':'S'):'';set($('tS'),{x:X(s[0])+14,y:Y(s[1])-10});
 const d1=len(sub(P,F1)),d2=len(sub(P,F2)),inc=Math.acos(Math.min(1,Math.abs(dot(g.v,normalAt(g.p)))))*180/Math.PI;
 out.d1.textContent=fmt(d1);out.d2.textContent=fmt(d2);out.sum.textContent=fmt(d1+d2)+' (= 2a)';out.c.textContent=fmt(2*c);out.angle.textContent=play?`${fmt(inc,1)}° / ${fmt(inc,1)}°`:'–';
 if(!run&&!sweepResult)status.textContent=play?(startKey==='focus'?'방향을 정한 뒤 공을 쏘세요. 한 번 반사한 공은 어디로 갈까요?':'초점이 아닌 곳에서 출발해요. 같은 성질이 성립할까요?'):'P를 움직여도 두 거리의 합이 일정한지 확인하세요.';
 publish({lab:'billiards',mode,a,b,c,start:startKey,angle:deg,P,d1,d2,sum:d1+d2,success:play?g.success:null,sweep:sweepResult});
}
draw();
