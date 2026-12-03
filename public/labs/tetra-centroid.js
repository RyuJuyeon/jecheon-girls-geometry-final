import {create3d,panel,publish,fmt,COLORS,vec,pt} from './labkit.js';
// 사면체의 네 꼭짓점과 마주 보는 면의 무게중심을 잇는 선분, 그리고 그 선분을 k : 1로 내분하는 점.
const view=create3d(document.querySelector('#lab-view'),{size:4,camera:[9,-8,7],target:[1.5,1.5,1.5]});
const ui=panel(document.querySelector('#lab-panel'));
const START={A:[0,0,3],B:[3,0,0],C:[0,3,0],D:[3,3,3]};
let P={...START},k=2;
const NAMES=['A','B','C','D'],FACE_COLORS=[COLORS.a,COLORS.b,COLORS.c,COLORS.good];
ui.heading('꼭짓점과 내분 비율');
const inputs=NAMES.map(n=>ui.vector({label:`꼭짓점 ${n}`,value:P[n],min:-4,max:4,onInput:x=>{P[n]=x;draw()}}));
const ks=ui.slider({label:'내분 비율 k (꼭짓점 쪽 : 면 쪽 = k : 1)',min:1,max:4,step:.5,value:k,onInput:x=>{k=x;draw()}});
ui.buttons([['2 : 1',()=>{k=2;ks.set(2);draw()}],['3 : 1',()=>{k=3;ks.set(3);draw()}],['4 : 1',()=>{k=4;ks.set(4);draw()}],['처음 사면체',()=>{P={...START};NAMES.forEach((n,i)=>inputs[i].set(P[n]));draw()}]]);
const out=ui.readouts([['g1','G₁ (면 BCD의 무게중심)'],['g2','G₂ (면 ACD)'],['g3','G₃ (면 ABD)'],['g4','G₄ (면 ABC)'],['spread','네 내분점이 흩어진 정도'],['mean','네 꼭짓점 좌표의 평균']]);
const status=ui.status();
ui.note('k : 1로 내분하는 점 = (꼭짓점 + k × 면의 무게중심) ÷ (k + 1)');
function draw(){
 const V=NAMES.map(n=>P[n]);
 const G=V.map((_,i)=>vec.scale(V.filter((__,j)=>j!==i).reduce(vec.add,[0,0,0]),1/3));
 const Q=V.map((v,i)=>vec.scale(vec.add(v,vec.scale(G[i],k)),1/(k+1)));
 const mean=vec.scale(V.reduce(vec.add,[0,0,0]),1/4);
 let spread=0;for(const a of Q)for(const b of Q)spread=Math.max(spread,vec.norm(vec.sub(a,b)));
 const vol=Math.abs(vec.dot(vec.sub(V[1],V[0]),vec.cross(vec.sub(V[2],V[0]),vec.sub(V[3],V[0]))))/6;
 ['g1','g2','g3','g4'].forEach((key,i)=>out[key].textContent=pt(G[i]));out.spread.textContent=fmt(spread,3);out.mean.textContent=pt(mean);
 const meet=spread<1e-9;
 status.textContent=vol<1e-9?'네 점이 한 평면 위에 있어 사면체가 아니에요. 꼭짓점을 바꿔 주세요.':meet?`네 점이 한 점 ${pt(Q[0])}에 모였어요! 이 점을 네 꼭짓점의 평균과 비교해 보세요.`:`k = ${fmt(k)}일 때 네 점이 한 점에 모이지 않아요. 비율을 바꿔 보세요.`;
 if(view){view.clear();
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)view.line(V[i],V[j],COLORS.ink);
  V.forEach((v,i)=>{view.point(v,COLORS.ink,.1);view.label(NAMES[i],vec.add(v,[0,0,.4]))});
  G.forEach((g,i)=>{view.line(V[i],g,FACE_COLORS[i],{dashed:true});view.point(g,FACE_COLORS[i],.08);view.label('G'+'₁₂₃₄'[i],vec.add(g,[0,0,-.35]),FACE_COLORS[i],.55);view.point(Q[i],meet?COLORS.warn:FACE_COLORS[i],meet?.13:.07)});
  view.render()}
 publish({lab:'tetra-centroid',vertices:V,G,Q,k,spread,meet,mean});
}
draw();
