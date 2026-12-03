// Administrator-only, using ADC. Never bundle or run in the public browser.
import {initializeApp,applicationDefault} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {randomBytes} from 'node:crypto';
const [projectId,action,target]=process.argv.slice(2);
if(!projectId||!['create','disable','enable','reset-password'].includes(action)||!target)throw Error('Usage: node functions/manage-student.mjs PROJECT_ID create TEACHER_UID | disable/enable/reset-password STUDENT_UID');
initializeApp({credential:applicationDefault(),projectId});const auth=getAuth(),db=getFirestore(),profiles=db.collection('profiles');
if(action==='create'){
 const teacher=(await profiles.doc(target).get()).data();if(teacher?.role!=='teacher'||teacher.disabled)throw Error('Active teacher required');
 if((await profiles.where('teacherId','==',target).limit(200).get()).size>=200)throw Error('Teacher has reached the 200-student limit');
 const uid=randomBytes(16).toString('hex'),loginId='s-'+randomBytes(6).toString('hex'),password=randomBytes(15).toString('base64url');
 await auth.createUser({uid,email:loginId+'@geometry.invalid',password});try{await profiles.doc(uid).create({role:'student',teacherId:target,loginId,disabled:false,createdAt:Date.now()})}catch(e){await auth.deleteUser(uid);throw e}
 console.log('Student UID:',uid,'\nLearning ID:',loginId,'\nTemporary password (deliver privately):',password);
}else{
 const ref=profiles.doc(target),student=(await ref.get()).data();if(student?.role!=='student')throw Error('Student profile required');
 if(action==='reset-password'){
  // Keep the account disabled until the administrator explicitly re-enables it.
  await ref.update({disabled:true});await auth.updateUser(target,{disabled:true});const password=randomBytes(15).toString('base64url');await auth.updateUser(target,{password});await auth.revokeRefreshTokens(target);console.log('Learning ID:',student.loginId,'\nNew temporary password (deliver privately):',password,'\nAccount remains disabled. Enable only after at least 1 hour so old ID tokens expire.');
 }else{const disabled=action==='disable';await ref.update({disabled});await auth.updateUser(target,{disabled});await auth.revokeRefreshTokens(target);console.log('Account status updated:',student.loginId,disabled?'disabled':'enabled')}
}
