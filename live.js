import {config,ADMIN_UID} from './firebase-config.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js';
import {getAuth,signInAnonymously,setPersistence,browserLocalPersistence} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js';
import {getDatabase,ref,get,set,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-database.js';
const app=initializeApp(config,'challenge-player'),auth=getAuth(app),db=getDatabase(app);
let authPromise;
async function player(){await auth.authStateReady();if(auth.currentUser?.isAnonymous)return auth.currentUser;if(!authPromise){authPromise=(async()=>{await setPersistence(auth,browserLocalPersistence);return (await signInAnonymously(auth)).user})().catch(e=>{authPromise=null;throw e})}return authPromise}
export async function connectPlayer(){const u=await player();const s=await get(ref(db,'active'));let id=s.val();return typeof id==='string'&&/^[A-Za-z0-9_-]{8,64}$/.test(id)?{id,uid:u.uid}:null}
export async function submit(c,mission,a,b){const path=ref(db,`sessions/${c.id}/results/${c.uid}`);if((await get(path)).exists())return 'duplicate';const clean=r=>({found:r.found,searches:r.searches,ms:r.found===3?Math.max(0,Math.min(22000,Math.round(r.seconds*1000))):22000});await set(path,{mission,manual:clean(a),smart:clean(b),submittedAt:serverTimestamp()});return 'sent'}
