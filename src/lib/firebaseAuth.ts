import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithCustomToken,
  type User,
} from "firebase/auth";

import {
  auth,
  googleProvider,
} from "@/lib/firebase.config";

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(
    auth,
    googleProvider,
  );

  return result.user;
}

export async function signInWithOtp(firebaseToken: string): Promise<User> {
  const result = await signInWithCustomToken(auth, firebaseToken);
  return result.user;
}

export function subscribeToAuth(
  callback: (user: User | null) => void,
) {
  return onAuthStateChanged(auth, callback);
}
