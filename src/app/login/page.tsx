"use client";
import { createClient } from "@/utils/supabase/client";

export default function LoginPage() {
  const supabase = createClient();

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/auth/callback`,
      },
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-gray-800 p-10 shadow-lg text-center">
        <h2 className="text-3xl font-bold tracking-tight">Bookmark Manager</h2>
        <p className="text-gray-400">Sign in to sync your bookmarks</p>
        <button
          onClick={handleLogin}
          className="w-full rounded-md bg-white px-4 py-3 text-black font-semibold hover:bg-gray-200 transition"
        >
          Sign in with Google
        </button>
      </div>
    </div>
  );
}