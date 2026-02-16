import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import BookmarkManager from "./bookmark-manager";

export default async function Home() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login");
  }

  // Fetch initial data server side
  const { data: bookmarks } = await supabase
    .from("bookmarks")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">My Bookmarks</h1>
          <form action="/auth/signout" method="post">
            <button className="text-sm text-red-600 hover:text-red-800">
              Sign Out
            </button>
          </form>
        </div>
        
        {/* We pass the user and initial bookmarks to the client component */}
        <BookmarkManager initialBookmarks={bookmarks || []} user={user} />
      </div>
    </main>
  );
}