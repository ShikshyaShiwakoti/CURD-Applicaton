import { useEffect, useState } from "react";
import PostCard from "./component/PostCard";

const API = "http://localhost:5000/posts";

function Icon({ children, className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      {children}
    </svg>
  );
}

function IconSearch(props) {
  return (
    <Icon {...props}>
      <path d="M10.5 3a7.5 7.5 0 1 0 4.63 13.41l3.23 3.23a1 1 0 0 0 1.41-1.41l-3.23-3.23A7.5 7.5 0 0 0 10.5 3Zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z" />
    </Icon>
  );
}

function IconMenu(props) {
  return (
    <Icon {...props}>
      <path d="M4 7a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H5a1 1 0 0 1-1-1Zm0 5a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H5a1 1 0 0 1-1-1Zm1 4a1 1 0 1 0 0 2h14a1 1 0 1 0 0-2H5Z" />
    </Icon>
  );
}

function IconMessenger(props) {
  return (
    <Icon {...props}>
      <path d="M12 3C6.48 3 2 6.84 2 11.57c0 2.7 1.5 5.13 3.86 6.72v2.63a1 1 0 0 0 1.53.85l2.94-1.76c.54.1 1.1.15 1.67.15 5.52 0 10-3.84 10-8.57S17.52 3 12 3Zm.18 13.02c-.52 0-1.03-.06-1.52-.18a1 1 0 0 0-.74.1l-2.06 1.23v-1.6a1 1 0 0 0-.42-.81C5.52 13.52 4 11.63 4 9.57 4 6.02 7.58 4 12 4s8 2.02 8 5.57-3.58 6.45-7.82 6.45Zm3.06-6.2-2.34 1.69-1.53-1.2a1 1 0 0 0-1.15-.04L8.2 11.6a1 1 0 1 0 1.18 1.62l1.6-1.16 1.6 1.25a1 1 0 0 0 1.2.02l2.66-1.93a1 1 0 1 0-1.18-1.62Z" />
    </Icon>
  );
}

function IconBell(props) {
  return (
    <Icon {...props}>
      <path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm6-6V11a6 6 0 1 0-12 0v5l-1.2 1.6A1 1 0 0 0 5.6 19h12.8a1 1 0 0 0 .8-1.4L18 16Zm-2 .33.6.8H7.4l.6-.8A1 1 0 0 0 8.2 16v-5a3.8 3.8 0 1 1 7.6 0v5a1 1 0 0 0 .2.33Z" />
    </Icon>
  );
}

const FALLBACK_POSTS = [
  {
    _id: "demo-1",
    name: "Demo User",
    text: "Your API is not reachable right now (localhost:5000). This is a demo feed so you can still see the Facebook UI.",
    image: "https://picsum.photos/seed/fb-demo-1/1200/700",
    likes: 12,
    comments: [{ text: "Nice!" }, { text: "Works great." }],
  },
  {
    _id: "demo-2",
    name: "Shikshya",
    text: "Once your backend starts, real posts will load automatically.",
    image: "https://picsum.photos/seed/fb-demo-2/1200/700",
    likes: 4,
    comments: [{ text: "Ok got it" }],
  },
  {
    _id: "demo-3",
    name: "Marketplace",
    text: "New deals today in Marketplace. Check out featured items below.",
    image: "https://picsum.photos/seed/fb-demo-3/1200/700",
    likes: 28,
    comments: [{ text: "Great offers!" }],
  },
];

function App() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [feedError, setFeedError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const fetchPosts = async ({ signal } = {}) => {
    const res = await fetch(API, { signal });
    if (!res.ok) {
      throw new Error(`Feed request failed (${res.status})`);
    }
    const data = await res.json();
    if (!Array.isArray(data)) {
      throw new Error("Feed response is not an array");
    }
    return data;
  };

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 150);
    return () => clearTimeout(t);
  }, [searchTerm]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFeedError("");

    fetchPosts({ signal: controller.signal })
      .then((data) => {
        setPosts((prev) => {
          if (page <= 1) return data;
          const seen = new Set(prev.map((p) => p._id));
          const merged = [...prev];
          for (const p of data) {
            if (!seen.has(p._id)) merged.push(p);
          }
          return merged;
        });
      })
      .catch((e) => {
        setFeedError(
          "Could not load posts from the backend. Showing a demo feed instead."
        );
        setPosts((prev) => (prev?.length ? prev : FALLBACK_POSTS));
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [page]);

  const normalized = debouncedSearch.toLowerCase();
  const filteredPosts =
    normalized.length > 0
      ? posts.filter((p) => {
          const name = String(p?.name ?? "").toLowerCase();
          const text = String(p?.text ?? "").toLowerCase();
          return name.includes(normalized) || text.includes(normalized);
        })
      : posts;

  const suggestions =
    normalized.length > 0
      ? filteredPosts.slice(0, 8)
      : [];

  const memories = posts.slice(0, 3);

  const marketplaceItems = [
    {
      id: "mk-1",
      title: "iPhone 13 Pro",
      price: "Rs 78,000",
      location: "Kathmandu",
      image: "https://picsum.photos/seed/market-iphone/600/600",
    },
    {
      id: "mk-2",
      title: "Gaming Chair",
      price: "Rs 9,500",
      location: "Lalitpur",
      image: "https://picsum.photos/seed/market-chair/600/600",
    },
    {
      id: "mk-3",
      title: "Mountain Bike",
      price: "Rs 22,000",
      location: "Bhaktapur",
      image: "https://picsum.photos/seed/market-bike/600/600",
    },
    {
      id: "mk-4",
      title: "AirPods Pro",
      price: "Rs 18,500",
      location: "Pokhara",
      image: "https://picsum.photos/seed/market-airpods/600/600",
    },
  ];

  // Infinite Scroll
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >=
        document.body.offsetHeight
      ) {
        setPage((p) => p + 1);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 bg-[#1877F2] text-white shadow">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-3 px-4">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-white/15 font-extrabold tracking-tight">
              f
            </div>
            <div className="hidden text-lg font-semibold sm:block">
              facebook
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center px-2">
            <div className="relative w-full max-w-[520px]">
              <div className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2">
              <IconSearch className="h-4 w-4 text-white/90" />
              <input
                className="w-full bg-transparent text-sm outline-none placeholder:text-white/80"
                placeholder="Search Facebook"
                aria-label="Search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => setIsSearchOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setIsSearchOpen(false);
                  }}
              />
              </div>

              {isSearchOpen && suggestions.length > 0 ? (
                <div
                  className="absolute left-0 right-0 top-[52px] overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/10"
                  onMouseDown={(e) => e.preventDefault()}
                >
                  <div className="px-4 py-2 text-xs font-semibold text-black/60">
                    Results
                  </div>
                  <div className="max-h-[360px] overflow-auto pb-2">
                    {suggestions.map((p) => (
                      <button
                        key={p._id}
                        className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-black/5"
                        onClick={() => {
                          setSearchTerm(String(p?.name ?? ""));
                          setIsSearchOpen(false);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <div className="grid h-9 w-9 flex-none place-items-center rounded-full bg-black/10 text-sm font-semibold text-black/70">
                          {(p?.name?.[0] ?? "U").toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-black/90">
                            {p.name ?? "User"}
                          </div>
                          <div className="line-clamp-2 text-sm text-black/70">
                            {p.text ?? ""}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="grid h-9 w-9 place-items-center rounded-full bg-white/15 hover:bg-white/20">
              <IconMenu className="h-5 w-5" />
            </button>
            <button className="grid h-9 w-9 place-items-center rounded-full bg-white/15 hover:bg-white/20">
              <IconMessenger className="h-5 w-5" />
            </button>
            <button className="grid h-9 w-9 place-items-center rounded-full bg-white/15 hover:bg-white/20">
              <IconBell className="h-5 w-5" />
            </button>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-white/20 text-sm font-semibold">
              U
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1280px] grid-cols-1 gap-4 px-4 py-5 lg:grid-cols-[320px_1fr_320px]">
        <aside className="hidden lg:block">
          <div className="sticky top-20 space-y-3">
            <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-[#E7F3FF] text-[#1877F2] font-bold">
                  U
                </div>
                <div className="leading-tight">
                  <div className="font-semibold">Your Profile</div>
                  <div className="text-sm text-black/60">See your profile</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5">
              <div className="text-sm font-semibold text-black/70">
                Shortcuts
              </div>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-black/5">
                  <span>👥</span> Friends
                </div>
                <div className="flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-black/5">
                  <span>🕒</span> Memories
                </div>
                <div className="flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-black/5">
                  <span>🏪</span> Marketplace
                </div>
                <div className="flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-black/5">
                  <span>📺</span> Watch
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-black/70">
                  Memories
                </div>
                <button
                  className="text-xs font-semibold text-[#1877F2]"
                  onClick={() => {
                    setSearchTerm("");
                    setIsSearchOpen(false);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  See all
                </button>
              </div>

              <div className="mt-3 space-y-2">
                {memories.map((p) => (
                  <div
                    key={p._id}
                    className="rounded-xl bg-[#f0f2f5] px-3 py-2"
                  >
                    <div className="truncate text-sm font-semibold text-black/80">
                      {p.name ?? "User"}
                    </div>
                    <div className="line-clamp-2 text-sm text-black/70">
                      {p.text ?? ""}
                    </div>
                  </div>
                ))}
                {memories.length === 0 ? (
                  <div className="text-sm text-black/60">
                    No memories yet.
                  </div>
                ) : null}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-black/70">
                  Marketplace
                </div>
                <button className="text-xs font-semibold text-[#1877F2]">
                  Browse
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {marketplaceItems.slice(0, 4).map((it) => (
                  <div
                    key={it.id}
                    className="overflow-hidden rounded-xl bg-[#f0f2f5]"
                  >
                    <div className="aspect-square bg-black/5">
                      <img
                        src={it.image}
                        alt={it.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-2">
                      <div className="truncate text-xs font-semibold text-black/80">
                        {it.price}
                      </div>
                      <div className="truncate text-xs text-black/70">
                        {it.title}
                      </div>
                      <div className="truncate text-[11px] text-black/50">
                        {it.location}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="mx-auto w-full max-w-[680px] space-y-4">
            {feedError ? (
              <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 shadow-sm ring-1 ring-amber-200">
                {feedError}
              </div>
            ) : null}

            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-black/10 text-sm font-semibold">
                  U
                </div>
                <button className="flex-1 rounded-full bg-[#f0f2f5] px-4 py-2 text-left text-sm text-black/60 hover:bg-black/5">
                  What&apos;s on your mind?
                </button>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t pt-3 text-sm">
                <button className="flex items-center justify-center gap-2 rounded-xl px-2 py-2 hover:bg-black/5">
                  <span>🎥</span> Live video
                </button>
                <button className="flex items-center justify-center gap-2 rounded-xl px-2 py-2 hover:bg-black/5">
                  <span>🖼️</span> Photo/video
                </button>
                <button className="flex items-center justify-center gap-2 rounded-xl px-2 py-2 hover:bg-black/5">
                  <span>😊</span> Feeling/activity
                </button>
              </div>
            </div>

            {loading ? (
              <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
                <div className="animate-pulse space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-black/10" />
                    <div className="h-3 w-40 rounded bg-black/10" />
                  </div>
                  <div className="h-3 w-11/12 rounded bg-black/10" />
                  <div className="h-3 w-9/12 rounded bg-black/10" />
                </div>
              </div>
            ) : null}

            {filteredPosts.length === 0 && !loading ? (
              <div className="rounded-2xl bg-white p-4 text-sm text-black/70 shadow-sm ring-1 ring-black/5">
                No results for <span className="font-semibold">{debouncedSearch}</span>.
              </div>
            ) : null}

            {filteredPosts.map((post) => (
              <PostCard key={post._id} post={post} setPosts={setPosts} />
            ))}
          </div>
        </section>

        <aside className="hidden lg:block">
          <div className="sticky top-20 space-y-3">
            <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-black/70">
                  Contacts
                </div>
                <div className="flex gap-2 text-black/60">
                  <button className="grid h-8 w-8 place-items-center rounded-full hover:bg-black/5">
                    🔍
                  </button>
                  <button className="grid h-8 w-8 place-items-center rounded-full hover:bg-black/5">
                    ⋯
                  </button>
                </div>
              </div>

              <div className="mt-2 space-y-1 text-sm">
                {["Aarya", "Suman", "Kiran", "Riya", "Bikash"].map((n) => (
                  <div
                    key={n}
                    className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-black/5"
                  >
                    <div className="relative">
                      <div className="grid h-9 w-9 place-items-center rounded-full bg-black/10 font-semibold">
                        {n[0]}
                      </div>
                      <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                    </div>
                    <div className="font-medium">{n}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default App;