import {create3d,panel,publish,fmt,COLORS,THREE} from './labkit.js';
// 3D 실험: 두 원뿔(꼭짓점을 맞댄 원뿔)을 평면으로 자르면 원·타원·포물선·쌍곡선이 나타난다.
// 원뿔의 축은 z축, 꼭짓점은 원점, 모선과 축이 이루는 각은 α. 평면은 z = h + x·tanβ (수평면과 이루는 각 β).
const view=create3d(document.querySelector('#lab-view'),{size:5,camera:[11,-12,6],target:[0,0,0],grid:false,axes:false});
const ui=panel(document.querySelector('#lab-panel'));
const HC=4.2;let alpha=30,beta=20,h=1.5;
let coneMesh=null;
function buildCone(){if(!view)return;if(coneMesh){view.scene.remove(coneMesh);coneMesh.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}
 const g=new THREE.Group(),r=HC*Math.tan(alpha*Math.PI/180),N=64;
 for(const s of [1,-1]){const pos=[];for(let i=0;i<N;i++){const a0=i/N*Math.PI*2,a1=(i+1)/N*Math.PI*2;pos.push(0,0,0,r*Math.cos(a0),r*Math.sin(a0),s*HC,r*Math.cos(a1),r*Math.sin(a1),s*HC)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#9db8e6',transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false})));
  const rim=[];for(let i=0;i<=N;i++){const a0=i/N*Math.PI*2;rim.push(new THREE.Vector3(r*Math.cos(a0),r*Math.sin(a0),s*HC))}g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(rim),new THREE.LineBasicMaterial({color:'#5f7fb5'})));
  for(let i=0;i<12;i++){const a0=i/12*Math.PI*2;g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(r*Math.cos(a0),r*Math.sin(a0),s*HC)]),new THREE.LineBasicMaterial({color:'#b9c9e6'})))}}
 view.scene.add(g);coneMesh=g}
function kind(){const crit=90-alpha;if(beta<.5)return '원';if(Math.abs(beta-crit)<.5)return '포물선';return beta<crit?'타원':'쌍곡선'}
// 각 모선(방향각 φ) 위에서 평면과 만나는 점: t(sinα cosφ, sinα sinφ, cosα), t = h/(cosα − tanβ sinα cosφ)
function section(){const A=alpha*Math.PI/180,B=beta*Math.PI/180,pts=[];for(let i=0;i<=720;i++){const f=i/720*Math.PI*2,den=Math.cos(A)-Math.tan(B)*Math.sin(A)*Math.cos(f);if(Math.abs(den)<1e-9){pts.push(null);continue}const t=h/den,p=[t*Math.sin(A)*Math.cos(f),t*Math.sin(A)*Math.sin(f),t*Math.cos(A)];pts.push(Math.abs(p[2])<=HC?p:null)}return pts}
ui.heading('원뿔과 자르는 평면');
const bs=ui.slider({label:'평면의 기울기 β (수평면과 이루는 각)',min:0,max:88,step:1,value:beta,unit:'°',onInput:v=>{beta=v;draw()}});
ui.slider({label:'모선과 축이 이루는 각 α',min:20,max:40,step:1,value:alpha,unit:'°',onInput:v=>{alpha=v;buildCone();draw()}});
ui.slider({label:'평면의 높이 h (꼭짓점에서)',min:.5,max:2.5,step:.1,value:h,onInput:v=>{h=v;draw()}});
ui.buttons([['원',()=>{beta=0;bs.set(0);draw()}],['타원',()=>{beta=Math.round((90-alpha)/2);bs.set(beta);draw()}],['포물선',()=>{beta=90-alpha;bs.set(beta);draw()}],['쌍곡선',()=>{beta=Math.min(88,90-alpha+15);bs.set(beta);draw()}]]);
const out=ui.readouts([['b','평면의 기울기 β'],['crit','모선의 기울기 (90° − α)'],['kind','단면의 모양'],['nappes','잘린 원뿔']]);
const status=ui.status();
ui.note('평면의 기울기 β와 모선의 기울기 90° − α를 비교해 보세요. 모선은 원뿔의 꼭짓점과 밑면의 둘레를 잇는 선분이에요.');
function draw(){
 const k=kind(),pts=section(),crit=90-alpha,both=k==='쌍곡선';
 out.b.textContent=fmt(beta)+'°';out.crit.textContent=fmt(crit)+'°';out.kind.textContent=k;out.nappes.textContent=both?'위·아래 두 원뿔 모두':'위쪽 원뿔 하나';
 status.textContent={원:'평면이 수평이면 단면은 원이에요.',타원:'평면이 모선보다 덜 기울어 있어 한쪽 원뿔을 둘러 자르면 타원이 돼요.',포물선:'평면이 모선과 평행해요! 이때 단면은 포물선이에요.',쌍곡선:'평면이 모선보다 더 기울어 두 원뿔을 모두 자르면 쌍곡선이 돼요.'}[k];
 if(view){view.clear();const B=beta*Math.PI/180;view.plane([-Math.sin(B),0,Math.cos(B)],h*Math.cos(B),[0,0,h],4.6,'#f0c36d',.35);
  const color={원:COLORS.good,타원:COLORS.c,포물선:COLORS.b,쌍곡선:COLORS.warn}[k];
  for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i];if(p&&q&&Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<.8){view.line(p,q,color,{width:3});if(i%3===0)view.point(p,color,.05)}}
  view.point([0,0,0],COLORS.ink,.07);view.render()}
 publish({lab:'cone-section',alpha,beta,h,kind:k,points:pts.filter(Boolean).length});
}
buildCone();draw();
