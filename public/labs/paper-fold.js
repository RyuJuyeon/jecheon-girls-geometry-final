import {panel,publish,fmt} from './labkit.js';
// 2차원 SVG 실험: 종이접기로 만드는 이차곡선.
// 접는 선은 늘 선분 AF의 수직이등분선이고, 접는 선들이 감싸는 곡선(포락선)이 이차곡선이 된다.
const el=document.querySelector('#lab-view');el.dataset.ready='svg';
const W=600,H=460,S=30,ox=300,oy=250;
const X=x=>ox+x*S,Y=y=>oy-y*S;
const MODES={
 parabola:{name:'포물선',F:[0,2],line:-2,note:'종이 아랫변(직선 l) 위의 점 A를 점 F에 겹치도록 접어요.'},
 ellipse:{name:'타원',O:[-2,0],R:8,F:[2,0],note:'원 위의 점 A를 원 안의 점 F에 겹치도록 접어요.'},
 hyperbola:{name:'쌍곡선',O:[-3,0],R:4,F:[3,0],note:'원 위의 점 A를 원 밖의 점 F에 겹치도록 접어요.'}
};
el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="종이접기로 생기는 접는 선과 이차곡선">
<rect x="10" y="10" width="${W-20}" height="${H-20}" rx="10" fill="#fffdf6" stroke="#e6dcc3"/>
<defs><clipPath id="paper"><rect x="10" y="10" width="${W-20}" height="${H-20}" rx="10"/></clipPath></defs>
<g clip-path="url(#paper)"><g id="creases" stroke="#9aa7bb" stroke-width="1"></g><path id="curve" fill="none" stroke="#7143b9" stroke-width="3" stroke-dasharray="8 6"/>
<line id="base" stroke="#142440" stroke-width="2.5"/><circle id="circle" fill="none" stroke="#142440" stroke-width="2.5"/>
<line id="crease" stroke="#d35400" stroke-width="3.5"/><line id="seg" stroke="#1f5fbf" stroke-width="1.5" stroke-dasharray="5 4"/>
<line id="pa" stroke="#1f7a4d" stroke-width="2.5"/><line id="pf" stroke="#1f7a4d" stroke-width="2.5"/></g>
<circle id="A" r="6" fill="#1f5fbf"/><circle id="F" r="6" fill="#b3261e"/><circle id="O" r="5" fill="#142440"/><circle id="P" r="6" fill="#1f7a4d" stroke="#fff" stroke-width="2"/>
<g font-size="15" font-weight="700" style="paint-order:stroke;stroke:#fffdf6;stroke-width:4px"><text id="tA" fill="#1f5fbf">A</text><text id="tF" fill="#b3261e">F</text><text id="tO" fill="#142440">O</text><text id="tP" fill="#1f7a4d">P</text><text id="tl" fill="#142440">l</text></g></svg>`;
const $=id=>el.querySelector('#'+id),set=(e,a)=>{for(const k in a)e.setAttribute(k,a[k])};
let mode='parabola',folds=24,pos=30,showCurve=false;
const ui=panel(document.querySelector('#lab-panel'));
ui.heading('종이 접기');
ui.select({label:'만들 곡선',options:Object.entries(MODES).map(([k,m])=>[k,m.name]),value:mode,onInput:v=>{mode=v;draw()}});
const fs=ui.slider({label:'접은 횟수',min:0,max:72,step:1,value:folds,unit:'번',onInput:v=>{folds=v;draw()}});
ui.slider({label:'지금 접는 점 A의 위치',min:0,max:100,step:.5,value:pos,onInput:v=>{pos=v;draw()}});
ui.buttons([['한 번 더 접기',()=>{folds=Math.min(72,folds+1);fs.set(folds);draw()}],['많이 접기 (72번)',()=>{folds=72;fs.set(72);draw()}],['다 펴기',()=>{folds=0;fs.set(0);draw()}]]);
ui.toggle({label:'실제 곡선 겹쳐 보기',value:showCurve,onInput:v=>{showCurve=v;draw()}});
const out=ui.readouts([['pf','PF'],['pa','PA'],['key','변하지 않는 값']]);
const status=ui.status();
const note=document.createElement('p');note.className='lab-note';document.querySelector('#lab-panel').appendChild(note);
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sc=(a,k)=>[a[0]*k,a[1]*k],len=a=>Math.hypot(a[0],a[1]);
// 위치 t(0~100) → 기준선/원 위의 점 A
function pointA(m,t){if(mode==='parabola')return [-9.5+19*t/100,m.line];const th=Math.PI*2*t/100;return [m.O[0]+m.R*Math.cos(th),m.O[1]+m.R*Math.sin(th)]}
// 접는 선(AF의 수직이등분선)과, 그 선이 곡선에 닿는 점 P
function fold(m,A){const M=sc(add(A,m.F),.5),d=sub(m.F,A),u=[-d[1],d[0]];let P;
 if(mode==='parabola')P=[A[0],(A[0]**2)/(4*(m.F[1]-m.line)/2)+(m.F[1]+m.line)/2];
 else{const v=sub(A,m.O),dd=sub(M,m.O),den=v[0]*d[0]+v[1]*d[1];const s=(dd[0]*d[0]+dd[1]*d[1])/den;P=add(m.O,sc(v,s))}
 return {M,u,P}}
function seg(M,u,L=30){const n=len(u);if(n<1e-9)return null;const e=sc(u,L/n);return [add(M,e),sub(M,e)]}
function curvePath(m){const pts=[];if(mode==='parabola'){const p=(m.F[1]-m.line)/2,k=(m.F[1]+m.line)/2;for(let x=-10;x<=10.01;x+=.25)pts.push([x,x*x/(4*p)+k])}
 else if(mode==='ellipse'){const c=len(sub(m.F,m.O))/2,a=m.R/2,b=Math.sqrt(a*a-c*c),C=sc(add(m.O,m.F),.5);for(let t=0;t<=Math.PI*2+.01;t+=.05)pts.push([C[0]+a*Math.cos(t),C[1]+b*Math.sin(t)])}
 else{const c=len(sub(m.F,m.O))/2,a=m.R/2,b=Math.sqrt(c*c-a*a),C=sc(add(m.O,m.F),.5);let d='';for(const sgn of [1,-1]){const arm=[];for(let t=-2.2;t<=2.21;t+=.05)arm.push([C[0]+sgn*a*Math.cosh(t),C[1]+b*Math.sinh(t)]);d+=arm.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ')}return d}
 return pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ')}
const line=(e,a,b)=>set(e,{x1:X(a[0]),y1:Y(a[1]),x2:X(b[0]),y2:Y(b[1])});
const dot=(id,p,lab,dx=10,dy=-10)=>{set($(id),{cx:X(p[0]),cy:Y(p[1])});if(lab)set($(lab),{x:X(p[0])+dx,y:Y(p[1])+dy})};
function draw(){
 const m=MODES[mode];
 // 지난 접기 자국: 기준선/원 위에 고르게 놓인 점 A들
 let g='';for(let i=0;i<folds;i++){const A=pointA(m,mode==='parabola'?(i+.5)*100/folds:i*100/folds),{M,u}=fold(m,A),s=seg(M,u);if(s)g+=`<line x1="${X(s[0][0]).toFixed(1)}" y1="${Y(s[0][1]).toFixed(1)}" x2="${X(s[1][0]).toFixed(1)}" y2="${Y(s[1][1]).toFixed(1)}"/>`}
 $('creases').innerHTML=g;
 $('curve').setAttribute('d',showCurve?curvePath(m):'');
 const isP=mode==='parabola';
 $('base').style.display=isP?'':'none';$('tl').style.display=isP?'':'none';$('circle').style.display=isP?'none':'';$('O').style.display=isP?'none':'';$('tO').style.display=isP?'none':'';
 if(isP){line($('base'),[-10,m.line],[10,m.line]);set($('tl'),{x:X(9.3),y:Y(m.line)-8})}else{set($('circle'),{cx:X(m.O[0]),cy:Y(m.O[1]),r:m.R*S});dot('O',m.O,'tO',-18,20)}
 const A=pointA(m,pos),{M,u,P}=fold(m,A),s=seg(M,u);
 if(s)line($('crease'),s[0],s[1]);line($('seg'),A,m.F);line($('pa'),P,isP?A:A);line($('pf'),P,m.F);
 dot('A',A,'tA',8,18);dot('F',m.F,'tF',8,-10);dot('P',P,'tP',10,-10);
 const far=Math.abs(P[0])>9.6||Math.abs(P[1])>7.3;for(const id of ['P','tP','pa','pf'])$(id).style.display=far?'none':'';
 const PF=len(sub(P,m.F)),PA=len(sub(P,A));
 let key,keyVal,PO=null;
 if(isP){key=`PF = (P에서 l까지의 거리) = ${fmt(PF)}`;keyVal=PF-PA}
 else{PO=len(sub(P,m.O));if(mode==='ellipse'){keyVal=PO+PF;key=`PO + PF = ${fmt(keyVal)} (원의 반지름)`}else{keyVal=Math.abs(PO-PF);key=`|PO − PF| = ${fmt(keyVal)} (원의 반지름)`}}
 out.pf.textContent=fmt(PF);out.pa.textContent=fmt(PA);out.key.textContent=key;
 note.textContent=m.note+' 접는 선은 늘 선분 AF의 수직이등분선이에요.';
 status.textContent=folds<8?'몇 번 더 접어 보세요. 접는 선들이 어떤 모양을 감싸기 시작하나요?':`접는 선 ${folds}개가 ${m.name}을 감싸고 있어요. 주황색 접는 선은 초록 점 P에서 ${m.name}에 접해요.`;
 publish({lab:'paper-fold',mode,folds,A,P,PF,PA,PO,key:keyVal});
}
draw();
