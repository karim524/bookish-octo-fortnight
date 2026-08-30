import { useState, useEffect, useRef } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  Search,
  Home,
  Users,
  Bell,
  Send,
  X,
  ImagePlus,
  BadgeCheck,
} from "lucide-react";

const FRIENDS = [
  { id: "sam", name: "Sam Cortez", tag: "Fondateur de Sambook", color: "from-indigo-500 to-violet-600", online: true, verified: true },
  { id: "lea", name: "Léa Fontaine", tag: "Amie", color: "from-rose-400 to-pink-500", online: true },
  { id: "tom", name: "Tom Battaglia", tag: "Ami", color: "from-amber-400 to-orange-500", online: true },
  { id: "nora", name: "Nora Idrissi", tag: "Amie", color: "from-emerald-400 to-teal-500", online: false },
  { id: "yanis", name: "Yanis Boumediene", tag: "Ami", color: "from-sky-400 to-blue-500", online: true },
];

const ME = { name: "Moi", color: "from-fuchsia-500 to-indigo-500", online: true };

const INITIAL_POSTS = [
  {
    id: 1,
    authorId: "sam",
    time: "Il y a 2 h",
    text: "Bienvenue sur Sambook 🎉 On construit le meilleur réseau social du monde, un post à la fois. Dites bonjour !",
    likes: 214,
    liked: false,
    comments: [{ id: 1, authorId: "lea", text: "On est trop content d'être là 🔥" }],
  },
  {
    id: 2,
    authorId: "lea",
    time: "Il y a 4 h",
    text: "Petit café, grand ciel bleu ☕️. Journée parfaite pour coder.",
    likes: 58,
    liked: false,
    comments: [],
  },
  {
    id: 3,
    authorId: "tom",
    time: "Il y a 6 h",
    text: "Qui est chaud pour un foot samedi ? ⚽️",
    likes: 31,
    liked: false,
    comments: [{ id: 1, authorId: "yanis", text: "Présent !" }],
  },
];

const REPLIES = [
  "Grave, je suis d'accord 😄",
  "Haha trop bien, raconte-moi la suite !",
  "Ok je note 👍",
  "Sérieux ?! Dis m'en plus",
  "Ça marche, à tout de suite",
  "😂😂😂 mdr",
  "Bien reçu, j'arrive",
];

function initials(name) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("");
}

function Avatar({ friend, size = "w-10 h-10" }) {
  return (
    <div className="relative shrink-0">
      <div className={`${size} rounded-full bg-gradient-to-br ${friend.color} flex items-center justify-center text-white font-display font-bold`}>
        {initials(friend.name)}
      </div>
      {friend.online && <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />}
    </div>
  );
}

export default function Sambook() {
  const [view, setView] = useState("feed");
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [draft, setDraft] = useState("");
  const [openChats, setOpenChats] = useState([]);
  const [messages, setMessages] = useState({});
  const [typing, setTyping] = useState({});
  const [commentDraft, setCommentDraft] = useState({});
  const [openComments, setOpenComments] = useState({});
  const welcomedRef = useRef(false);

  useEffect(() => {
    if (welcomedRef.current) return;
    welcomedRef.current = true;
    const t = setTimeout(() => {
      setOpenChats(["sam"]);
      setTyping((p) => ({ ...p, sam: true }));
      setTimeout(() => {
        setTyping((p) => ({ ...p, sam: false }));
        setMessages((p) => ({
          ...p,
          sam: [{ from: "them", text: "Salut 👋 Bienvenue sur Sambook, je suis Sam, le fondateur. Dis-moi tout !" }],
        }));
      }, 1400);
    }, 1200);
    return () => clearTimeout(t);
  }, []);

  function friendOf(id) {
    return id === "me" ? ME : FRIENDS.find((f) => f.id === id);
  }

  function toggleLike(postId) {
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p)));
  }

  function publishPost() {
    if (!draft.trim()) return;
    setPosts((prev) => [{ id: Date.now(), authorId: "me", time: "À l'instant", text: draft.trim(), likes: 0, liked: false, comments: [] }, ...prev]);
    setDraft("");
  }

  function addComment(postId) {
    const text = (commentDraft[postId] || "").trim();
    if (!text) return;
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, { id: Date.now(), authorId: "me", text }] } : p)));
    setCommentDraft((prev) => ({ ...prev, [postId]: "" }));
  }

  function openChat(id) {
    setOpenChats((prev) => (prev.includes(id) ? prev : [...prev, id].slice(-3)));
  }

  function closeChat(id) {
    setOpenChats((prev) => prev.filter((f) => f !== id));
  }

  function sendMessage(id, text) {
    if (!text.trim()) return;
    setMessages((prev) => ({ ...prev, [id]: [...(prev[id] || []), { from: "me", text: text.trim() }] }));
    setTyping((p) => ({ ...p, [id]: true }));
    const delay = 900 + Math.random() * 1000;
    setTimeout(() => {
      setTyping((p) => ({ ...p, [id]: false }));
      const reply = REPLIES[Math.floor(Math.random() * REPLIES.length)];
      setMessages((prev) => ({ ...prev, [id]: [...(prev[id] || []), { from: "them", text: reply }] }));
    }, delay);
  }

  return (
    <div className="min-h-screen w-full font-body" style={{ background: "#F6F4FF" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-body { font-family: 'Inter', sans-serif; }
      `}</style>

      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-violet-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-display font-bold text-lg">S</div>
            <span className="font-display font-bold text-xl text-[#1A1533] tracking-tight">Sambook</span>
          </div>
          <div className="flex-1 max-w-md hidden sm:flex items-center gap-2 bg-violet-50 rounded-full px-4 py-2">
            <Search className="w-4 h-4 text-violet-400" />
            <input placeholder="Rechercher sur Sambook" className="bg-transparent outline-none text-sm w-full placeholder:text-violet-400" />
          </div>
          <nav className="flex-1 flex items-center justify-center gap-1">
            <button onClick={() => setView("feed")} className={`px-4 py-2 rounded-xl font-medium text-sm flex items-center gap-2 transition ${view === "feed" ? "bg-violet-100 text-indigo-700" : "text-slate-500 hover:bg-violet-50"}`}>
              <Home className="w-4 h-4" /> <span className="hidden md:inline">Fil</span>
            </button>
            <button onClick={() => setView("friends")} className={`px-4 py-2 rounded-xl font-medium text-sm flex items-center gap-2 transition ${view === "friends" ? "bg-violet-100 text-indigo-700" : "text-slate-500 hover:bg-violet-50"}`}>
              <Users className="w-4 h-4" /> <span className="hidden md:inline">Amis</span>
            </button>
          </nav>
          <div className="flex items-center gap-3">
            <button className="w-9 h-9 rounded-full bg-violet-50 flex items-center justify-center text-indigo-600 hover:bg-violet-100">
              <Bell className="w-4 h-4" />
            </button>
            <Avatar friend={ME} size="w-9 h-9" />
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-[240px_1fr_260px] gap-6 py-6">
        <aside className="hidden lg:flex flex-col gap-1">
          {[{ icon: Home, label: "Fil d'actualité", v: "feed" }, { icon: Users, label: "Amis", v: "friends" }].map(({ icon: Icon, label, v }) => (
            <button key={v} onClick={() => setView(v)} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${view === v ? "bg-white shadow-sm text-indigo-700" : "text-slate-600 hover:bg-white/60"}`}>
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
          <div className="mt-6 px-3 text-xs font-semibold text-violet-400 uppercase tracking-wide">Raccourcis</div>
          {FRIENDS.slice(1).map((f) => (
            <button key={f.id} onClick={() => openChat(f.id)} className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-600 hover:bg-white/60">
              <Avatar friend={f} size="w-7 h-7" />
              {f.name}
            </button>
          ))}
        </aside>

        <main className="flex flex-col gap-4">
          {view === "feed" ? (
            <>
              <div className="bg-white rounded-2xl shadow-sm p-4">
                <div className="flex items-center gap-3">
                  <Avatar friend={ME} />
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Quoi de neuf ?"
                    className="flex-1 bg-violet-50 rounded-full px-4 py-2.5 text-sm outline-none placeholder:text-violet-400"
                    onKeyDown={(e) => e.key === "Enter" && publishPost()}
                  />
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-violet-50">
                  <span className="flex items-center gap-2 text-xs text-slate-400">
                    <ImagePlus className="w-4 h-4" /> Photo
                  </span>
                  <button onClick={publishPost} disabled={!draft.trim()} className="bg-indigo-600 disabled:bg-violet-200 text-white text-sm font-semibold px-4 py-1.5 rounded-full hover:bg-indigo-700 transition">
                    Publier
                  </button>
                </div>
              </div>

              {posts.map((post) => {
                const author = friendOf(post.authorId);
                return (
                  <article key={post.id} className="bg-white rounded-2xl shadow-sm p-4">
                    <div className="flex items-center gap-3">
                      <Avatar friend={author} />
                      <div>
                        <div className="flex items-center gap-1 font-semibold text-sm text-[#1A1533]">
                          {author.name}
                          {author.verified && <BadgeCheck className="w-3.5 h-3.5 text-indigo-500" />}
                        </div>
                        <div className="text-xs text-slate-400">{post.time}</div>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-slate-700 leading-relaxed">{post.text}</p>
                    <div className="flex items-center gap-5 mt-3 pt-3 border-t border-violet-50">
                      <button onClick={() => toggleLike(post.id)} className={`flex items-center gap-1.5 text-sm font-medium transition ${post.liked ? "text-rose-500" : "text-slate-500 hover:text-rose-500"}`}>
                        <Heart className={`w-4 h-4 transition-transform ${post.liked ? "scale-110 fill-rose-500" : ""}`} /> {post.likes}
                      </button>
                      <button onClick={() => setOpenComments((p) => ({ ...p, [post.id]: !p[post.id] }))} className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600">
                        <MessageCircle className="w-4 h-4" /> {post.comments.length}
                      </button>
                      <button className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600">
                        <Share2 className="w-4 h-4" /> Partager
                      </button>
                    </div>
                    {openComments[post.id] && (
                      <div className="mt-3 pt-3 border-t border-violet-50 flex flex-col gap-2">
                        {post.comments.map((c) => {
                          const ca = friendOf(c.authorId);
                          return (
                            <div key={c.id} className="flex items-start gap-2">
                              <Avatar friend={ca} size="w-6 h-6" />
                              <div className="bg-violet-50 rounded-2xl px-3 py-1.5 text-xs text-slate-700">
                                <span className="font-semibold">{ca.name}</span> {c.text}
                              </div>
                            </div>
                          );
                        })}
                        <input
                          value={commentDraft[post.id] || ""}
                          onChange={(e) => setCommentDraft((p) => ({ ...p, [post.id]: e.target.value }))}
                          onKeyDown={(e) => e.key === "Enter" && addComment(post.id)}
                          placeholder="Écrire un commentaire..."
                          className="flex-1 bg-violet-50 rounded-full px-3 py-1.5 text-xs outline-none placeholder:text-violet-400 mt-1"
                        />
                      </div>
                    )}
                  </article>
                );
              })}
            </>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {FRIENDS.map((f) => (
                <div key={f.id} className="bg-white rounded-2xl shadow-sm p-4 flex flex-col items-center text-center gap-2">
                  <Avatar friend={f} size="w-16 h-16" />
                  <div className="font-semibold text-sm text-[#1A1533] flex items-center gap-1">
                    {f.name} {f.verified && <BadgeCheck className="w-3.5 h-3.5 text-indigo-500" />}
                  </div>
                  <div className="text-xs text-slate-400">{f.tag}</div>
                  <button onClick={() => openChat(f.id)} className="mt-1 bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-indigo-100">
                    Envoyer un message
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>

        <aside className="hidden lg:flex flex-col gap-1">
          <div className="px-3 text-xs font-semibold text-violet-400 uppercase tracking-wide mb-1">Contacts</div>
          {FRIENDS.map((f) => (
            <button key={f.id} onClick={() => openChat(f.id)} className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-600 hover:bg-white/60">
              <Avatar friend={f} size="w-8 h-8" />
              <span className="flex-1 text-left">{f.name}</span>
            </button>
          ))}
        </aside>
      </div>

      <div className="fixed bottom-0 right-4 flex items-end gap-3 z-40">
        {openChats.map((id) => {
          const f = friendOf(id);
          const msgs = messages[id] || [];
          return <ChatWindow key={id} friend={f} messages={msgs} isTyping={!!typing[id]} onSend={(t) => sendMessage(id, t)} onClose={() => closeChat(id)} />;
        })}
      </div>
    </div>
  );
}

function ChatWindow({ friend, messages, isTyping, onSend, onClose }) {
  const [text, setText] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function submit() {
    if (!text.trim()) return;
    onSend(text);
    setText("");
  }

  return (
    <div className="w-72 bg-white rounded-t-2xl shadow-2xl border border-violet-100 flex flex-col overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
        <Avatar friend={friend} size="w-7 h-7" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold truncate">{friend.name}</div>
          <div className="text-[10px] text-indigo-100">{friend.online ? "Actif maintenant" : "Hors ligne"}</div>
        </div>
        <button onClick={onClose} className="text-indigo-100 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="h-64 overflow-y-auto px-3 py-2 flex flex-col gap-1.5 bg-violet-50/40">
        {messages.length === 0 && !isTyping && <div className="text-xs text-slate-400 text-center mt-6">Dites bonjour à {friend.name.split(" ")[0]} 👋</div>}
        {messages.map((m, i) => (
          <div key={i} className={`max-w-[80%] px-3 py-1.5 rounded-2xl text-xs leading-relaxed ${m.from === "me" ? "bg-indigo-600 text-white self-end rounded-br-sm" : "bg-white text-slate-700 self-start rounded-bl-sm shadow-sm"}`}>
            {m.text}
          </div>
        ))}
        {isTyping && (
          <div className="self-start bg-white shadow-sm rounded-2xl rounded-bl-sm px-3 py-2 flex gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-300 animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-violet-300 animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-violet-300 animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        )}
        <div ref={endRef} />
      </div>
      <div className="flex items-center gap-2 px-2 py-2 border-t border-violet-100">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Écrire un message..."
          className="flex-1 bg-violet-50 rounded-full px-3 py-1.5 text-xs outline-none placeholder:text-violet-400"
        />
        <button onClick={submit} className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700">
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
