import {randomBytes} from 'node:crypto';
import {initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {onRequest} from 'firebase-functions/v2/https';
import {createApi,ApiError} from './api.mjs';
initializeApp();const db=getFirestore(),firebaseAuth=getAuth();
const profiles=db.collection('profiles');
const records=uid=>profiles.doc(uid).collection('records');
const decode=value=>value?{revision:value.revision,updatedAt:value.updatedAt,data:JSON.parse(value.payload)}:null;
const repo={
 profile:async uid=>(await profiles.doc(uid).get()).data(),
 students:async teacherId=>(await profiles.where('teacherId','==',teacherId).limit(200).get()).docs.map(d=>({uid:d.id,...d.data()})),
 createProfile:(uid,value)=>profiles.doc(uid).create(value),updateProfile:(uid,value)=>profiles.doc(uid).update(value),
 list:async uid=>(await records(uid).get()).docs.map(d=>({key:d.id,...decode(d.data())})),
 read:async(uid,key)=>decode((await records(uid).doc(key).get()).data()),
 commit:async(uid,key,data,revision)=>db.runTransaction(async tx=>{const ref=records(uid).doc(key),old=(await tx.get(ref)).data();if((old?.revision||0)!==revision)throw new ApiError(409,'다른 기기의 기록과 충돌했습니다. 동기화 화면에서 선택하세요.');const value={revision:revision+1,updatedAt:Date.now(),data};tx.set(ref,{revision:value.revision,updatedAt:value.updatedAt,payload:JSON.stringify(data)});return value})
};
const newCredentials=()=>{const uid=randomBytes(16).toString('hex');return {uid,loginId:'s-'+randomBytes(6).toString('hex'),password:randomBytes(15).toString('base64url')}};
const auth={verify:t=>firebaseAuth.verifyIdToken(t,true),create:c=>firebaseAuth.createUser({uid:c.uid,email:c.loginId+'@geometry.invalid',password:c.password}),remove:u=>firebaseAuth.deleteUser(u),password:(u,p)=>firebaseAuth.updateUser(u,{password:p}),revoke:u=>firebaseAuth.revokeRefreshTokens(u),disable:(u,d)=>firebaseAuth.updateUser(u,{disabled:d})};
const api=createApi({auth,repo,newCredentials});
export const learningApi=onRequest({region:'asia-northeast3',maxInstances:3,memory:'256MiB',timeoutSeconds:30},async(req,res)=>{
 const origins=(process.env.ALLOWED_ORIGINS||'https://ryujuyeon.github.io').split(',').map(s=>s.trim());const origin=req.get('origin');
 res.set('Cache-Control','no-store');res.set('Vary','Origin');
 if(origin&&!origins.includes(origin)){res.status(403).json({error:'허용되지 않은 사이트입니다.'});return}
 if(origin)res.set('Access-Control-Allow-Origin',origin);res.set('Access-Control-Allow-Headers','Authorization, Content-Type');res.set('Access-Control-Allow-Methods','GET, POST, PUT, OPTIONS');
 if(req.method==='OPTIONS'){res.status(204).send('');return}
 if(req.rawBody?.length>750000){res.status(413).json({error:'기록이 너무 큽니다.'});return}
 const result=await api({method:req.method,path:req.path.replace(/\/$/,'')||'/',token:req.get('authorization')?.replace(/^Bearer /,''),body:req.body});res.status(result.status).json(result.body);
});
