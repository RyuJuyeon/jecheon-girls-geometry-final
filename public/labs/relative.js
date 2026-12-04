import {panel,publish,fmt} from './labkit.js';
// 2차원 SVG 실험: 상대 속도 = (물체의 속도) − (관찰자의 속도). 동쪽이 +x, 북쪽이 +y (단위: km/h)
const el=document.querySelector('#lab-view');el.dataset.ready='svg';
const W=600,H=460,ox=300,oy=240,S=3;// 1 km/h = 3px
const X=x=>ox+x*S,Y=y=>oy-y*S;
const colors={car:'#1f5fbf',bike:'#d35400',rel:'#b3261e'};
el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="자동차와 자전거의 속도, 자동차에서 본 자전거의 상대 속도 벡터"><defs>${Object.entries(colors).map(([id,c])=>`<marker id="ar-${id}" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="13" refY="8" orient="auto" viewBox="0 0 16 16"><path d="M0 0L16 8L0 16Z" fill="${c}"/></marker>`).join('')}</defs>
<g stroke="#e3e8f0">${Array.from({length:13},(_,i)=>`<line x1="${X(-60+i*10)}" y1="${Y(-70)}" x2="${X(-60+i*10)}" y2="${Y(70)}"/>`).join('')}${Array.from({length:15},(_,i)=>`<line x1="${X(-90)}" y1="${Y(-70+i*10)}" x2="${X(90)}" y2="${Y(-70+i*10)}"/>`).join('')}</g>
<line x1="${X(-95)}" y1="${oy}" x2="${X(95)}" y2="${oy}" stroke="#9aa7bb"/><line x1="${ox}" y1="${Y(-75)}" x2="${ox}" y2="${Y(75)}" stroke="#9aa7bb"/>
<g font-size="14" fill="#52627b"><text x="${ox+6}" y="${Y(72)}">북</text><text x="${ox+6}" y="${Y(-72)+12}">남</text><text x="${X(90)-6}" y="${oy-8}">동</text><text x="${X(-95)}" y="${oy-8}">서</text></g>
<line id="tri" stroke="${colors.rel}" stroke-width="2.5" stroke-dasharray="7 6" marker-end="url(#ar-rel)"/>
<line id="vc" stroke="${colors.car}" stroke-width="4" marker-end="url(#ar-car)"/><line id="vb" stroke="${colors.bike}" stroke-width="4" marker-end="url(#ar-bike)"/><line id="vr" stroke="${colors.rel}" stroke-width="5" marker-end="url(#ar-rel)"/>
<circle cx="${ox}" cy="${oy}" r="5" fill="#142440"/>
<g style="paint-order:stroke;stroke:#ffffff;stroke-width:4px;stroke-linejoin:round" font-size="15" font-weight="700"><text id="lc" fill="${colors.car}">자동차</text><text id="lb" fill="${colors.bike}">자전거</text><text id="lr" fill="${colors.rel}">차에서 본 자전거</text></g></svg>`;
const $=id=>el.querySelector('#'+id),set=(e,a)=>{for(const k in a)e.setAttribute(k,a[k])};
const START={car:[0,40],bike:[30,0]};
let car=[...START.car],bike=[...START.bike];
const ui=panel(document.querySelector('#lab-panel'));
ui.heading('속도 벡터 (동쪽 성분, 북쪽 성분) · km/h');
const vc=ui.vector({label:'자동차의 속도',value:car,min:-60,max:60,onInput:v=>{car=v;draw()}});
const vb=ui.vector({label:'자전거의 속도',value:bike,min:-60,max:60,onInput:v=>{bike=v;draw()}});
ui.buttons([['처음 상황',()=>{car=[...START.car];bike=[...START.bike];vc.set(car);vb.set(bike);draw()}],['나란히 같은 속도',()=>{car=[0,20];bike=[0,20];vc.set(car);vb.set(bike);draw()}],['마주 보고 달리기',()=>{car=[0,40];bike=[0,-20];vc.set(car);vb.set(bike);draw()}]]);
const out=ui.readouts([['rel','차에서 본 자전거의 속도 (자전거 − 자동차)'],['speed','그 속력'],['dir','보이는 방향'],['back','자전거에서 본 자동차의 속도']]);
const status=ui.status();
ui.note('상대 속도 = (보는 대상의 속도) − (관찰자의 속도). 점선은 자동차 벡터의 끝에서 자전거 벡터의 끝으로 가는 같은 벡터예요.');
function compass(v){if(Math.hypot(...v)<1e-9)return '멈춰 있는 것처럼 보여요';const deg=(Math.atan2(v[1],v[0])*180/Math.PI+360)%360,names=['동쪽','북동쪽','북쪽','북서쪽','서쪽','남서쪽','남쪽','남동쪽'];return names[Math.round(deg/45)%8]}
const vec=(id,a,b)=>set($(id),{x1:X(a[0]),y1:Y(a[1]),x2:X(b[0]),y2:Y(b[1])});
function lbl(id,p,dx=8,dy=-8){set($(id),{x:X(p[0])+dx,y:Y(p[1])+dy})}
function draw(){
 const rel=[bike[0]-car[0],bike[1]-car[1]],speed=Math.hypot(...rel);
 vec('vc',[0,0],car);vec('vb',[0,0],bike);vec('vr',[0,0],rel);vec('tri',car,bike);
 for(const id of ['vc','vb','vr','tri'])$(id).style.visibility='visible';
 if(Math.hypot(...car)<1e-9)$('vc').style.visibility='hidden';if(Math.hypot(...bike)<1e-9)$('vb').style.visibility='hidden';if(speed<1e-9){$('vr').style.visibility='hidden';$('tri').style.visibility='hidden'}
 lbl('lc',car);lbl('lb',bike);lbl('lr',rel,8,18);
 out.rel.textContent=`(${fmt(rel[0])}, ${fmt(rel[1])})`;out.speed.textContent=`${fmt(speed,3)} km/h`;out.dir.textContent=compass(rel);out.back.textContent=`(${fmt(-rel[0])}, ${fmt(-rel[1])})`;
 status.textContent=speed<1e-9?'두 속도가 같으면 차 안에서는 자전거가 멈춰 있는 것처럼 보여요.':`차 안에서는 자전거가 ${compass(rel)}으로 시속 ${fmt(speed,3)} km로 움직이는 것처럼 보여요.`;
 publish({lab:'relative',car,bike,rel,speed,direction:compass(rel)});
}
draw();
