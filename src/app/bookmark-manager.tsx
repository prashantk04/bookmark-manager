"use client";

import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";

type Bookmark = {
  id: string;
  title: string;
  url: string;
  created_at: string;
};

export default function BookmarkManager({
  initialBookmarks,
  user,
}: {
  initialBookmarks: Bookmark[];
  user: User;
}) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const supabase = createClient();

  useEffect(() => {
    // REALTIME SUBSCRIPTION
    const channel = supabase
      .channel("realtime bookmarks")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${user.id}`, // Only listen to my own changes
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setBookmarks((prev) => [payload.new as Bookmark, ...prev]);
          } else if (payload.eventType === "DELETE") {
            setBookmarks((prev) =>
              prev.filter((bookmark) => bookmark.id !== payload.old.id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, user.id]);

  const addBookmark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !url) return;

    // Optimistic UI updates are optional, but here we rely on Realtime 
    // or standard response to keep it simple.
    
    const { error } = await supabase.from("bookmarks").insert({
      title,
      url,
      user_id: user.id,
    });

    if (error) {
      alert("Error adding bookmark");
    } else {
      setTitle("");
      setUrl("");
    }
  };

  const deleteBookmark = async (id: string) => {
    await supabase.from("bookmarks").delete().match({ id });
  };

  return (
    <div className="space-y-6">
      {/* Input Form */}
      <form onSubmit={addBookmark} className="bg-white p-6 rounded-lg shadow-sm flex gap-4">
        <input
          type="text"
          placeholder="Title (e.g., Google)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border p-2 rounded flex-1 text-black"
        />
        <input
          type="url"
          placeholder="URL (https://...)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="border p-2 rounded flex-1 text-black"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Add
        </button>
      </form>

      {/* List */}
      <ul className="space-y-3">
        {bookmarks.map((b) => (
          <li
            key={b.id}
            className="bg-white p-4 rounded-lg shadow-sm flex justify-between items-center group"
          >
            <div>
              <a
                href={b.url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-blue-600 hover:underline"
              >
                {b.title}
              </a>
              <p className="text-xs text-gray-400">{b.url}</p>
            </div>
            <button
              onClick={() => deleteBookmark(b.id)}
              className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1 text-sm border border-red-200 rounded hover:bg-red-50"
            >
              Delete
            </button>
          </li>
        ))}
        {bookmarks.length === 0 && (
            <p className="text-center text-gray-400 mt-10">No bookmarks yet.</p>
        )}
      </ul>
    </div>
  );
}