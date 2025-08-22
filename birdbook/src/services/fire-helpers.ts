import { auth, db } from '../config/firebaseConfig';
import {
  setDoc, doc, serverTimestamp, addDoc, collection,
  getDocs, query, where, orderBy, limit
} from 'firebase/firestore';

export async function ensureUserDoc() {
  const u = auth.currentUser;
  if (!u) return;
  await setDoc(doc(db, 'users', u.uid), {
    name: u.displayName || '',
    email: u.email || '',
    updatedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
  }, { merge: true });
}

export async function saveUserProfile(data: { name?: string; classroom?: string; email?: string; }) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Não autenticado');
  await setDoc(doc(db, 'users', uid), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

export async function createLog(title: string, content: string) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Não autenticado');
  const ref = await addDoc(collection(db, 'logs'), {
    userId: uid, title, content, sent: false, sentAt: null,
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function listLogs(max = 30) {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  const q = query(
    collection(db, 'logs'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(max)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
}
