import {
  onAuthStateChanged,
  signInWithPopup,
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

export function subscribeToAuth(
  callback: (user: User | null) => void,
) {
  return onAuthStateChanged(auth, callback);
}