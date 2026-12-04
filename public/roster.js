'use strict';
// 학급 명렬표(리로스쿨 엑셀·CSV)를 교사 브라우저 안에서만 읽어 표시 번호(S01…)와 학번·이름을 짝짓는다.
// 학생 이름과 학번은 서버(Supabase)로 보내지 않는다. 이 기기의 localStorage에만 저장하고, 언제든 지울 수 있다.
(function(root){
 const KEY='geometry-roster-v1';
 const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
 const save=v=>{try{localStorage.setItem(KEY,JSON.stringify(v));return true}catch{return false}};
 const clean=s=>String(s??'').replace(/\s+/g,' ').trim().slice(0,40);

 // ---- CSV ----
 function csvRows(text){const rows=[];let row=[],cell='',q=false;const sep=(text.split('\n')[0].match(/\t/g)||[]).length>(text.split('\n')[0].match(/,/g)||[]).length?'\t':',';
  for(let i=0;i<text.length;i++){const ch=text[i];if(q){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=ch}else if(ch==='"')q=true;else if(ch===sep){row.push(cell);cell=''}else if(ch==='\n'){row.push(cell);rows.push(row);row=[];cell=''}else if(ch!=='\r')cell+=ch}
  if(cell||row.length){row.push(cell);rows.push(row)}return rows}
 function decodeText(buf){const u=new TextDecoder('utf-8').decode(buf);if(!u.includes('�'))return u.replace(/^﻿/,'');try{return new TextDecoder('euc-kr').decode(buf)}catch{return u}}

 // ---- XLSX (zip + XML) : 외부 라이브러리 없이 첫 번째 시트만 읽는다 ----
 async function inflate(bytes){const ds=new DecompressionStream('deflate-raw');const out=new Response(new Blob([bytes]).stream().pipeThrough(ds));return new Uint8Array(await out.arrayBuffer())}
 async function unzip(buf){const b=new Uint8Array(buf),v=new DataView(buf);let e=-1;for(let i=b.length-22;i>=Math.max(0,b.length-66000);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw new Error('zip');const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const files={};
  for(let k=0;k<n;k++){if(v.getUint32(p,true)!==0x02014b50)throw new Error('zip');const method=v.getUint16(p+10,true),size=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true);const name=new TextDecoder().decode(b.subarray(p+46,p+46+nl));
   const start=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true);files[name]={method,data:b.subarray(start,start+size)};p+=46+nl+xl+cl}
  return async name=>{const f=files[name];if(!f)return null;const raw=f.method===8?await inflate(f.data):f.data;return new TextDecoder('utf-8').decode(raw)}}
 const colIndex=ref=>{let n=0;for(const ch of ref.replace(/\d+/g,''))n=n*26+ch.charCodeAt(0)-64;return n-1};
 async function xlsxRows(buf){const read=await unzip(buf),P=new DOMParser();
  const ss=[];const sx=await read('xl/sharedStrings.xml');if(sx){for(const si of P.parseFromString(sx,'application/xml').getElementsByTagName('si'))ss.push([...si.getElementsByTagName('t')].map(t=>t.textContent).join(''))}
  let sheet='xl/worksheets/sheet1.xml';const wb=await read('xl/workbook.xml'),rels=await read('xl/_rels/workbook.xml.rels');
  if(wb&&rels){const first=P.parseFromString(wb,'application/xml').getElementsByTagName('sheet')[0];const rid=first?.getAttribute('r:id')||first?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');const rel=[...P.parseFromString(rels,'application/xml').getElementsByTagName('Relationship')].find(r=>r.getAttribute('Id')===rid);if(rel){const t=rel.getAttribute('Target');sheet=t.startsWith('/')?t.slice(1):'xl/'+t.replace(/^\.\//,'')}}
  const xml=await read(sheet);if(!xml)throw new Error('sheet');const rows=[];
  for(const r of P.parseFromString(xml,'application/xml').getElementsByTagName('row')){const row=[];for(const c of r.getElementsByTagName('c')){const t=c.getAttribute('t'),i=colIndex(c.getAttribute('r')||'A');const v=c.getElementsByTagName('v')[0]?.textContent??'';row[i]=t==='s'?ss[Number(v)]??'':t==='inlineStr'?[...c.getElementsByTagName('t')].map(x=>x.textContent).join(''):v}rows.push([...row].map(x=>x??''))}
  return rows}

 // ---- 표에서 학번·이름 찾기 ----
 function pick(rows){const find=(h,re)=>h.findIndex(x=>re.test(clean(x).replace(/\s/g,'')));
  for(let i=0;i<Math.min(rows.length,30);i++){const h=rows[i].map(clean);const name=find(h,/^(이름|성명|학생명|학생이름)$/);if(name<0)continue;
   const sid=find(h,/^학번$/),g=find(h,/^학년$/),c=find(h,/^반$/),no=find(h,/^(번호|번)$/);const out=[];
   for(const r of rows.slice(i+1)){const nm=clean(r[name]);if(!nm||/^(이름|성명)$/.test(nm))continue;let id=sid>=0?clean(r[sid]):'';
    if(!id&&g>=0&&c>=0&&no>=0&&clean(r[g])&&clean(r[no]))id=`${clean(r[g])}${clean(r[c]).padStart(2,'0')}${clean(r[no]).padStart(2,'0')}`;else if(!id&&no>=0)id=clean(r[no]);
    out.push({sid:id.replace(/\.0$/,''),name:nm})}
   if(out.length)return out.sort((a,b)=>a.sid.localeCompare(b.sid,'ko',{numeric:true}))}
  throw new Error('명렬표에서 "이름"(또는 "성명") 열을 찾지 못했어요. 첫 줄에 학번·이름 같은 제목이 있는지 확인해 주세요.')}
 async function parseFile(file){if(file.size>5e6)throw new Error('파일이 너무 커요(5MB 이하).');const buf=await file.arrayBuffer();const head=new Uint8Array(buf.slice(0,4));
  if(head[0]===0x50&&head[1]===0x4b)return pick(await xlsxRows(buf));
  if(head[0]===0xD0&&head[1]===0xCF)throw new Error('예전 엑셀 형식(.xls)은 읽을 수 없어요. 엑셀에서 "다른 이름으로 저장 → .xlsx 또는 CSV"로 바꿔 올려 주세요.');
  return pick(csvRows(decodeText(buf)))}

 // ---- 짝짓기: 처음 불러올 때 학번 순서대로 표시 번호에 고정하고, 남은 학생은 새 코드가 생기면 이어서 짝짓는다 ----
 function attach(classId,students,labels){const all=load();const sorted=[...labels].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));const map={};sorted.forEach((l,i)=>{if(students[i])map[l]=students[i]});all[classId]={at:Date.now(),map,waiting:students.slice(sorted.length)};save(all);return all[classId]}
 function get(classId,labels){const all=load(),r=all[classId];if(!r||!r.map)return null;const free=[...(labels||[])].filter(l=>!r.map[l]).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));let changed=false;
  for(const l of free){if(!r.waiting?.length)break;r.map[l]=r.waiting.shift();changed=true}if(changed)save(all);return r}
 function forget(classId){const all=load();delete all[classId];save(all)}
 function dropLabel(classId,label){const all=load(),r=all[classId];if(r?.map?.[label]){delete r.map[label];save(all)}}
 root.GeometryRoster={parseFile,attach,get,forget,dropLabel,_pick:pick,_csv:csvRows};
})(window);
