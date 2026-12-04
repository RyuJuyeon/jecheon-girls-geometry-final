import {panel,publish,fmt} from './labkit.js';
// 2차원 SVG 실험: 직선 y = mx + n과 이차곡선의 위치 관계를 판별식으로 판단한다.
const el=document.querySelector('#lab-view');el.dataset.ready='svg';
const W=600,H=440,S=40,ox=300,oy=220;
const X=x=>ox+x*S,Y=y=>oy-y*S;
// 각 곡선에 y = mx + n을 대입한 x의 이차방정식 A x² + B x + C = 0
const CURVES={
 parabola:{name:'포물선 y² = 4x',tex:'y^2=4x',coef:(m,n)=>[m*m,2*m*n-4,n*n],tangentN:m=>1/m},
 ellipse:{name:'타원 x²/4 + y² = 1',coef:(m,n)=>[1+4*m*m,8*m*n,4*n*n-4],tangentN:m=>Math.sqrt(4*m*m+1)},
 hyperbola:{name:'쌍곡선 x²/4 − y² = 1',coef:(m,n)=>[1-4*m*m,-8*m*n,-4*n*n-4],tangentN:m=>4*m*m-1>0?Math.sqrt(4*m*m-1):NaN}
};
el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="이차곡선과 직선의 위치 관계">
<g stroke="#e3e8f0">${Array.from({length:15},(_,i)=>`<line x1="${X(i-7)}" y1="0" x2="${X(i-7)}" y2="${H}"/>`).join('')}${Array.from({length:11},(_,i)=>`<line x1="0" y1="${Y(i-5)}" x2="${W}" y2="${Y(i-5)}"/>`).join('')}</g>
<line x1="0" y1="${oy}" x2="${W}" y2="${oy}" stroke="#9aa7bb"/><line x1="${ox}" y1="0" x2="${ox}" y2="${H}" stroke="#9aa7bb"/>
<g id="asym" stroke="#c9b6ec" stroke-dasharray="6 5"></g><path id="curve" fill="none" stroke="#7143b9" stroke-width="3"/>
<line id="ln" stroke="#d35400" stroke-width="3"/><g id="hits"></g>
<text x="14" y="26" font-size="15" font-weight="700" fill="#d35400" id="lnText" style="paint-order:stroke;stroke:#fff;stroke-width:4px"></text></svg>`;
const $=id=>el.querySelector('#'+id);
let curve='parabola',m=1,n=2;
const ui=panel(document.querySelector('#lab-panel'));
ui.heading('곡선과 직선');
ui.select({label:'이차곡선',options:Object.entries(CURVES).map(([k,c])=>[k,c.name]),value:curve,onInput:v=>{curve=v;draw()}});
const ms=ui.slider({label:'기울기 m',min:-3,max:3,step:.05,value:m,onInput:v=>{m=v;draw()}});
const ns=ui.slider({label:'y절편 n',min:-5,max:5,step:.05,value:n,onInput:v=>{n=v;draw()}});
ui.buttons([['접하게 만들기 (n > 0)',()=>{const t=CURVES[curve].tangentN(m);if(!Number.isFinite(t)||Math.abs(t)>5){status.textContent='이 기울기로는 n > 0인 접선을 만들 수 없어요. 기울기를 바꿔 보세요.';return}n=Math.abs(t);ns.set(n);draw()}],['기울기 1로',()=>{m=1;ms.set(1);draw()}]]);
const out=ui.readouts([['eq','대입한 이차방정식'],['D','판별식 D'],['count','교점의 개수'],['rel','위치 관계']]);
const status=ui.status();
ui.note('직선의 식을 곡선의 식에 대입하면 x에 대한 이차방정식이 돼요. 판별식 D의 부호로 교점의 개수를 알 수 있어요.');
function curvePath(){let d='';const pl=list=>list.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ');
 if(curve==='parabola'){const a=[];for(let y=-5.6;y<=5.61;y+=.1)a.push([y*y/4,y]);d=pl(a)}
 else if(curve==='ellipse'){const a=[];for(let t=0;t<=Math.PI*2+.01;t+=.04)a.push([2*Math.cos(t),Math.sin(t)]);d=pl(a)}
 else for(const s of [1,-1]){const a=[];for(let t=-2.4;t<=2.41;t+=.05)a.push([s*2*Math.cosh(t),Math.sinh(t)]);d+=pl(a)}
 return d}
function sign(v){return Math.abs(v)<1e-6?0:Math.sign(v)}
function draw(){
 const c=CURVES[curve],[A,B,C]=c.coef(m,n);let D=null,xs=[];
 if(Math.abs(A)<1e-9){if(Math.abs(B)>1e-9)xs=[-C/B]}else{D=B*B-4*A*C;if(sign(D)===0)xs=[-B/(2*A)];else if(D>0){const r=Math.sqrt(D);xs=[(-B-r)/(2*A),(-B+r)/(2*A)]}}
 $('curve').setAttribute('d',curvePath());$('asym').innerHTML=curve==='hyperbola'?[.5,-.5].map(k=>`<line x1="${X(-8)}" y1="${Y(-8*k)}" x2="${X(8)}" y2="${Y(8*k)}"/>`).join(''):'';
 const L=e=>{e.setAttribute('x1',X(-8));e.setAttribute('y1',Y(-8*m+n));e.setAttribute('x2',X(8));e.setAttribute('y2',Y(8*m+n))};L($('ln'));
 const mx=Math.abs(m)<1e-9?'':(Math.abs(m-1)<1e-9?'x':Math.abs(m+1)<1e-9?'−x':fmt(m)+'x');$('lnText').textContent=`y = ${mx}${mx?(n<0?' − ':' + ')+fmt(Math.abs(n)):fmt(n)}`;
 $('hits').innerHTML=xs.map(x=>`<circle cx="${X(x)}" cy="${Y(m*x+n)}" r="7" fill="${xs.length===1&&D!==null?'#1f7a4d':'#d35400'}" stroke="#fff" stroke-width="2"/>`).join('');
 const term=(k,s)=>Math.abs(k)<1e-9?'':`${k<0?' − ':' + '}${fmt(Math.abs(k))}${s}`;
 out.eq.textContent=(Math.abs(A)<1e-9?'(이차항 없음) ':'')+`${(term(A,'x²')+term(B,'x')+term(C,'')).replace(/^ \+ /,'').replace(/^ − /,'−')||'0'} = 0`;
 out.D.textContent=D===null?'이차방정식이 아니에요':`${fmt(D)} (${sign(D)>0?'D > 0':sign(D)<0?'D < 0':'D = 0'})`;
 out.count.textContent=xs.length+'개';
 const tangent=D!==null&&sign(D)===0;
 const rel=tangent?'접한다':xs.length===2?'두 점에서 만난다':xs.length===1?'한 점에서 만나지만 접하지 않는다':'만나지 않는다';out.rel.textContent=rel;
 status.textContent=tangent?'D = 0, 직선이 곡선에 접했어요! 이 직선이 접선이에요.':D===null?(curve==='parabola'?'축에 평행한 직선은 포물선과 한 점에서 만나지만 접선은 아니에요.':'점근선에 평행한 직선은 쌍곡선과 많아야 한 점에서 만나지만 접선은 아니에요.'):D>0?'D > 0: 서로 다른 두 점에서 만나요. n을 바꿔 접하는 순간을 찾아보세요.':'D < 0: 만나지 않아요.';
 publish({lab:'tangent',curve,m,n,A,B,C,D,count:xs.length,tangent});
}
draw();
