export class ApiError extends Error {constructor(status,message){super(message);this.status=status}}
const fail=(status,message)=>{throw new ApiError(status,message)};
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x);
export const STATE_KEYS=['jecheon-geometry-v1','geometry-bank-progress-v1','geometry-bank-grade-v1','geometry-mistakes-v1','geometry-drill-v1','geometry-lab-cube-found'];
export function validateRecord(key,data){
 if(!plain(data)||Buffer.byteLength(JSON.stringify(data))>700000)fail(400,'기록 크기 또는 형식이 잘못되었습니다.');
 if(key==='state'){
  if(Object.keys(data).some(k=>!STATE_KEYS.includes(k)))fail(400,'허용되지 않은 학습 기록입니다.');
  for(const v of Object.values(data))if(!plain(v)||JSON.stringify(v).length>180000)fail(400,'학습 기록 형식이 잘못되었습니다.');
 }else{
  if(!/^note-(?:[12]-\d{2}|b-[csv]\d{2}|lab-[a-z0-9-]+)$/.test(key))fail(400,'문제 ID를 확인하세요.');
  if(data.version!==1||typeof data.text!=='string'||data.text.length>12000||!Array.isArray(data.strokes)||data.strokes.length>300)fail(400,'필기 형식이 잘못되었습니다.');
  let count=0;
  for(const s of data.strokes){if(!plain(s)||!['pen','eraser'].includes(s.tool)||![2,4,7].includes(s.width)||!Array.isArray(s.points)||!s.points.length||s.points.length>3000)fail(400,'획 형식이 잘못되었습니다.');count+=s.points.length;for(const p of s.points)if(!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||v<0||v>1))fail(400,'좌표가 잘못되었습니다.');}
  if(count>30000)fail(400,'필기 용량을 초과했습니다.');
 }
}
export function createApi({auth,repo,newCredentials}){
 return async ({method,path,token,body={}})=>{
  try{
   if(!token)fail(401,'로그인이 필요합니다.');
   let uid;try{uid=(await auth.verify(token)).uid}catch{fail(401,'다시 로그인하세요.')}
   const me=await repo.profile(uid);if(!me||me.disabled||!['student','teacher'].includes(me.role))fail(403,'사용할 수 없는 계정입니다.');
   const profile={uid,...me};
   if(path==='/me'&&method==='GET')return {status:200,body:profile};
   if(path==='/password'&&method==='POST'){
    if(typeof body.password!=='string'||body.password.length<12||body.password.length>128)fail(400,'비밀번호는 12~128자로 입력하세요.');
    await auth.password(uid,body.password);await auth.revoke(uid);return {status:200,body:{relogin:true}};
   }
   if(path==='/students'&&me.role==='teacher'){
    if(method==='GET')return {status:200,body:{students:await repo.students(uid)}};
    if(method==='POST'){
     if((await repo.students(uid)).length>=200)fail(409,'학생 계정은 교사당 200개까지 발급할 수 있습니다.');
     const c=newCredentials();await auth.create(c);
     try{await repo.createProfile(c.uid,{role:'student',teacherId:uid,loginId:c.loginId,disabled:false,createdAt:Date.now()})}catch(e){await auth.remove(c.uid);throw e}
     return {status:201,body:{uid:c.uid,loginId:c.loginId,password:c.password}};
    }
   }
   const match=path.match(/^\/students\/([a-zA-Z0-9_-]{1,80})(?:\/(records)(?:\/([a-zA-Z0-9-]+))?|\/(reset-password|access))?$/);
   if(!match)fail(404,'요청을 찾을 수 없습니다.');
   const targetId=match[1],target=await repo.profile(targetId);
   if(!target||target.role!=='student'||!(uid===targetId&&me.role==='student'||me.role==='teacher'&&target.teacherId===uid))fail(403,'이 학생의 기록에 접근할 수 없습니다.');
   if(match[4]){
    if(me.role!=='teacher')fail(403,'교사만 관리할 수 있습니다.');
    if(method!=='POST')fail(405,'허용되지 않은 요청입니다.');
    if(match[4]==='reset-password'){const c=newCredentials();await auth.password(targetId,c.password);await auth.revoke(targetId);return {status:200,body:{loginId:target.loginId,password:c.password}}}
    if(typeof body.disabled!=='boolean')fail(400,'계정 상태를 확인하세요.');
    // Deny API access first; stale ID tokens cannot bypass this profile check.
    await repo.updateProfile(targetId,{disabled:body.disabled});await auth.disable(targetId,body.disabled);await auth.revoke(targetId);return {status:200,body:{disabled:body.disabled}};
   }
   if(!match[2])fail(404,'요청을 찾을 수 없습니다.');
   const key=match[3];
   if(!key&&method==='GET')return {status:200,body:{records:await repo.list(targetId)}};
   if(key&&method==='GET')return {status:200,body:await repo.read(targetId,key)||{revision:0,data:null}};
   if(key&&method==='PUT'){
    if(uid!==targetId||me.role!=='student')fail(403,'교사는 학생 풀이를 수정할 수 없습니다.');
    if(!Number.isSafeInteger(body.revision)||body.revision<0)fail(400,'기록 버전을 확인하세요.');validateRecord(key,body.data);
    return {status:200,body:await repo.commit(targetId,key,body.data,body.revision)};
   }
   fail(405,'허용되지 않은 요청입니다.');
  }catch(e){return {status:e.status||500,body:{error:e.status?e.message:'처리하지 못했습니다. 잠시 후 다시 시도하세요.'}}}
 };
}
