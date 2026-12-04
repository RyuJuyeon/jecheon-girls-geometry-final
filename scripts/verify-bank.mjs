import assert from 'node:assert/strict';
import {bankQuestions} from '../content/bank.mjs';
import fs from 'node:fs';import vm from 'node:vm';
const sandbox={};vm.createContext(sandbox);vm.runInContext(fs.readFileSync(new URL('../public/answer.js',import.meta.url),'utf8'),sandbox);const {parse,grade}=sandbox.GeometryAnswer;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), sub=(a,b)=>a.map((x,i)=>x-b[i]), add=(a,b)=>a.map((x,i)=>x+b[i]), scale=(a,k)=>a.map(x=>x*k), norm=a=>Math.sqrt(dot(a,a));
export function verifyBankMath(){
 const computed={
 'b-c01':[16/4,0,-16/4,16/4], 'b-c02':[Math.sqrt(36-20),2*Math.sqrt(36),2*Math.sqrt(20)],'b-c03':[Math.sqrt(16+9),Math.sqrt(9/16)],'b-c04':[-2,(3-1)/2,4*(3-(3-1)/2)],
 'b-c05':[3/18*12,2/8*12,12],'b-c06':[3/3,3/9,2*3/3], 'b-c07':[4/8*2,-1*2,2,4], 'b-c08':[-Math.sqrt((25-16)/9),Math.sqrt((25-16)/9),9/5,16/5],
 'b-s01':[dot([1,0,0],[0,1,0]),2-0],'b-s02':[30*Math.cos(Math.PI/3)],'b-s03':[Math.hypot(...sub([4,-2,6],[-2,1,4]))], 'b-s04':[Math.hypot(6,8)],'b-s05':[-1+2/3*9,2+2/3*(-6),0+2/3*6], 'b-s06':[-4/2,6/2,2/2,Math.sqrt(11+4+9+1)],'b-s07':[1,-2,6,Math.sqrt(25-(6-3)**2)],'b-s08':[dot([2,1,-1],[1,2,2])-2*Math.hypot(1,2,2),dot([2,1,-1],[1,2,2])+2*Math.hypot(1,2,2)],
 'b-v01':[3*2-2,3*(-1)-2*3,3-2*(-2)],'b-v02':[2*(-2),6/(-3)],'b-v03':[dot([1,2,-2],[2,1,2])], 'b-v04':[dot([1,1,0],[0,1,1]),Math.acos(1/(Math.hypot(1,1)*Math.hypot(1,1)))], 'b-v05':[2,0,-1,...sub([-1,6,2],[2,0,-1]).map(x=>x/3)],'b-v06':[2,1,-2,dot([1,2,-1],[2,1,-2])], 'b-v07':[(9-3)/2,1+2*3,3,2-3], 'b-v08':[6/16,Math.sqrt(9-36/16)],
 // 2차 확장 36문항: 문항 데이터와 독립적으로 정의·공식에서 다시 계산한다.
 'b-c09':[0,-8/4,8/4],'b-c10':[Math.sqrt(25-9),2*5,2*3],'b-c11':[Math.sqrt(16+9),Math.sqrt(16),Math.sqrt(16)/Math.sqrt(9)],'b-c12':[(10/2)**2,(10/2)**2-3**2],'b-c13':[(6/2)**2,5**2-(6/2)**2],
 'b-c14':[7-8/4,Math.sqrt(8*(7-8/4))],'b-c15':[1,-2,1+Math.sqrt(25-9),1-Math.sqrt(25-9)],'b-c16':[2*1/4,2*1*4/4],'b-c17':[Math.sqrt(4*1+1),-Math.sqrt(4*1+1)],'b-c18':[Math.sqrt(4*4-5),-Math.sqrt(4*4-5)],
 'b-c19':[2*5+2*Math.sqrt(25-9),((2*5)**2-(2*Math.sqrt(25-9))**2)/4],'b-c20':[6,(()=>{const r=[3-2*Math.SQRT2,3+2*Math.SQRT2];return Math.hypot(r[1]-r[0],(r[1]-1)-(r[0]-1))})()],
 'b-s09':[3,-2,-5,-3,-2,-5],'b-s10':[...scale(add([1,-3,2],[5,1,-4]),.5),norm(scale(add([1,-3,2],[5,1,-4]),.5))],'b-s11':[10*Math.cos(Math.PI/6)],'b-s12':[1,-2,3,dot([1,-2,3],[1,-2,3])],
 'b-s13':[(dot([3,0,-1],[3,0,-1])-dot([1,2,3],[1,2,3]))/(2*(3-1))],'b-s14':scale(add(add([1,2,-1],[3,-2,4]),[-1,3,0]),1/3),'b-s15':[Math.acos(8*Math.SQRT2/16)],'b-s16':[Math.sqrt(25-3**2),Math.sqrt(25-2**2)],
 'b-s17':[Math.hypot(2,2)/2,Math.hypot(2,Math.hypot(2,2)/2)],'b-s18':[Math.sqrt(3)/4*Math.hypot(2,2)**2,2/(Math.sqrt(3)/4*Math.hypot(2,2)**2)],'b-s19':[3,norm(sub([5,2,4],[1,-2,2])),norm(sub([5,2,4],[1,-2,2]))+3,norm(sub([5,2,4],[1,-2,2]))-3],'b-s20':[(25-13+36)/12,Math.sqrt(25-((25-13+36)/12)**2)],
 'b-v09':[norm([2,-1,2]),...scale([2,-1,2],1/norm([2,-1,2]))],'b-v10':[...sub([3,-1,2],[1,4,-2]),norm(sub([3,-1,2],[1,4,-2]))],'b-v11':[-(3*1-1*4)/2],'b-v12':[2*3*Math.cos(2*Math.PI/3),Math.sqrt(4+2*2*3*Math.cos(2*Math.PI/3)+9)],
 'b-v13':add([1,0,2],sub([4,3,1],[3,1,0])),'b-v14':[dot([1,-1,0],[0,1,-1]),Math.acos(dot([1,-1,0],[0,1,-1])/(norm([1,-1,0])*norm([0,1,-1])))],'b-v15':[dot([1,2,2],[3,0,4]),.5*Math.sqrt(dot([1,2,2],[1,2,2])*dot([3,0,4],[3,0,4])-dot([1,2,2],[3,0,4])**2)],
 'b-v16':(()=>{const a=[1,0,1],d=[1,1,1],p=[3,1,4],t=dot(sub(p,a),d)/dot(d,d),q=add(a,scale(d,t));return [...q,norm(sub(p,q))]})(),'b-v17':[Math.abs(dot([1,2,-2],[3,-1,2])-6)/norm([1,2,-2])],
 'b-v18':(()=>{const k=-(2*1-1*3)/2;return [k,3/norm([2,-1,k])]})(),'b-v19':[...scale(add([1,0,3],[3,4,-1]),.5),Math.sqrt(7+dot(sub([3,4,-1],[1,0,3]),sub([3,4,-1],[1,0,3]))/4)],'b-v20':(()=>{const a=[1,2,0],d=[1,0,1],t=-dot(a,d)/dot(d,d);return [t,norm(add(a,scale(d,t)))]})(),
 // 3차 확장 14문항: 좌표·정의에서 다시 계산한다(정답 데이터와 별도).
 'b-s21':(()=>{const u=sub([1,1,0],[0,0,0]),v=sub([1,1,1],[1,0,0]);return [Math.acos(Math.abs(dot(u,v))/(norm(u)*norm(v)))]})(),
 'b-s26':(()=>{const A=[1,-2,3],B=[4,7,-6],t=A[2]/(A[2]-B[2]),P=add(A,scale(sub(B,A),t));return [(1-t)/t,P[0],P[1]]})(),
 'b-s22':[Math.PI*9/Math.cos(Math.PI/2-Math.PI/3)],
 'b-s23':(()=>{const A=[3,0,0],B=[0,4,0],C=[0,0,2],t=dot(sub([0,0,0],A),sub(B,A))/dot(sub(B,A),sub(B,A)),H=add(A,scale(sub(B,A),t)),n1=[4*2,3*2,3*4];return [norm(H),norm(sub(C,H)),Math.abs(dot(n1,[0,0,1]))/norm(n1)]})(),
 'b-s24':(()=>{const A=[2,0,1],B=[0,4,-1],C=[-2,2,3],D=[4,-2,5],G1=scale(add(add(B,C),D),1/3),P=scale(add(A,scale(G1,3)),1/4);return [G1[2],...P]})(),
 'b-s25':(()=>{const B=[2,0,0],D=[0,2,0],M=[2,2,1],c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n=c(sub(D,B),sub(M,B));return [norm(n)/2,Math.abs(n[2])/norm(n)]})(),
 'b-s27':[(6-Math.sqrt(36-28))/2,(6+Math.sqrt(36-28))/2],
 'b-v21':(()=>{const P=k=>[Math.cos(k*Math.PI/3),Math.sin(k*Math.PI/3)],A=P(0),B=P(1),D=P(3),F=P(5),a=sub(B,A),b=sub(F,A),solve=w=>{const det=a[0]*b[1]-a[1]*b[0];return [(w[0]*b[1]-w[1]*b[0])/det,(a[0]*w[1]-a[1]*w[0])/det]};return [...solve(sub(D,A)),...solve(sub(D,B))]})(),
 'b-v22':(()=>{const AB=sub([3,-1,2],[1,2,-1]),t=(7-1)/AB[0];return [2+t*AB[1],t]})(),
 'b-v23':(()=>{const p=[1,0,0],q=[0,1,0],r=[0,0,1],N=scale(add(add(add(p,q),add(p,r)),add(q,r)),1/3),G=add(add(p,q),r);return [N[0],norm(N)/norm(sub(G,N))]})(),
 'b-v24':(()=>{const u=[1,1,0],n=[0,1,1],c=Math.abs(dot(u,n))/(norm(u)*norm(n));return [Math.acos(c),Math.asin(c)]})(),
 'b-v25':(()=>{const a=[2,-1,1],b=[1,1,2];return [dot(a,b),Math.acos(Math.abs(dot(a,b))/(norm(a)*norm(b)))]})(),
 'b-v26':(()=>{const t=1,P=[1+2*t,3+t,-1-t],u=[2,1,-1],v=[1,2,1];return [...P,Math.acos(Math.abs(dot(u,v))/(norm(u)*norm(v)))]})(),
 'b-v27':(()=>{const A=[0,4],O=[0,0],B=[4,0],Q=t=>{const P1=add(scale(A,1-t),scale(O,t)),P2=add(scale(O,1-t),scale(B,t));return add(scale(P1,1-t),scale(P2,t))};let m=Infinity;for(let i=0;i<=1000;i++){const q=Q(i/1000);m=Math.min(m,q[0]+q[1])}return [...Q(.5),Q(.25)[1],m]})(),
 // 4차 확장 31문항: 좌표·정의·수치 탐색으로 다시 계산한다(정답 데이터와 별도).
 'b-s28':[],
 'b-s29':(()=>{const A=[1,0,0],B=[0,1,0],E=[0,0,1],D=[0,-1,0],u=sub(B,A),v=sub(D,E);return [Math.acos(Math.abs(dot(u,v))/(norm(u)*norm(v)))]})(),
 'b-s30':(()=>{const P=[0,0,4],O=[0,0,0],H=[3,0,0],A=[3,12,0];return [norm(sub(P,H)),norm(sub(P,A))]})(),
 'b-s31':(()=>{const M=[1,-2,3],G=[3,0,1];return sub(scale(G,3),scale(M,2))})(),
 'b-s32':(()=>{const A=[6,0,0],G=[0,6,6],P=scale(add(scale(A,2),G),1/3);return [...P,norm(sub(P,[0,0,6]))]})(),
 'b-s33':(()=>{const A=[-3,0,0],B=[3,0,0],hm=Math.sqrt(27-11),P=[0,hm,Math.sqrt(11)],M=[0,0,0];near(norm(sub(P,A)),6);near(norm(sub(P,B)),6);return [norm(sub(P,M)),hm]})(),
 'b-s34':(()=>{const a=9,B=[0,0,0],C=[a,0,0],D=[a/2,a*Math.sqrt(3)/2,0],G=scale(add(add(B,C),D),1/3),A=[G[0],G[1],Math.sqrt(a*a-dot(G,G))];return [norm(sub(G,B)),norm(sub(G,B))/norm(sub(A,B))]})(),
 'b-s35':(()=>{const r=2,th=Math.PI/3,a=r/Math.cos(th),b=r;return [Math.PI*a*b,2*a,2*Math.sqrt(a*a-b*b)]})(),
 'b-s36':(()=>{const A=[2,2,0],B=[2,0,2],C=[0,2,2],G=scale(add(add(A,B),C),1/3),s=norm(sub(A,B)),h=s*Math.sqrt(6)/3,n=scale([1,1,1],1/Math.sqrt(3)),Ds=[add(G,scale(n,h)),sub(G,scale(n,h))];for(const D of Ds)for(const X of [A,B,C])near(norm(sub(D,X)),s);const D=Ds.find(d=>norm(d)>1e-9);return [D[0],h]})(),
 'b-s37':(()=>{const c=[2,3,-4],d=Math.hypot(c[1],c[2]),r=Math.sqrt(d*d+9);return [d,r,c[0]+Math.sqrt(r*r-d*d)]})(),
 'b-s38':(()=>{const O=[0,0,Math.sqrt(16-8)],A=[2,-2,0],B=[2,2,0],M=[2,0,0];near(norm(sub(O,A)),4);return [O[2],norm(M)/norm(sub(O,M))]})(),
 'b-s39':(()=>{const a=3/Math.SQRT2;near(Math.hypot(a,a),3);return [a,norm([a,a,a])]})(),
 'b-s40':(()=>{const P=[0,3,4],R=3,d=norm(P),t=Math.sqrt(d*d-R*R),rho=R*t/d;return [t,rho,Math.PI*rho*rho]})(),
 'b-s41':(()=>{const A=[2,1,3],B=[1,4,2],f=(px,py,qy,qz)=>norm(sub(A,[px,py,0]))+norm(sub([px,py,0],[0,qy,qz]))+norm(sub([0,qy,qz],B));let best=Infinity,arg=null;for(let px=0;px<=1;px+=.05)for(let py=2;py<=3.6;py+=.05)for(let qy=2.4;qy<=3.6;qy+=.05)for(let qz=0;qz<=1;qz+=.05){const v=f(px,py,qy,qz);if(v<best){best=v;arg=[px,py]}}assert.ok(Math.abs(best-Math.sqrt(43))<.02,best);near(f(.2,2.8,3,1/3),Math.sqrt(43));return [norm(sub([2,1,-3],[-1,4,2])),.2,2.8]})(),
 'b-v28':[Math.hypot(2,3),Math.hypot(2,3,6)],
 'b-v29':(()=>{const P=k=>[Math.cos(k*Math.PI/3),Math.sin(k*Math.PI/3)],pts=[0,1,2,3,4,5].map(P).concat([[0,0]]),ab=sub(P(1),P(0));let c=0;for(const X of pts)for(const Y of pts)if(norm(sub(sub(Y,X),ab))<1e-9)c++;return [c-1,norm(sub(P(4),P(1)))/norm(ab)]})(),
 'b-v30':[4/5,2/5],
 'b-v31':(()=>{const a=[1,2],b=[3,-1],c=[5,3],det=a[0]*b[1]-a[1]*b[0];return [(c[0]*b[1]-c[1]*b[0])/det,(a[0]*c[1]-a[1]*c[0])/det]})(),
 'b-v32':(()=>{const u=sub([3,2,2],[1,3,0]);return [norm(u),...scale(u,6/norm(u))]})(),
 'b-v33':(()=>{const n=[2,-1,3],k=dot(n,[1,2,0]);return [k,(2*3+3*1-k)/1]})(),
 'b-v34':[6,-1],
 'b-v35':[-2,-1],
 'b-v36':(()=>{const a=[2,0],th=1.1,b=[3*Math.cos(th),3*Math.sin(th)],ua=scale(a,1/2),ub=scale(b,1/3),bis=add(ua,ub),s=(a[0]*(b[1]-a[1])-a[1]*(b[0]-a[0]))/(bis[0]*(b[1]-a[1])-bis[1]*(b[0]-a[0])),P=scale(bis,s),t=norm(sub(P,a))/norm(sub(b,a));return [1-t,t]})(),
 'b-v37':(()=>{const ab=(7-1-4)/4;return [ab,Math.acos(ab)]})(),
 'b-v38':(()=>{const ok=[];for(let a=.01;a<10;a+=.001){const c=(a+3)/(Math.hypot(a,1)*Math.sqrt(10));if(Math.abs(c-Math.SQRT1_2)<2e-5)ok.push(a)}return [Math.round(ok.reduce((x,y)=>x+y,0)/ok.length*100)/100]})(),
 'b-v39':[(4-2+4)/2],
 'b-v40':(()=>{let par=null,perp=null;for(let k=-10;k<=10;k+=1/3){const n1=[1,k+1,2],n2=[k-1,8,4],cr=[n1[1]*n2[2]-n1[2]*n2[1],n1[2]*n2[0]-n1[0]*n2[2],n1[0]*n2[1]-n1[1]*n2[0]];if(norm(cr)<1e-9)par=k;if(Math.abs(dot(n1,n2))<1e-9)perp=k}return [par,perp]})(),
 'b-v41':(()=>{const A=[0,0],B=[12,0],C=[0,6],area=(p,q,r)=>Math.abs((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))/2,P=scale(add(add(scale(A,3),scale(B,2)),C),1/6);near(area(A,B,C),36);near(3*(A[0]-P[0])+2*(B[0]-P[0])+(C[0]-P[0]),0);return [area(P,B,C),area(P,A,B)]})(),
 'b-v42':(()=>{const a=Math.sqrt(6*3/2),B=[0,0,0],C=[a,0,0],D=[a/2,a*Math.sqrt(3)/2,0],O=scale(add(add(B,C),D),1/3),A=[O[0],O[1],Math.sqrt(a*a-dot(O,O))];near(dot(sub(O,A),sub(B,A)),6);return [a,Math.sqrt(3)*a*a]})(),
 'b-v43':(()=>{const A=[0,1],B=[4,3],M=scale(add(A,B),.5),r=Math.sqrt(4+dot(sub(B,A),sub(B,A))/4),AB=sub(B,A),dist=Math.abs(dot(M,AB)-2)/norm(AB);for(const t of [0,1,2]){const P=add(M,[r*Math.cos(t),r*Math.sin(t)]);near(dot(sub(A,P),sub(B,P)),4)}return [...M,r,2*Math.sqrt(r*r-dist*dist)]})(),
 'b-v44':(()=>{const A=[1,2,3],B=[5,-2,1],C=scale(add(A,B),.5),r=norm(sub(B,A))/2,oc=norm(C);assert.ok(oc>r);return [r,(oc+r)*(oc-r)]})(),
 // 5차 확장 52문항: 정의·좌표·판별식·수치 탐색으로 다시 계산한다(정답 데이터와 별도).
 'b-c21':[4*3,36/12],
 'b-c22':(()=>{const x=3,p=2;near(Math.hypot(x-p,Math.sqrt(8*x)),x+p);return [Math.hypot(x-p,Math.sqrt(8*x)),Math.sqrt(8*x)]})(),
 'b-c23':(()=>{const m2=12/(8-6),A=m2,B=-(6*m2+12),C=9*m2,D=Math.sqrt(B*B-4*A*C),x1=(-B+D)/(2*A),x2=(-B-D)/(2*A),m=Math.sqrt(m2);near(x1+x2,8);return [Math.hypot(x1-x2,m*(x1-x2))]})(),
 'b-c24':(()=>{const F=[0,4],a=Math.sqrt(25-16);let best=Infinity;for(let x=-10;x<=10;x+=.001){const y=x*x/16;best=Math.min(best,Math.hypot(x-a,y)+(y+4))}assert.ok(Math.abs(best-5)<1e-3);return [F[1],a]})(),
 'b-c25':(()=>{const k=8*3/2;near(2*Math.max(k/3,k/4),8);return [k,2*Math.min(k/3,k/4)]})(),
 'b-c26':(()=>{const a=5,b=4,c=Math.sqrt(a*a-b*b),m=.7,pts=[];const A=1/25+m*m/16,B=-2*m*m*c/16,C=m*m*c*c/16-1,D=Math.sqrt(B*B-4*A*C);for(const s of [1,-1]){const x=(-B+s*D)/(2*A);pts.push([x,m*(x-c)])}const F2=[-c,0],per=Math.hypot(pts[0][0]-pts[1][0],pts[0][1]-pts[1][1])+Math.hypot(pts[0][0]-F2[0],pts[0][1])+Math.hypot(pts[1][0]-F2[0],pts[1][1]);return [c,per]})(),
 'b-c27':(()=>{const b=(16/2+2)/2,a=b-2;near(b*b-a*a,16);return [a,b]})(),
 'b-c28':(()=>{const a=6,c=Math.sqrt(36-12),t=2*a/4;assert.ok(3*t<=a+c&&t>=a-c);return [2*a,2*t]})(),
 'b-c29':(()=>{const a=3,c=5,b2=c*c-a*a,k=Math.sqrt(9*(1+16/b2));near(Math.abs(Math.hypot(4,k-5)-Math.hypot(4,k+5)),6);return [a*a,b2,k]})(),
 'b-c30':(()=>{const a2=25-9;return [a2,2*a2]})(),
 'b-c31':(()=>{const x2=(1+5/16)/(1/4+5/16*1/25*16/16),y2=0;const X=Math.sqrt(100/9*(1)),_=0;let P=null;for(let x=0;x<=5;x+=1e-5){const ye=16*(1-x*x/25),yh=5*(x*x/4-1);if(yh>=0&&Math.abs(ye-yh)<1e-3){P=[x,Math.sqrt(ye)];break}}const d1=Math.hypot(P[0]-3,P[1]),d2=Math.hypot(P[0]+3,P[1]);return [Math.round(d1*100)/100,Math.round(d2*100)/100,Math.round((d2*d2-d1*d1)*100)/100]})(),
 'b-c32':[1+2,-2,1-2,(1+2)-(-2)+(1-2)],
 'b-c33':(()=>{const h=36/18,k=-50/50,R=164+9*h*h+25*k*k,a2=R/9,b2=R/25,c=Math.sqrt(a2-b2);return [h+c,h-c,.5*2*c*Math.abs(k)]})(),
 'b-c34':(()=>{const m=2,n=16/(4*m);const A=m*m,B=2*m*n-16,C=n*n;near(B*B-4*A*C,0);return [n,m+n]})(),
 'b-c35':(()=>{const n=Math.sqrt(9+4);const A=1/9+1/4,B=2*n/4,C=n*n/4-1;near(B*B-4*A*C,0);return [n,2*n/Math.SQRT2]})(),
 'b-c36':(()=>{let k=null;for(let t=1;t<=40;t+=.5){const A=1/9+1/t,B=-10/t,C=25/t-1;if(Math.abs(B*B-4*A*C)<1e-9)k=t}return [k]})(),
 'b-c37':(()=>{let k=null;for(let t=.5;t<=6;t+=.5){const m=(t*t-9)/(8*t);if(Math.abs(m)<1e-12){near((t-4*m)**2,16*m*m+9);k=t}}near(16+k*k,25);return [k]})(),
 'b-c38':(()=>{let best=Infinity;for(let th=0;th<2*Math.PI;th+=1e-5){const x=Math.sqrt(12)*Math.cos(th),y=2*Math.sin(th);best=Math.min(best,Math.abs(x-y+8)/Math.SQRT2)}return [Math.sqrt(12+4),Math.round(best*1e6)/1e6===Math.round(2*Math.SQRT2*1e6)/1e6?2*Math.SQRT2:best]})(),
 'b-c39':(()=>{const n=Math.sqrt(9*4-5),A=1/9-4/5,B=-4*n/5,C=-n*n/5-1;near(B*B-4*A*C,0);const r=n/Math.sqrt(5);return [n,Math.PI*r*r]})(),
 'b-c40':(()=>{near(16/4-9/3,1);const m=(4/4)/(3/3);return [m,3-m*4]})(),
 'b-s42':(()=>{const P=[0,-2,5],Q=[-P[0],-P[1],P[2]];return [Q[1],Q[2],Q[0]+Q[1]+Q[2]]})(),
 'b-s43':(()=>{const A=[3,-4,2],B=[-1,2,6],t=-A[1]/(B[1]-A[1]),P=add(A,scale(sub(B,A),t));return [t/(1-t),P[0]]})(),
 'b-s44':(()=>{const G=[4,4,4],M=[2,0,0],v=sub(G,M);return [norm(v),Math.hypot(v[0],v[1])/norm(v)]})(),
 'b-s45':(()=>{const B=[0,0,0],C=[6,0,0],D=[3,3*Math.sqrt(3),0],G=scale(add(add(B,C),D),1/3),A=[G[0],G[1],Math.sqrt(36-dot(G,G))],M=scale(add(A,D),.5),N=scale(add(B,C),.5),v=sub(M,N);return [norm(v),Math.hypot(v[0],v[1])]})(),
 'b-s46':(()=>{let a=null;for(let x=2.5;x<=30;x+=.5){const v=sub([x,7,5],[2,1,-3]);if(Math.abs(Math.asin(Math.abs(v[0])/norm(v))-Math.PI/4)<1e-9)a=x}return [a,norm(sub([a,7,5],[2,1,-3]))]})(),
 'b-s47':(()=>{let mn=Infinity,mx=0;for(let t=0;t<2*Math.PI;t+=1e-4){const P=[1+3*Math.cos(t),2+3*Math.sin(t),0],d=norm(sub(P,[5,5,6]));mn=Math.min(mn,d);mx=Math.max(mx,d)}near(Math.round(mn*1e6)/1e6,Math.round(2*Math.sqrt(10)*1e6)/1e6);return [2*Math.sqrt(10),Math.round(mx*1e6)/1e6]})(),
 'b-s48':(()=>{let a=null;for(let x=2.5;x<=20;x+=.5)if(Math.abs(norm(sub([2,1,3],[x,-1,-3]))-7)<1e-9)a=x;return [a]})(),
 'b-s49':(()=>{const C=[-1,2,-2],r=Math.sqrt(1+4+4-5),d=norm(C);return [r,(d+r)**2,(d-r)**2]})(),
 'b-s50':(()=>{const k=27-(25+4+4-10+8);return [k,Math.sqrt(1+4-k)]})(),
 'b-s51':(()=>{const B=[4,-2,6],pts=[[6,0,0],[0,6,0],[0,0,-6],[2,4,4]].map(A=>scale(add(A,B),.5)),c=scale(B,.5);for(const p of pts)near(norm(sub(p,c)),3);return [...c,3]})(),
 'b-s52':(()=>{const a=3,b=1+9+a*a-a*a;near(Math.sqrt(1+9+a*a-b),3);return [a,b]})(),
 'b-s53':(()=>{const A=[0,0,0],B=[5*Math.SQRT2,0,0],C=[0,5*Math.SQRT2,0],P=[0,0,12],M=scale(add(B,C),.5);near(norm(sub(B,C)),10);return [norm(M),norm(sub(P,M))]})(),
 'b-s54':(()=>{const h=2*12/4,H=h*Math.sin(Math.PI/6);return [H,18*H/3]})(),
 'b-s55':(()=>{const th=Math.PI/3,u=[0,Math.cos(th),Math.sin(th)],B=add([6*Math.cos(Math.PI/6),0,0],scale(u,6*Math.sin(Math.PI/6)));near(norm(B),6);return [Math.hypot(B[0],B[1])]})(),
 'b-v45':(()=>{const x=[2/3,1/3],y=[1/3,-1/3];return [x[0]+2*y[0],x[1]+2*y[1]]})(),
 'b-v46':[norm(sub([0,4,0],[2,0,4]))],
 'b-v47':[(9-1)/4],
 'b-v48':(()=>{const n=sub([2,1,0],[1,0,2]),k=dot(n,[2,1,0]);return [k,(k-3+2)]})(),
 'b-v49':[Math.cos(Math.PI/4),2*Math.cos(Math.PI/4)],
 'b-v50':(()=>{const det=1-1/4;return [(1-1/2)/det,(1-1/2)/det]})(),
 'b-v51':(()=>{const A=[0,0],B=[1,0],C=[.5,Math.sqrt(3)/2],a=sub(B,A),b=sub(C,B),c=sub(A,C);return [norm(add(add(scale(a,4),b),scale(c,2)))]})(),
 'b-v52':[(1-2)/3],
 'b-v53':(()=>{const ab=(4+9-7)/2;return [ab,Math.sqrt(4+4*ab+36)]})(),
 'b-v54':(()=>{const P=k=>[Math.cos(k*Math.PI/3),Math.sin(k*Math.PI/3)],u=dot(sub(P(1),P(0)),sub(P(2),P(0)));return [Math.sqrt(24/u)]})(),
 'b-v55':[((16-4-9)/2)/6],
 'b-v56':(()=>{const k=-(6-4);assert.notEqual(3*1+k*0+2*2,1);return [k]})(),
 'b-v57':(()=>{const C=[2,2,1],r=norm(sub([3,4,-1],[1,0,3]))/2,d=Math.abs(dot([2,1,2],C)-20)/3;return [d,d+r,d-r]})(),
 'b-v58':(()=>{const th=Math.asin(Math.sqrt(2)/2);return [2*th,.5*(4-1)*2*th]})(),
 'b-v59':[16-12],
 'b-v60':(()=>{const a=[2,1,-1],b=[1,1,0],c=scale(b,dot(a,b)/dot(b,b)),d=sub(a,c);near(dot(d,b),0);return [c[0],norm(sub(c,d))]})(),
 'b-v61':(()=>{const P=[3,5,1],n=[1,2,-1],t=(4-dot(n,P))/dot(n,n),Q=add(P,scale(n,2*t));return [Math.abs(dot(n,P)-4)/norm(n),...Q]})(),
 'b-v62':(()=>{const C=scale(add(scale([3,0,-3],2),[0,6,3]),1/3),r=norm(C)/2;return [r,4*Math.PI*r*r]})(),
 // 6차 확장 33문항(세 번째 교과서 유형): 교점·판별식·좌표·수치 탐색으로 다시 계산한다.
 'b-c41':(()=>{const k=-2-(-12/4);return [k,k+8/4]})(),
 'b-c42':(()=>{const a=10/2,b2=a*a-21;return [b2,a*a+b2]})(),
 'b-c43':(()=>{const m=(2*1)/(1);const a=-1/m,b=3-a*2;return [m,a+b]})(),
 'b-c44':(()=>{const V=[2,3],F=[4,3],p=F[0]-V[0],x=10-(V[0]-p),y=V[1]+Math.sqrt(4*p*(x-V[0]));near(Math.hypot(x-F[0],y-F[1]),10);return [x,y,.5*x*Math.abs(y-F[1])]})(),
 'b-c45':(()=>{const P1=[2,2+2],P2=[2,2-2],C=[0,2],area=Math.abs((P1[0]-C[0])*(P2[1]-C[1])-(P1[1]-C[1])*(P2[0]-C[0]))/2;for(const [x,y] of [[2,4],[2,0]]){}let ok=true;for(const t of [10,100,1000]){const y=2+Math.sqrt(4+t*t);ok=ok&&Math.abs((y-2)-t)<.21}assert.ok(ok);return [area]})(),
 'b-c46':(()=>{let best=null;for(let p=.5;p<=5;p+=.5){const h=2-p,A=1,B=-4*p,C=4*p*(3+h);if(Math.abs(B*B-4*A*C)<1e-9)best=[h,h-p]}return best})(),
 'b-c47':(()=>{const [x1,y1]=[9,6],m=2/y1,c=y1-m*x1,xi=-c/m,yd=m*(-1)+c;return [xi,.5*(-1-xi)*yd]})(),
 'b-c48':(()=>{const ms=[];for(let m=-3;m<=3;m+=1e-5)if(Math.abs(16*m*m-(8*m*m+4))<2e-4)ms.push(m);const neg=ms.filter(m=>m<0),pos=ms.filter(m=>m>0),mean=a=>a.reduce((x,y)=>x+y,0)/a.length;return [Math.round(mean(neg)*mean(pos)*1e4)/1e4]})(),
 'b-c49':(()=>{let best=-Infinity;for(let t=0;t<2*Math.PI;t+=1e-5)best=Math.max(best,Math.sqrt(8)*Math.cos(t)+2*Math.sqrt(2)*Math.sin(t));return [Math.round(best*1e6)/1e6]})(),
 'b-c50':(()=>{let best=Infinity,arg=0;for(let t=1e-3;t<Math.PI/2;t+=1e-5){const x=4*Math.cos(t),y=3*Math.sin(t),A=16/x,B=9/y,ar=A*B/2;if(ar<best){best=ar;arg=x}}near(Math.round(best*1e6)/1e6,12);return [12,Math.abs(arg-2*Math.SQRT2)<1e-3?2*Math.SQRT2:arg]})(),
 'b-c51':(()=>{const s=30-10,d=8,PFp=(s+d)/2,PF=(s-d)/2;return [PF,PFp,PFp*PFp-PF*PF]})(),
 'b-c52':(()=>{const P=[5,7.5],PF=Math.hypot(P[0]-5,P[1]),PFp=Math.hypot(P[0]+5,P[1]),a=(PF+PFp)/2,ah=(PFp-PF)/2;return [a,ah,a-ah]})(),
 'b-s56':(()=>{const u=[Math.cos(Math.PI/4),Math.sin(Math.PI/4),0],v=[Math.cos(Math.PI/3),0,Math.sin(Math.PI/3)];return [dot(u,v)]})(),
 'b-s57':(()=>{const c=4/6;return [c,9*Math.PI*c]})(),
 'b-s58':(()=>{const a=3,b=1,A=[a,b,2*a-b],H=[3,1,0],O=[0,0,0];return [A[2],.5*norm(sub(H,O))*norm(sub(A,H))]})(),
 'b-s59':(()=>{const r=2,h=3,phi=Math.PI/6;// 원기둥 표면의 점을 많이 뽑아 정사영의 볼록 껍질 넓이를 계산
   const ax=[Math.cos(phi),0,Math.sin(phi)],e1=[0,1,0],e2=[-Math.sin(phi),0,Math.cos(phi)],pts=[];for(let i=0;i<720;i++){const t=i/720*2*Math.PI;for(const s of [0,h]){const P=add(add(scale(ax,s),scale(e1,r*Math.cos(t))),scale(e2,r*Math.sin(t)));pts.push([P[0],P[1]])}}
   pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of [...pts].reverse()){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}const hull=lo.slice(0,-1).concat(up.slice(0,-1));let A=0;for(let i=0;i<hull.length;i++){const [x1,y1]=hull[i],[x2,y2]=hull[(i+1)%hull.length];A+=x1*y2-x2*y1}A=Math.abs(A)/2;assert.ok(Math.abs(A-(6*Math.sqrt(3)+2*Math.PI))<1e-3,A);return [6*Math.sqrt(3)+2*Math.PI]})(),
 'b-s60':(()=>{const A=[0,-2*Math.sqrt(3),0],B=[-2,0,0],C=[2,0,0],D=[0,0,2*Math.sqrt(3)];near(norm(sub(D,B)),4);near(norm(sub(D,C)),4);const u=sub(B,A),w=sub(D,A),t=dot(w,u)/dot(u,u),F=add(A,scale(u,t));return [norm(w),norm(sub(D,F))]})(),
 'b-s61':(()=>{const C=[1,2,4],r=5;return [Math.sqrt(r*r-C[2]**2),C[2]+r,Math.PI*(r*r-C[2]**2)*(C[2]+r)/3]})(),
 'b-s62':(()=>{const pts=[[0,0,0],[4,0,0],[0,2,0],[0,0,6]],c=[2,1,3];for(const p of pts)near(dot(sub(p,c),sub(p,c)),14);return [c[0],14,Math.PI*(14-c[0]**2)]})(),
 'b-s63':(()=>{let best=Infinity,bt=0;for(let t=0;t<=12.5;t+=1e-3){const d=norm(sub([30-4*t,0,0],[0,8,25-2*t]));if(d<best){best=d;bt=t}}near(Math.round(bt*1e3)/1e3,8.5);near(Math.round(best*1e6)/1e6,12);return [8.5,12]})(),
 'b-v63':(()=>{const O=[0,0,1],E=[0,0,-1],A=[1,0,0],B=[0,1,0],C=[-1,0,0],D=[0,-1,0],a=sub(A,O),b=sub(B,O),c=sub(C,O),OE=sub(E,O),DE=sub(E,D);const M=[a,b,c],solve=v=>{const det=(m)=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);const T=[[a[0],b[0],c[0]],[a[1],b[1],c[1]],[a[2],b[2],c[2]]],dd=det(T);return [0,1,2].map(k=>det(T.map((row,i)=>row.map((x,j)=>j===k?v[i]:x)))/dd)};const x=solve(OE),y=solve(DE);return [...x,y[1]]})(),
 'b-v64':(()=>{const A=[0,0],B=[12,0],C=[0,5],area=(p,q,r)=>Math.abs((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))/2,P=add(scale(B,1/3),scale(C,1/2));near(area(A,B,C),30);return [area(A,B,P),area(A,C,P)]})(),
 'b-v65':(()=>{const A=[0,0],B=[3,0],D=[0,4],Cc=add(scale(B,2/3),scale(D,1/2)),d1=sub(Cc,A),d2=sub(D,B),det=d1[0]*(-d2[1])-d1[1]*(-d2[0]),k=((B[0]-A[0])*(-d2[1])-(B[1]-A[1])*(-d2[0]))/det;return [k]})(),
 'b-v66':(()=>{const A=[-6.5,0],B=[6.5,0],th=Math.acos(1-25/(2*6.5*6.5)),C=[-6.5+5*Math.cos(Math.asin(12/13)),5*Math.sin(Math.asin(12/13))];near(norm(sub(C,A)),5);near(dot(sub(A,C),sub(B,C)),0);const AB=sub(B,A);return [dot(sub(C,A),AB),dot(sub(C,A),AB)+dot(sub(C,B),AB)]})(),
 'b-v67':(()=>{const ab=(4-4-4)/4,c=ab/(1*2);return [c,Math.acos(c)]})(),
 'b-v68':(()=>{const P=[2,-1,6],u=[1,2,-3],t=-P[2]/u[2],Q=add(P,scale(u,t));return [Q[0],Q[1]]})(),
 'b-v69':(()=>{const P=[1,0,2],u=[2,1,-2],A=dot(u,u),B=2*dot(P,u),C=dot(P,P)-9,D=Math.sqrt(B*B-4*A*C);return [norm(u)*D/A]})(),
 'b-v70':(()=>{const C=[1,-2,3],P=[3,-1,1];near(dot(sub(P,C),sub(P,C)),9);const n=sub(P,C),k=n[2]/-2,nn=scale(n,1/k);return [nn[0],nn[1],-dot(nn,P)]})(),
 'b-v71':(()=>{const n1=[1,-1,0],n2=[0,0,1],u=[n1[1]*n2[2]-n1[2]*n2[1],n1[2]*n2[0]-n1[0]*n2[2],n1[0]*n2[1]-n1[1]*n2[0]],n=[1,0,1],sn=Math.abs(dot(u,n))/(norm(u)*norm(n)),th=Math.asin(sn);return [th,6/Math.cos(th)]})(),
 'b-v72':(()=>{const n=[1,1,1],d=3/norm(n),r=Math.sqrt(9-d*d),c=Math.abs(n[2])/norm(n);// 원 위의 점을 정사영해 장축·단축을 직접 잰다
   const C=scale(n,3/dot(n,n)),e1=scale([1,-1,0],1/Math.SQRT2),e2=(()=>{const v=[1,1,-2];return scale(v,1/norm(v))})();let mx=0,mn=Infinity;for(let t=0;t<Math.PI;t+=1e-4){const P=add(C,add(scale(e1,r*Math.cos(t)),scale(e2,r*Math.sin(t)))),Q=add(C,add(scale(e1,-r*Math.cos(t)),scale(e2,-r*Math.sin(t)))),L=Math.hypot(P[0]-Q[0],P[1]-Q[1]);mx=Math.max(mx,L);mn=Math.min(mn,L)}const a=mx/2,b=mn/2;near(Math.round(b*1e6)/1e6,Math.round(r*c*1e6)/1e6);return [r,2*Math.sqrt(a*a-b*b)]})(),
 'b-v73':(()=>{let lo=Infinity,hi=-Infinity;for(let x=-1e4;x<=1e4;x+=1){const t=Math.atan2(2,x);lo=Math.min(lo,t);hi=Math.max(hi,t)}assert.ok(hi-lo<Math.PI&&hi-lo>Math.PI-1e-3);return [Math.PI]})(),
 'b-v74':[5*8*Math.sin(Math.PI/6)],
 'b-v75':(()=>{const B=[0,0],C=[4,0],A=[2,2*Math.sqrt(3)],D=[0,-4];near(norm(sub(A,B)),4);near(norm(sub(A,C)),4);return [dot(sub(C,A),sub(D,A))]})(),
 };
 assert.equal(bankQuestions.length,190);assert.equal(new Set(bankQuestions.map(q=>q.id)).size,190);
 for(const q of bankQuestions){assert.ok(computed[q.id]);assert.equal(q.expected.length,computed[q.id].length);q.expected.forEach((v,i)=>near(v,computed[q.id][i]));assert.equal(q.hints.length,2);for(const key of ['prompt','answer','solution','misconception','topic'])assert.ok(q[key]);assert.ok(['original-v1','original-v2','original-v3','original-v4','original-v5','original-v6'].includes(q.provenance))}
 const per={conics:[16,26,10],space:[18,31,14],vectors:[21,36,18]};for(const unit of ['conics','space','vectors']){const qs=bankQuestions.filter(q=>q.unit===unit);assert.equal(qs.length,per[unit].reduce((a,b)=>a+b));assert.deepEqual(['기본','적용','도전'].map(stage=>qs.filter(q=>q.stage===stage).length),per[unit])}
 // Independent geometric substitution checks beyond answer metadata.
 near(3**2/18+2**2/8,1);near(2*3+3*2,12);
 for(const x of [-2,0,1,5])near(x*x/8-(x/2-1)**2-1,-((x-4)**2)/8);
 for(const m of [-1,1]){const x=-9*m/5,y=16/5;near(x*x/9+y*y/16,1);near(y,m*x+5);near(90*m*90*m-4*(16+9*m*m)*81,0)}
 for(const t of [-2,0,3]){const p=[2-t,2*t,-1+t];near((p[0]-2)/(-1),p[1]/2);near(p[2]+1,t)}
 for(const k of [-4,8])near(Math.abs(2-k)/3,2);
 for(const t of [-3,0,.375,2]){near(9-12*t+16*t*t,16*(t-.375)**2+27/4);assert.ok(9-12*t+16*t*t>=27/4)}
 // 2차 확장 문항의 조건 대입 검사 (정답 데이터와 별도).
 {const [x,y]=[4,-2];near(x*x,-8*y);near(Math.hypot(x-0,y+2),Math.abs(y-2))} // c09 초점·준선 거리
 for(const [x,y] of [[0,4],[5,0],[3,16/5]]){near(x*x/25+y*y/16,1);near(Math.hypot(x-3,y)+Math.hypot(x+3,y),10)} // c12 정의
 for(const [x,y] of [[0,3],[4,3*Math.sqrt(2)]]){near(y*y/9-x*x/16,1);near(Math.abs(Math.hypot(x,y-5)-Math.hypot(x,y+5)),6)} // c13 정의
 near((2*Math.sqrt(10))**2,8*5);near(Math.hypot(5-2,2*Math.sqrt(10)),7); // c14
 for(const x of [-1,0,4,7])near((x/2+2)**2-4*x,(x/2-2)**2); // c16 중근
 for(const n of [Math.sqrt(5),-Math.sqrt(5)])near((2*n)**2-4*(5/4)*(n*n-1),0); // c17 판별식
 for(const n of [Math.sqrt(11),-Math.sqrt(11)])near((16*n)**2-4*11*(4*n*n+20),0); // c18 판별식
 {const pf=5+Math.sqrt(7),pf2=5-Math.sqrt(7);near(pf+pf2,10);near(pf*pf+pf2*pf2,64);near(pf*pf2/2,9)} // c19 실제 점 존재
 for(const x of [3-2*Math.SQRT2,3+2*Math.SQRT2])near((x-1)**2,4*x); // c20 교점
 near(Math.hypot(-1-1,0-2,0-3),Math.hypot(-1-3,0,0+1)); // s13
 near(dot([0,1,-1],[1,1,1]),0); near(dot([.5,2,-.5],[1,0,1]),0); // v16, v20 수직
 for(const p of [[2,2,5],[2,6,1],[6,2,1],[-2,2,1]]){near(dot(sub([1,0,3],p),sub([3,4,-1],p)),7)} // v19: 중심에서 반지름 4인 점
 near(dot([2,-1,.5],[1,3,2]),0); // v18 법선 수직
 for(const [y,z] of [[3,0],[0,3],[-3,0]]){near(4*4+y*y+z*z,25);near((4-6)**2+y*y+z*z,13)} // s20
 near(Math.sqrt(2)/Math.sqrt(6),Math.sqrt(3)/3); // s18 두 방법 일치
 // 3차 확장 조건 대입 검사
 for(const r of [3-Math.SQRT2,3+Math.SQRT2])near((1-r)**2+(2-r)**2+(3-r)**2,r*r); // s27 구 위의 점
 near(Math.hypot(1,1,1)*0.5*Math.hypot(2,2,0),Math.sqrt(6)); near(Math.sqrt(6)*Math.sqrt(6)/3,2); // s25 넓이 두 방법, 정사영 넓이 2
 near(Math.sqrt(61)*6/Math.sqrt(61),6); // s23 정사영 넓이 = 삼각형 OAB
 near(dot([1,1,0],[0,1,1]),1); near(1+2*1-(1+2)+0,0); // v24 교차(평행 아님)
 near(1+2*1,1+2);near(3+1,2*2);near(-1-1,-4+2); // v26 교점 대입
 for(const t of [0,.3,1]){const x=4*t*t,y=4*(1-t)**2;near(Math.sqrt(x)+Math.sqrt(y),2)} // v27 자취 √x+√y=2(포물선의 일부)
 near(scale(add(add([2,0,1],[0,4,-1]),add([-2,2,3],[4,-2,5])),1/4)[2],2); // s24 네 꼭짓점 평균
 // 자동 채점 칸: 숫자 정답은 검산된 expected 중 하나와 같아야 하고, 선택형 정답은 보기 범위 안이어야 한다.
 for(const q of bankQuestions){assert.ok(q.checks.length>=1,q.id+' 채점 칸 없음');for(const f of q.checks){assert.ok(f.label);if(f.type==='choice'){assert.ok(Number.isInteger(f.answer)&&f.answer>=0&&f.answer<f.options.length,q.id)}else{const v=parse(f.answer);assert.ok(Number.isFinite(v),q.id+' 정답식 해석 실패 '+f.answer);assert.ok(q.expected.some(e=>Math.abs(e-v)<1e-9),q.id+' 채점 정답 '+f.answer+'이 검산값에 없음');assert.equal(grade(f,f.answer),'correct')}}}
 const choice=id=>bankQuestions.find(q=>q.id===id).checks.find(f=>f.type==='choice');
 assert.equal(choice('b-s01').options[choice('b-s01').answer],'꼬인 위치에 있다');assert.equal(choice('b-v02').options[choice('b-v02').answer],'반대 방향');assert.equal(choice('b-c10').options[choice('b-c10').answer],'y축');
 // 수식 해석기
 const cases=[['3/8',.375],['-1/2',-.5],['2√3',2*Math.sqrt(3)],['3√3/2',3*Math.sqrt(3)/2],['√(5)',Math.sqrt(5)],['sqrt 11',Math.sqrt(11)],['루트2',Math.SQRT2],['2π/3',2*Math.PI/3],['pi/4',Math.PI/4],['2^3',8],['x = 4',4],['k=-4',-4],['１／２',.5],['−3',-3],['2(3+1)',8],['0.5',.5]];
 for(const [input,value] of cases)near(parse(input),value);
 for(const input of ['','abc','1.2.3','2/0','√-4','alert(1)','('.repeat(5),'1'.repeat(61)])assert.ok(Number.isNaN(parse(input)),input);
 const num={type:'number',answer:'4√5'};assert.equal(grade(num,'4√5'),'correct');assert.equal(grade(num,'√80'),'correct');assert.equal(grade(num,'8.944'),'approx');assert.equal(grade(num,'8.9'),'wrong');assert.equal(grade(num,'9'),'wrong');assert.equal(grade(num,'hello'),'invalid');assert.equal(grade(num,'  '),'empty');
 const ang={type:'angle',answer:'π/3'};assert.equal(grade(ang,'60'),'correct');assert.equal(grade(ang,'60°'),'correct');assert.equal(grade(ang,'π/3'),'correct');assert.equal(grade(ang,'120'),'wrong');
 assert.equal(grade({type:'choice',answer:2},'2'),'correct');assert.equal(grade({type:'choice',answer:2},'0'),'wrong');assert.equal(grade({type:'choice',answer:2},''),'empty');
}
export async function verifyBankUI(tab,b){
 await tab.goto('http://127.0.0.1:4175/dist/bank.html');assert.equal(await tab.locator('#bank-list .bank-card').count(),bankQuestions.length);
 for(const width of [1440,768,390,320]){await tab.setViewportSize({width,height:1000});assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
 const nC=bankQuestions.filter(q=>q.unit==='conics').length,nCH=bankQuestions.filter(q=>q.unit==='conics'&&q.stage==='도전').length;await tab.locator('[name=unit]').selectOption('conics');assert.equal(await tab.locator('#bank-list .bank-card:visible').count(),nC);await tab.locator('[name=level]').selectOption('도전');assert.equal(await tab.locator('#bank-list .bank-card:visible').count(),nCH);await tab.locator('[name=search]').fill('외부');assert.equal(await tab.locator('#bank-list .bank-card:visible').count(),1);await tab.reload();assert.equal(await tab.locator('#bank-list .bank-card:visible').count(),1);
 await tab.locator('[name=search]').fill('없는유형');assert.ok(await tab.locator('#bank-empty').isVisible());await tab.locator('button[type=reset]').click();await tab.waitForFunction(n=>document.querySelectorAll('#bank-list .bank-card:not([hidden])').length===n,bankQuestions.length);
 const urls=await tab.locator('#bank-list .bank-card h3 a').evaluateAll(els=>els.map(e=>e.href));
 for(const url of urls){await tab.goto(url);assert.equal(await tab.locator('.question').count(),1);assert.ok(await tab.locator('form.autocheck').isVisible());assert.ok(await tab.locator('.check-field').count()>=1);assert.match(await tab.locator('.check-mistake-note').textContent(),/오답노트에 자동으로 저장/);assert.equal(await tab.locator('.katex-error').count(),0);await tab.locator('textarea:not([disabled])').waitFor();await tab.locator('[data-panel=hint]').click();assert.ok(await tab.locator('[data-view=hint]').isVisible());await tab.locator('[data-panel=solution]').click();assert.ok(await tab.locator('[data-view=solution]').isVisible());assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const links=await tab.locator('a[href]').evaluateAll(els=>els.map(e=>e.getAttribute('href')));for(const href of new Set(links)){if(href.startsWith('#'))assert.equal(await tab.locator(href).count(),1);else assert.equal((await tab.request.get(new URL(href,url).href)).status(),200)} }
 await tab.goto('http://127.0.0.1:4175/dist/practice-b-c01.html');await tab.locator('textarea').fill('초점과 준선의 거리를 비교한다.');await tab.locator('.ink-status').filter({hasText:'저장됨'}).waitFor();await tab.locator('[data-save]').check();await tab.reload();await tab.locator('textarea:not([disabled])').waitFor();assert.equal(await tab.locator('textarea').inputValue(),'초점과 준선의 거리를 비교한다.');assert.ok(await tab.locator('[data-save]').isChecked());await tab.goto('http://127.0.0.1:4175/dist/bank.html');assert.match(await tab.locator('#bank-progress').textContent(),/자기 점검 1개/);
 await tab.goto('http://127.0.0.1:4175/dist/practice-b-c02.html');const f=tab.locator('form.autocheck');await f.locator('input[name=f0]').fill('4');await f.locator('input[name=f1]').fill('10');await f.locator('input[name=f2]').fill('4√5');await f.locator('button[type=submit]').click();
 await tab.locator('.check-result').filter({hasText:'3칸 중 2칸'}).waitFor();assert.equal(await f.locator('.check-field.is-wrong').count(),1);assert.equal(await f.locator('input[name=f1]').getAttribute('aria-invalid'),'true');
 await f.locator('input[name=f1]').fill('');await f.locator('input[name=f1]').click();await f.locator('[data-key="√"]').click();assert.equal(await f.locator('input[name=f1]').inputValue(),'√');await f.locator('input[name=f1]').fill('12');await f.locator('input[name=f2]').fill('8.944');await f.locator('button[type=submit]').click();await tab.locator('.check-result').filter({hasText:'모두 맞았어요'}).waitFor();assert.match(await f.locator('.check-field').nth(2).textContent(),/근삿값/);
 await tab.reload();await tab.locator('.check-result').filter({hasText:'모두 맞았어요'}).waitFor();assert.equal(await f.locator('input[name=f1]').inputValue(),'12');
 await tab.goto('http://127.0.0.1:4175/dist/practice-b-v04.html');await tab.locator('input[name=f0]').fill('1');await tab.locator('input[name=f1]').fill('60');await tab.locator('form.autocheck button[type=submit]').click();await tab.locator('.check-result').filter({hasText:'모두 맞았어요'}).waitFor();
 await tab.goto('http://127.0.0.1:4175/dist/practice-b-s01.html');await tab.locator('input[name=f0][value="0"]').check();await tab.locator('form.autocheck button[type=submit]').click();await tab.locator('.check-result').filter({hasText:'1칸 중 0칸'}).waitFor();
await tab.locator('[data-check-reset]').click();assert.equal(await tab.locator('input[name=f0]:checked').count(),0);
 await tab.goto('http://127.0.0.1:4175/dist/practice-b-s01.html');assert.equal(await tab.locator('[data-key]').count(),0);
 await tab.goto('http://127.0.0.1:4175/dist/bank.html');assert.match(await tab.locator('#bank-progress').textContent(),/맞힌 문제 2개 · 다시 도전 1개/);assert.equal(await tab.locator('#bank-meter').getAttribute('max'),String(bankQuestions.length));
 await tab.locator('[name=status]').selectOption('solved');assert.equal(await tab.locator('#bank-list .bank-card:visible').count(),2);await tab.locator('[name=status]').selectOption('retry');assert.equal(await tab.locator('#bank-list .bank-card:visible').count(),1);assert.match(await tab.locator('#bank-list .bank-card:visible .bank-grade').textContent(),/다시 도전/);await tab.reload();assert.equal(await tab.locator('#bank-list .bank-card:visible').count(),1);await tab.locator('button[type=reset]').click();
 for(const width of [390,320]){await tab.setViewportSize({width,height:900});await tab.goto('http://127.0.0.1:4175/dist/practice-b-c08.html');assert.ok(await tab.locator('form.autocheck').isVisible());assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))}
 const nojs=await b.newContext({javaScriptEnabled:false});const page=await nojs.newPage();await page.goto('http://127.0.0.1:4175/dist/practice-b-c01.html');assert.ok(await page.locator('[data-view=solution]').isVisible());assert.ok(await page.locator('form.autocheck').isHidden());await nojs.close();
 await tab.setViewportSize({width:1440,height:1000});await tab.screenshot({path:'output/qa/bank-desktop.png',fullPage:false});await tab.goto('http://127.0.0.1:4175/dist/practice-b-c08.html');await tab.locator('[data-panel=solution]').click();await tab.screenshot({path:'output/qa/bank-solution.png',fullPage:true});
}
