// Run manually in an authenticated administrator environment, never in the public browser.
import {initializeApp,applicationDefault} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {randomBytes} from 'node:crypto';
const projectId=process.argv[2];if(!projectId)throw Error('Usage: node provision-teacher.mjs FIREBASE_PROJECT_ID');
initializeApp({credential:applicationDefault(),projectId});
const uid=randomBytes(16).toString('hex'),loginId='t-'+randomBytes(6).toString('hex'),password=randomBytes(15).toString('base64url');
await getAuth().createUser({uid,email:loginId+'@geometry.invalid',password});
try{await getFirestore().collection('profiles').doc(uid).create({role:'teacher',loginId,disabled:false,createdAt:Date.now()})}catch(e){await getAuth().deleteUser(uid);throw e}
console.log('Teacher login ID:',loginId);console.log('Temporary password (store privately; change after login):',password);
