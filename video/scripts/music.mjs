// 배경 음악 만들기: 사이트의 창작곡 「공간 왈츠」(F장조 3/4, 저작권 문제 없음)를 오르골 소리로 합성해 public/music.wav로 저장한다.
import fs from 'node:fs';
const SR=44100,BEAT=0.5,SECONDS=Number(process.argv[2]||170);
const N=s=>{const m=/^([A-G])(#|b)?(\d)$/.exec(s);return 12*(+m[3]+1)+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)};
const hz=m=>440*2**((m-69)/12);
const mel=`A4:1 C5:1 F5:1 E5:1.5 D5:.5 C5:1 D5:1 F5:1 A5:1 G5:2 F5:1 Bb4:1 D5:1 F5:1 E5:1.5 D5:.5 C5:1 A4:1 C5:1 F5:1 E5:3
A4:1 C5:1 F5:1 A5:1.5 G5:.5 F5:1 D5:1 E5:1 F5:1 A5:2 G5:1 F5:1 D5:1 Bb4:1 C5:1 E5:1 G5:1 G5:1.5 E5:.5 C5:1 F5:3`.trim().split(/\s+/).map(t=>{const [n,d]=t.split(':');return [N(n),+d]});
const chords=['F','F','Dm','Dm','Bb','C','F','C','F','F','Dm','Dm','Bb','C','C','F'];
const CH={F:['F3','C4','A4'],Dm:['D3','A3','F4'],Bb:['Bb2','F3','D4'],C:['C3','G3','E4']};
const buf=new Float32Array(Math.ceil(SR*SECONDS));
const note=(m,t,vel,len,kind)=>{const s0=Math.floor(t*SR),n=Math.floor(len*SR),f=hz(m);for(let i=0;i<n&&s0+i<buf.length;i++){const x=i/SR,att=Math.min(1,x/0.008);
 const env=att*Math.exp(-x*(kind==='bell'?3.2:2.2));const w=kind==='bell'?Math.sin(2*Math.PI*f*x)+.22*Math.sin(4*Math.PI*f*x)+.05*Math.sin(8*Math.PI*f*x):(2/Math.PI)*Math.asin(Math.sin(2*Math.PI*f*x));buf[s0+i]+=w*env*vel}};
let t0=0.4,loop=0;const len=mel.reduce((s,[,d])=>s+d,0)*BEAT;
while(t0<SECONDS){let t=t0;const up=loop%2?12:0;for(const [m,d] of mel){note(m+up,t,.16,Math.max(.9,d*BEAT*1.6),'bell');t+=d*BEAT}
 chords.forEach((c,i)=>{const [b,x,y]=CH[c].map(N),s=t0+i*3*BEAT;note(b,s,.10,BEAT*2.6,'soft');for(const k of [1,2]){note(x+12,s+k*BEAT,.045,BEAT*.9,'soft');note(y,s+k*BEAT,.04,BEAT*.9,'soft')}});
 t0+=len+BEAT;loop++}
// 끝부분 3초 페이드아웃, 정규화
const fade=3*SR;for(let i=0;i<fade;i++)buf[buf.length-1-i]*=i/fade;let peak=0;for(const v of buf)peak=Math.max(peak,Math.abs(v));
const pcm=Buffer.alloc(44+buf.length*2);pcm.write('RIFF',0);pcm.writeUInt32LE(36+buf.length*2,4);pcm.write('WAVEfmt ',8);pcm.writeUInt32LE(16,16);pcm.writeUInt16LE(1,20);pcm.writeUInt16LE(1,22);pcm.writeUInt32LE(SR,24);pcm.writeUInt32LE(SR*2,28);pcm.writeUInt16LE(2,32);pcm.writeUInt16LE(16,34);pcm.write('data',36);pcm.writeUInt32LE(buf.length*2,40);
buf.forEach((v,i)=>pcm.writeInt16LE(Math.round(v/peak*0.8*32767),44+i*2));
fs.writeFileSync(new URL('../public/music.wav',import.meta.url),pcm);console.log('music.wav',SECONDS,'s');
