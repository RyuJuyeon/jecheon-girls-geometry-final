import {panel,publish,fmt} from './labkit.js';
// 2차원 SVG 실험: 내분을 두 번 거듭한 점 Q의 자취(2차 베지에 곡선).
const el=document.querySelector('#lab-view');el.dataset.ready='svg';
const W=560,H=460,S=80,ox=80,oy=400;// 좌표 1 = 80px, 원점 화면 위치
const X=x=>ox+x*S,Y=y=>oy-y*S;
const grid=[];for(let i=-1;i<=6;i++){grid.push(`<line x1="${X(i)}" y1="${Y(-0.5)}" x2="${X(i)}" y2="${Y(5)}"/>`);grid.push(`<line x1="${X(-1)}" y1="${Y(i)}" x2="${X(6)}" y2="${Y(i)}"/>`)}
const lbl=(id,fill,text)=>`<text id="${id}" font-size="16" font-weight="700" fill="${fill}">${text}</text>`;
el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="세 조절점과 내분점, 점 Q의 자취를 나타낸 좌표평면"><g stroke="#e3e8f0" stroke-width="1">${grid.join('')}</g>
<line x1="${X(-1)}" y1="${Y(0)}" x2="${X(6)}" y2="${Y(0)}" stroke="#9aa7bb"/><line x1="${X(0)}" y1="${Y(-.5)}" x2="${X(0)}" y2="${Y(5)}" stroke="#9aa7bb"/>
<polyline id="ctrl" fill="none" stroke="#9aa7bb" stroke-width="2" stroke-dasharray="6 5"/><path id="full" fill="none" stroke="#1f5fbf" stroke-width="2" opacity=".25"/><path id="trace" fill="none" stroke="#1f5fbf" stroke-width="4"/>
<line id="p1p2" stroke="#6a3fb5" stroke-width="2.5"/>
<circle id="cA" r="7" fill="#142440"/><circle id="cO" r="7" fill="#142440"/><circle id="cB" r="7" fill="#142440"/>
<circle id="cP1" r="6" fill="#d35400"/><circle id="cP2" r="6" fill="#00838f"/><circle id="cQ" r="8" fill="#b3261e"/>
<g style="paint-order:stroke;stroke:#ffffff;stroke-width:4px;stroke-linejoin:round">${lbl('tA','#142440','A')}${lbl('tO','#142440','O')}${lbl('tB','#142440','B')}${lbl('tP1','#d35400','P₁')}${lbl('tP2','#00838f','P₂')}${lbl('tQ','#b3261e','Q')}</g></svg>`;
const $=id=>el.querySelector('#'+id),set=(e,a)=>{for(const key in a)e.setAttribute(key,a[key])};
const START={A:[0,4],O:[0,0],B:[4,0]};
let C={A:[...START.A],O:[...START.O],B:[...START.B]},t=.5,traceTo=null,timer=0;
const lerp=(p,q,s)=>[p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s];
const ui=panel(document.querySelector('#lab-panel'));
ui.heading('내분 비율 t와 조절점');
const ts=ui.slider({label:'t (0 ≤ t ≤ 1)',min:0,max:1,step:.05,value:t,onInput:v=>{stop();t=v;traceTo=null;draw()}});
ui.buttons([['자취 그리기',()=>play()],['t = 1/2',()=>{stop();t=.5;ts.set(.5);draw()}],['t = 1/4',()=>{stop();t=.25;ts.set(.25);draw()}],['처음 조절점',()=>{stop();C={A:[...START.A],O:[...START.O],B:[...START.B]};vs.forEach((v,i)=>v.set(C['AOB'[i]]));draw()}]]);
const vs=['A','O','B'].map(n=>ui.vector({label:`조절점 ${n}`,value:C[n],min:-1,max:5,onInput:x=>{C[n]=x;draw()}}));
const out=ui.readouts([['p1','P₁ = (1−t)A + tO'],['p2','P₂ = (1−t)O + tB'],['q','Q = (1−t)P₁ + tP₂'],['sum','Q의 x좌표 + y좌표']]);
const status=ui.status();
function stop(){if(timer){cancelAnimationFrame(timer);timer=0}}
function play(){stop();traceTo=0;const start=performance.now();const step=now=>{traceTo=Math.min(1,(now-start)/2500);t=Math.round(traceTo*100)/100;ts.set(t);draw();if(traceTo<1)timer=requestAnimationFrame(step);else timer=0};timer=requestAnimationFrame(step)}
const curve=(s0,s1)=>{let d='';for(let i=0;i<=60;i++){const s=s0+(s1-s0)*i/60,q=lerp(lerp(C.A,C.O,s),lerp(C.O,C.B,s),s);d+=(i?'L':'M')+X(q[0])+' '+Y(q[1])}return d};
const pt=p=>`(${fmt(p[0],3)}, ${fmt(p[1],3)})`;
function draw(){
 const P1=lerp(C.A,C.O,t),P2=lerp(C.O,C.B,t),Q=lerp(P1,P2,t);
 set($('ctrl'),{points:[C.A,C.O,C.B].map(p=>X(p[0])+','+Y(p[1])).join(' ')});
 set($('full'),{d:curve(0,1)});set($('trace'),{d:traceTo===null?curve(0,t):curve(0,traceTo)});
 set($('p1p2'),{x1:X(P1[0]),y1:Y(P1[1]),x2:X(P2[0]),y2:Y(P2[1])});
 for(const [id,p] of [['A',C.A],['O',C.O],['B',C.B],['P1',P1],['P2',P2],['Q',Q]]){set($('c'+id),{cx:X(p[0]),cy:Y(p[1])});set($('t'+id),{x:X(p[0])+10,y:Y(p[1])-10})}
 out.p1.textContent=pt(P1);out.p2.textContent=pt(P2);out.q.textContent=pt(Q);out.sum.textContent=fmt(Q[0]+Q[1],3);
 const cr=(C.O[0]-C.A[0])*(C.B[1]-C.A[1])-(C.O[1]-C.A[1])*(C.B[0]-C.A[0]);
 status.textContent=Math.abs(cr)<1e-9?'세 조절점이 한 직선 위에 있어서 Q는 그 직선 위만 움직여요.':t===0?'t = 0이면 Q는 A에 있어요.':t===1?'t = 1이면 Q는 B에 도착해요. 곡선은 가운데 조절점 O는 지나지 않아요.':`Q = (1−t)²A + 2t(1−t)O + t²B 로도 계산할 수 있어요.`;
 publish({lab:'bezier',t,A:C.A,O:C.O,B:C.B,P1,P2,Q,collinear:Math.abs(cr)<1e-9});
}
draw();
