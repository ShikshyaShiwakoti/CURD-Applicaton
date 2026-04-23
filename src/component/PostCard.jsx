import { useState } from "react";

const API = "http://localhost:5000/posts";

export default function PostCard({ post, setPosts }) {
  const [comment, setComment] = useState("");
  const imageUrl = post?.image || post?.img || post?.photo;

  const likePost = async () => {
    const res = await fetch(`${API}/like/${post._id}`, {
      method: "PUT",
    });

    const updated = await res.json();

    setPosts((prev) =>
      prev.map((p) => (p._id === post._id ? updated : p))
    );
  };

  const addComment = async () => {
    const res = await fetch(`${API}/comment/${post._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: comment }),
    });

    const updated = await res.json();

    setPosts((prev) =>
      prev.map((p) => (p._id === post._id ? updated : p))
    );

    setComment("");
  };

  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <div className="flex items-start gap-3 px-4 pt-4">
        <div className="grid h-10 w-10 place-items-center rounded-full bg-black/10 text-sm font-semibold text-black/70">
          {(post?.name?.[0] ?? "U").toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-[15px] font-semibold leading-5">
                {post.name ?? "User"}
              </div>
              <div className="text-xs text-black/60">
                Just now · 🌍
              </div>
            </div>
            <button className="grid h-9 w-9 place-items-center rounded-full text-black/60 hover:bg-black/5">
              ⋯
            </button>
          </div>

          {post.text && (
            <p className="mt-2 whitespace-pre-wrap text-[15px] leading-5 text-black/90">
              {post.text}
            </p>
          )}
        </div>
      </div>

      {imageUrl && (
        <div className="mt-3 bg-black/5">
          <img
            src={imageUrl}
            alt="Post"
            className="max-h-[520px] w-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      <div className="px-4 py-3">
        <div className="flex items-center justify-between text-sm text-black/60">
          <div className="flex items-center gap-2">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-[#1877F2] text-[11px] text-white">
              👍
            </span>
            <span>{post.likes ?? 0}</span>
          </div>
          <div className="flex items-center gap-3">
            <span>{post.comments?.length ?? 0} comments</span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 border-t pt-2 text-sm font-medium text-black/70">
          <button
            onClick={likePost}
            className="flex items-center justify-center gap-2 rounded-xl px-2 py-2 hover:bg-black/5"
          >
            <span>👍</span> Like
          </button>
          <button className="flex items-center justify-center gap-2 rounded-xl px-2 py-2 hover:bg-black/5">
            <span>💬</span> Comment
          </button>
          <button className="flex items-center justify-center gap-2 rounded-xl px-2 py-2 hover:bg-black/5">
            <span>↗️</span> Share
          </button>
        </div>

        {post.comments?.length ? (
          <div className="mt-3 space-y-2">
            {post.comments.map((c, i) => (
              <div key={i} className="flex gap-2">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-black/10 text-xs font-semibold text-black/70">
                  {(post?.name?.[0] ?? "U").toUpperCase()}
                </div>
                <div className="rounded-2xl bg-[#f0f2f5] px-3 py-2">
                  <div className="text-sm font-semibold leading-4">
                    {post.name ?? "User"}
                  </div>
                  <div className="text-sm text-black/80">
                    {c.text}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <div className="mt-3 flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-black/10 text-sm font-semibold text-black/70">
            U
          </div>
          <div className="flex flex-1 items-center gap-2 rounded-full bg-[#f0f2f5] px-4 py-2">
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write a comment…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-black/50"
            />
            <button
              onClick={addComment}
              disabled={!comment.trim()}
              className="text-sm font-semibold text-[#1877F2] disabled:opacity-40"
            >
              Post
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}