import { auth } from '../config/firebaseConfig';
import { GoogleAuthProvider, signInWithPopup, signInWithRedirect } from 'firebase/auth';

const isWeb = typeof window !== 'undefined';

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    if (isWeb) return await signInWithPopup(auth, provider);
    return await signInWithRedirect(auth, provider);
  } catch {
    return await signInWithRedirect(auth, provider);
  }
}
