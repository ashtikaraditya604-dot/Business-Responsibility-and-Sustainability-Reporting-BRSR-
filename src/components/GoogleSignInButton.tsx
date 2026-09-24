import { useState } from "react";

import { signInWithGoogle } from "@/lib/firebaseAuth";

export function GoogleSignInButton() {
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    try {
      setLoading(true);

      const user = await signInWithGoogle();

      console.log("Signed in:", user.uid);
    } catch (error) {
      console.error("Google sign-in failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSignIn}
      disabled={loading}
    >
      {loading ? "Signing in..." : "Sign in with Google"}
    </button>
  );
}