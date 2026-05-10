import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { initializeFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

// Connection test with improved logging
async function testConnection() {
  try {
    console.log('Testing Firestore connection to database:', firebaseConfig.firestoreDatabaseId);
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('Firestore connection successful.');
  } catch (error: any) {
    console.error("Firestore connectivity issue:", error);
    if(error?.message?.includes('the client is offline') || error?.code === 'unavailable') {
      console.warn("Retrying Firestore connection in 5s... (Check your internet or Firebase config)");
      setTimeout(testConnection, 5000);
    }
  }
}
testConnection();
