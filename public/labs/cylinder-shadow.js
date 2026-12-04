import {panel,publish,fmt} from './labkit.js';
// 햇빛과 원기둥의 그림자. 원작: 제천여고 류주연 선생님의 '햇빛과 원기둥의 그림자'를 사이트의 실험 형식으로 옮겼다.
// 반지름 1, 높이 2인 원기둥 · 평평한 지면 · 불투명한 원기둥 · 평행광 가정.
const el=document.querySelector('#lab-view');el.dataset.ready='svg';
el.innerHTML=`<div class="cyl-views"><figure><figcaption>입체로 보기</figcaption><svg id="space" class="cyl-svg" role="img" aria-label="원기둥과 지면에 생기는 그림자의 입체도"></svg></figure><figure><figcaption>바로 위에서 보기</figcaption><svg id="plan" class="cyl-svg" role="img" aria-label="그림자와 원기둥 밑면의 겹침을 보여 주는 평면도"></svg></figure><figure class="wide"><figcaption>옆에서 보기 · 햇빛과 지면 사이의 각 θ</figcaption><svg id="side" class="cyl-svg" role="img" aria-label="원기둥의 옆모습과 햇빛이 지면과 이루는 각"></svg></figure></div>`;
const style=document.createElement('style');style.textContent='.cyl-views{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px;background:#f5f6f1}.cyl-views figure{margin:0;background:#fff;border:1px solid #dce3d9;border-radius:10px;min-width:0}.cyl-views figure.wide{grid-column:1/-1}.cyl-views figcaption{font-size:14px;font-weight:600;padding:8px 12px 0;color:#213b39}.cyl-svg{display:block;width:100%;height:240px}.cyl-svg text{font-size:13px;fill:#213b39}@media(max-width:600px){.cyl-views{grid-template-columns:1fr}.cyl-svg{height:220px}}';document.head.appendChild(style);
const $=id=>el.querySelector('#'+id),NS='http://www.w3.org/2000/svg';
let angle=60,half=true,trans=false,rays=true;
function mk(tag,attrs={},text){const n=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text!==undefined)n.textContent=text;return n}
function add(svg,tag,attrs,text){const n=mk(tag,attrs,text);svg.append(n);return n}
function path(points){return points.map((p,i)=>(i?'L':'M')+p.map(n=>n.toFixed(3)).join(',')).join(' ')+' Z'}
function arc(cx,a,b,z=0){return Array.from({length:81},(_,i)=>{const t=a+(b-a)*i/80;return [cx+Math.cos(t),Math.sin(t),z]})}
function drawSide(d){
 const svg=$('side'),w=svg.clientWidth||500,h=svg.clientHeight||240;svg.replaceChildren();svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
 const a=angle*Math.PI/180,cut=d>8,D=cut?8:d,s=Math.min(52,(w-90)/(D+2)),left=(w-(D+2)*s)/2,ground=h-50,right=left+2*s,tip=right+D*s;
 const line=(x1,y1,x2,y2,attrs={})=>add(svg,'line',{x1,y1,x2,y2,stroke:'#657872','stroke-width':1.5,...attrs});
 const label=(x,y,text,attrs={})=>add(svg,'text',{x,y,...attrs},text);
 const defs=add(svg,'defs'),marker=mk('marker',{id:'sideArrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto'});marker.append(mk('path',{d:'M0 0 L10 5 L0 10 Z',fill:'#d58a2d'}));defs.append(marker);
 line(20,ground,w-20,ground,{stroke:'#36786c'});line(right,ground,tip,ground,{stroke:'#78899b','stroke-width':7});
 add(svg,'rect',{x:left,y:ground-2*s,width:2*s,height:2*s,fill:trans?'#9bc3a650':'#9bc3a6',stroke:'#36786c','stroke-width':1.8});
 label(left-9,ground-s,'2',{'text-anchor':'end'});label(w-23,ground+22,'지면',{'text-anchor':'end'});label(22,24,`θ = ${angle.toFixed(1)}°`,{'font-weight':600});
 const endY=cut?ground-2*s+D*s*Math.tan(a):ground;
 line(right,ground-2*s,tip,endY,{stroke:'#d58a2d','stroke-width':2,'marker-end':'url(#sideArrow)'});
 let vx=tip,vy=ground,r=28;
 if(cut){vx=w-40;vy=80;r=24;label(w-22,24,'각도 확대',{'text-anchor':'end'});line(vx-100,vy,vx+8,vy);line(vx-100*Math.cos(a),vy-100*Math.sin(a),vx,vy,{stroke:'#d58a2d','stroke-width':2,'marker-end':'url(#sideArrow)'})}
 if(angle>0){const ax=vx-r,ay=vy,bx=vx-r*Math.cos(a),by=vy-r*Math.sin(a);add(svg,'path',{d:`M ${ax} ${ay} A ${r} ${r} 0 0 1 ${bx} ${by}`,fill:'none',stroke:'#d58a2d','stroke-width':2.5});label(vx-(r+16)*Math.cos(a/2),vy-(r+16)*Math.sin(a/2)-3,'θ',{'text-anchor':'middle'})}
 if(!cut){line(right,ground+30,tip,ground+30);for(const x of [right,tip])line(x,ground+25,x,ground+35);label((right+tip)/2,ground+46,`d = ${d.toFixed(3)}`,{'text-anchor':'middle'})}
}
function draw3(svg,top,d){const w=svg.clientWidth||400,h=svg.clientHeight||240;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.replaceChildren();
 const cut=!Number.isFinite(d)||d>8,D=cut?8:d,scale=Math.min((w-50)/(Math.max(D,2)+4),top?58:52),ox=w/2-D*scale*(top?.5:.47),oy=top?h/2-8:h*.67;
 const P=([x,y,z=0])=>top?[ox+x*scale,oy+y*scale]:[ox+(x*.94+y*.46)*scale,oy+(x*.22-y*.38-z*.92)*scale];
 const poly=(points,attrs)=>add(svg,'path',{d:path(points.map(P)),...attrs});
 const line=(a,b,attrs={})=>{const A=P(a),B=P(b);return add(svg,'line',{x1:A[0],y1:A[1],x2:B[0],y2:B[1],stroke:'#657872','stroke-width':1.3,...attrs})};
 const label=(p,s,attrs={})=>{const q=P(p);add(svg,'text',{x:q[0],y:q[1],...attrs},s)};
 const defs=add(svg,'defs');const marker=mk('marker',{id:top?'arrowP':'arrowS',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto'});marker.append(mk('path',{d:'M 0 0 L 10 5 L 0 10 Z',fill:'#d58a2d'}));defs.append(marker);
 if(!top){poly([[-1.5,-1.7,0],[D+1.3,-1.7,0],[D+1.3,1.7,0],[-1.5,1.7,0]],{fill:'#f0f3ed',stroke:'#dfe5dd'})}
 const capsule=cut?[...arc(0,Math.PI/2,Math.PI*1.5),[D,-1,0],[D,1,0]]:[...arc(0,Math.PI/2,Math.PI*1.5),...arc(D,-Math.PI/2,Math.PI/2)];
 poly(capsule,{fill:'#c5ced9',stroke:'#78899b','stroke-width':1.5});
 if(half&&!cut){poly([[D,0,0],...arc(D,-Math.PI/2,Math.PI/2)],{fill:'#edbc70',stroke:'#d58a2d','stroke-width':1.5});line([D,-1,0],[D,1,0],{stroke:'#a96815','stroke-dasharray':'4 3'})}
 if(top){poly(arc(0,0,Math.PI*2),{fill:trans?'#9bc3a640':'#9bc3a6',stroke:'#36786c','stroke-width':2});
  if(trans&&half&&!cut){const clip=mk('clipPath',{id:'baseClip'});clip.append(mk('path',{d:path(arc(0,0,Math.PI*2).map(P))}));defs.append(clip);const pat=mk('pattern',{id:'hatch',width:7,height:7,patternUnits:'userSpaceOnUse'});pat.append(mk('path',{d:'M 0 7 L 7 0',stroke:'#a96815','stroke-width':1.5}));defs.append(pat);poly([[D,0,0],...arc(D,-Math.PI/2,Math.PI/2)],{fill:'url(#hatch)','clip-path':'url(#baseClip)'})}
  line([0,0,0],[D,0,0],{'stroke-dasharray':'4 3',stroke:'#213b39'});for(const [x,s,dy] of [[0,'O',18],[D,'C',-10]]){const q=P([x,0,0]);add(svg,'circle',{cx:q[0],cy:q[1],r:3,fill:'#213b39'});label([x,0,0],s,{dy,'text-anchor':'middle'})}
 }else{const tg=Math.atan2(.46,.94),l=tg+Math.PI,r=tg+Math.PI*2;poly([...arc(0,l,r,0),...arc(0,r,l,2)],{fill:trans?'#9bc3a650':'#9bc3a6',stroke:'#36786c','stroke-width':1.5});poly(arc(0,tg,tg+Math.PI*2,2),{fill:trans?'#cde1b750':'#cde1b7',stroke:'#36786c','stroke-width':1.8});if(trans)poly(arc(0,tg,tg+Math.PI*2,0),{fill:'none',stroke:'#36786c','stroke-dasharray':'4 3'});
  if(rays){for(const y of [-.65,.65]){const x=Math.sqrt(1-y*y);const end=cut?[D,y,angle===0?2:Math.max(0,2-(D-x)*Math.tan(angle*Math.PI/180))]:[x+d,y,0];line([x,y,2],end,{stroke:'#d58a2d','stroke-width':1.6,'marker-end':'url(#arrowS)'})}}}
 if(cut)add(svg,'text',{x:w-12,y:22,'text-anchor':'end'},angle===0?'0° · 끝없이 이어지는 그림자':'긴 그림자 · 끝부분 생략');
}
const ui=panel(document.querySelector('#lab-panel'));
ui.heading('햇빛의 각도 (반지름 1, 높이 2인 원기둥)');
const as=ui.slider({label:'햇빛과 지면 사이의 각 θ',min:0,max:90,step:.1,value:angle,unit:'°',onInput:v=>{angle=v;render()}});
const crit=Math.atan(2)*180/Math.PI;
ui.buttons([['30°',()=>go(30)],['60°',()=>go(60)],['경계각 ≈ 63.4°',()=>go(crit)],['75°',()=>go(75)],['90°',()=>go(90)]]);
function go(v){angle=v;as.set(v);render()}
ui.toggle({label:'끝부분 반원 강조',value:half,onInput:v=>{half=v;render()}});
ui.toggle({label:'원기둥을 투명하게',value:trans,onInput:v=>{trans=v;render()}});
ui.toggle({label:'햇빛 경로',value:rays,onInput:v=>{rays=v;render()}});
const out=ui.readouts([['d','중심의 이동 거리 OC = 2 / tan θ'],['area','원기둥 밖에 드러난 그림자 넓이 = 4 / tan θ']]);
const status=ui.status();
ui.note('원작: 제천여고 류주연 선생님의 「햇빛과 원기둥의 그림자」. 60° → 경계각 → 75° 순서로 바꾸며 주황색 반원을 관찰해 보세요.');
function render(){const d=angle===0?Infinity:angle>=90?0:2/Math.tan(angle*Math.PI/180),area=Number.isFinite(d)?2*d:Infinity;
 out.d.textContent=Number.isFinite(d)?fmt(d,3):'∞';out.area.textContent=Number.isFinite(area)?fmt(area,3):'∞';
 let s;if(angle===0)s='햇빛이 지면과 나란해요. 그림자가 끝없이 이어져요.';else if(angle>=90)s='햇빛이 수직으로 내려와요. 반원 전체가 밑면 아래에 겹쳐 바깥에 드러나는 그림자가 없어요.';else if(Math.abs(d-1)<1e-3)s='경계예요. OC = 반지름 = 1. 반원의 지름이 밑면에 닿아요.';else if(d>1)s='OC > 반지름: 끝부분 반원 전체가 원기둥 밖에 드러나요.';else s='OC < 반지름: 끝부분 반원의 일부가 밑면 아래에 가려져요. 투명하게 보기로 겹침을 확인하세요.';
 status.textContent=s;draw3($('space'),false,d);draw3($('plan'),true,d);drawSide(d);
 publish({lab:'cylinder-shadow',angle,d,area});}
let lastW=0;new ResizeObserver(()=>{const w=Math.round($('space').clientWidth);if(Math.abs(w-lastW)>2){lastW=w;render()}}).observe($('space'));render();
