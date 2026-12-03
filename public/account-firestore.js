'use strict';
// Spark-compatible REST client. Authorization is enforced by Firestore Rules, not this UI.
(() => {
 const fail=(message,status=400)=>Object.assign(new Error(message),{status});
 const plain=x=>x&&typeof x==='object'&&!Array.isArray(x);
 function validate(key,data){
  if(!plain(data)||new TextEncoder().encode(JSON.stringify(data)).length>700000)throw fail('저장할 기록의 형식 또는 용량을 확인하세요.');
  if(key==='state'){
   const allowed=['jecheon-geometry-v1','geometry-bank-progress-v1','geometry-bank-grade-v1','geometry-mistakes-v1','geometry-drill-v1','geometry-lab-cube-found'];
   if(Object.keys(data).some(k=>!allowed.includes(k))||Object.values(data).some(v=>!plain(v)))throw fail('학습 기록 형식을 확인하세요.');
  }else{
   if(!/^note-(?:[12]-\d{2}|b-[csv]\d{2}|lab-[a-z0-9-]+)$/.test(key)||data.version!==1||typeof data.text!=='string'||data.text.length>12000||!Array.isArray(data.strokes)||data.strokes.length>300)throw fail('손풀이 형식을 확인하세요.');
   let count=0;for(const s of data.strokes){if(!plain(s)||!['pen','eraser'].includes(s.tool)||![2,4,7].includes(s.width)||!Array.isArray(s.points)||!s.points.length||s.points.length>3000)throw fail('손풀이 획 형식을 확인하세요.');count+=s.points.length;for(const p of s.points)if(!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||v<0||v>1))throw fail('손풀이 좌표를 확인하세요.');}if(count>30000)throw fail('손풀이 용량을 초과했습니다.');
  }return data;
 }
 function create(config,getSession,getToken,fetcher=fetch){
  const root='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(config.projectId)+'/databases/(default)/documents';
  async function request(url,method='GET',body){
   const response=await fetcher(url,{method,headers:{Authorization:'Bearer '+await getToken(),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(15000)});const result=await response.json();
   if(!response.ok){const code=result.error?.status;throw fail(code==='RESOURCE_EXHAUSTED'?'무료 저장 한도에 도달했습니다. 기기 기록은 유지됩니다.':code==='PERMISSION_DENIED'?'접근 권한이 없습니다. 담당 교사에게 확인하세요.':code==='FAILED_PRECONDITION'||code==='ALREADY_EXISTS'?'다른 기기의 기록과 충돌했습니다.':code==='UNAUTHENTICATED'?'다시 로그인하세요.':'서버 요청을 처리하지 못했습니다.',['FAILED_PRECONDITION','ALREADY_EXISTS','ABORTED'].includes(code)?409:response.status)}return result;
  }
  const field=v=>v?.stringValue??v?.booleanValue??(v?.integerValue!==undefined?Number(v.integerValue):null);
  const profile=d=>({uid:d.name.split('/').pop(),...Object.fromEntries(Object.entries(d.fields||{}).map(([k,v])=>[k,field(v)]))});
  const record=d=>{const key=d.name.split('/').pop();let data;try{data=validate(key,JSON.parse(d.fields.payload.stringValue))}catch{throw fail('저장된 기록 형식을 읽을 수 없습니다. 관리자에게 확인하세요.')}return {key,data,revision:Number(d.fields.revision.integerValue),updatedAt:Number(d.fields.updatedAt.integerValue),updateTime:d.updateTime}};
  const recordURL=(uid,key)=>root+'/profiles/'+encodeURIComponent(uid)+'/records/'+encodeURIComponent(key);
  async function read(uid,key){try{return record(await request(recordURL(uid,key)))}catch(e){if(e.status===404)return {revision:0,data:null};throw e}}
  return async(path,method='GET',body)=>{
   const session=getSession();if(!session)throw fail('로그인이 필요합니다.',401);
   if(path==='/me'&&method==='GET'){const p=profile(await request(root+'/profiles/'+encodeURIComponent(session.uid)));if(p.disabled||!['student','teacher'].includes(p.role))throw fail('사용할 수 없는 계정입니다.',403);return p}
   if(path==='/password'&&method==='POST'){if(typeof body?.password!=='string'||body.password.length<12||body.password.length>128)throw fail('비밀번호는 12~128자로 입력하세요.');const response=await fetcher('https://identitytoolkit.googleapis.com/v1/accounts:update?key='+encodeURIComponent(config.apiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:await getToken(),password:body.password,returnSecureToken:true}),signal:AbortSignal.timeout(15000)});if(!response.ok)throw fail('최근 로그인이 필요합니다. 로그아웃 후 다시 로그인하여 변경하세요.');return {relogin:true}}
   if(path==='/students'&&method==='GET'){
    const rows=await request(root+':runQuery','POST',{structuredQuery:{from:[{collectionId:'profiles'}],where:{compositeFilter:{op:'AND',filters:[{fieldFilter:{field:{fieldPath:'role'},op:'EQUAL',value:{stringValue:'student'}}},{fieldFilter:{field:{fieldPath:'teacherId'},op:'EQUAL',value:{stringValue:session.uid}}}]}},limit:200}});return {students:rows.filter(r=>r.document).map(r=>profile(r.document))};
   }
   const match=path.match(/^\/students\/([a-zA-Z0-9_-]{1,80})\/records(?:\/([a-zA-Z0-9-]+))?$/);
   if(!match)throw fail('계정 발급·중지·비밀번호 재발급은 관리자에게 요청하세요.',403);
   const [,uid,key]=match;
   if(method==='GET'&&!key){const records=[];let pageToken='';do{const result=await request(root+'/profiles/'+encodeURIComponent(uid)+'/records?pageSize=100'+(pageToken?'&pageToken='+encodeURIComponent(pageToken):''));for(const d of result.documents||[])records.push(record(d));pageToken=result.nextPageToken||'';}while(pageToken);return {records}}
   if(method==='GET')return read(uid,key);
   if(method!=='PUT'||!key||uid!==session.uid||session.role!=='student')throw fail('학생 본인만 기록을 저장할 수 있습니다.',403);
   validate(key,body.data);if(!Number.isSafeInteger(body.revision)||body.revision<0)throw fail('기록 버전을 확인하세요.');
   const old=await read(uid,key);if(old.revision!==body.revision)throw fail('다른 기기의 기록과 충돌했습니다.',409);
   const updatedAt=Date.now(),revision=old.revision+1;
   const precondition=old.updateTime?'currentDocument.updateTime='+encodeURIComponent(old.updateTime):'currentDocument.exists=false';
   return record(await request(recordURL(uid,key)+'?'+precondition,'PATCH',{fields:{revision:{integerValue:String(revision)},updatedAt:{integerValue:String(updatedAt)},payload:{stringValue:JSON.stringify(body.data)}}}));
  };
 }
 globalThis.GeometryFirestore={create,validate};
})();
