// import { useEffect, useRef, useState } from "react";
// import axios from "axios";
// import { io } from "socket.io-client";

// const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
// const api = axios.create({ baseURL: `${API}/api` });
// api.interceptors.request.use((c) => {
//   const u = JSON.parse(localStorage.getItem("wisp_user") || "null");
//   if (u?.token) c.headers.Authorization = `Bearer ${u.token}`;
//   return c;
// });

// const initials = (n = "") => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
// const hue = (s = "") => { let h = 0; for (const c of s) h = c.charCodeAt(0) + ((h << 5) - h); return Math.abs(h) % 360; };
// const REACT_SET = ["❤️", "😂", "😮", "😢", "🙏", "👍"];
// const EMOJIS = "😀 😁 😂 🤣 😊 😍 😘 😜 🤔 😎 😭 😡 👍 👎 🙏 👏 🔥 🎉 ❤️ 💯".split(" ");

// const fmtTime = (d) => new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
// const fmtDay = (d) => {
//   const t = new Date(d), now = new Date();
//   const strip = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
//   const diff = (strip(now) - strip(t)) / 86400000;
//   if (diff === 0) return "Today";
//   if (diff === 1) return "Yesterday";
//   return t.toLocaleDateString([], { day: "numeric", month: "short", year: t.getFullYear() !== now.getFullYear() ? "numeric" : undefined });
// };
// const lastSeenLabel = (iso) => {
//   if (!iso) return "Offline";
//   const mins = Math.floor((Date.now() - new Date(iso)) / 60000);
//   if (mins < 1) return "last seen just now";
//   if (mins < 60) return `last seen ${mins}m ago`;
//   if (mins < 1440) return `last seen ${fmtTime(iso)}`;
//   return `last seen ${fmtDay(iso)}`;
// };

// const Avatar = ({ name, size = 40, online, dot }) => (
//   <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.38, background: `hsl(${hue(name)},60%,55%)` }}>
//     {initials(name)}
//     {dot && <span className={`dot ${online ? "on" : "off"}`} />}
//   </div>
// );

// const Tick = ({ status }) => (
//   <span className={`tick ${status === "read" ? "read" : ""}`}>
//     {status === "sent" ? "✓" : "✓✓"}
//   </span>
// );

// // ---------- Auth screen (login + register in one) ----------
// function AuthScreen({ onAuth }) {
//   const [mode, setMode] = useState("login");
//   const [form, setForm] = useState({ username: "", email: "", password: "" });
//   const [err, setErr] = useState("");
//   const [busy, setBusy] = useState(false);

//   const submit = async (e) => {
//     e.preventDefault();
//     setErr(""); setBusy(true);
//     try {
//       const path = mode === "login" ? "/auth/login" : "/auth/register";
//       const body = mode === "login" ? { email: form.email, password: form.password } : form;
//       const { data } = await api.post(path, body);
//       localStorage.setItem("wisp_user", JSON.stringify(data));
//       onAuth(data);
//     } catch (e2) {
//       setErr(e2.response?.data?.message || "Something went wrong");
//     } finally { setBusy(false); }
//   };

//   return (
//     <div className="auth-screen">
//       <div className="auth-aside">
//         <div className="mark"><span /><span /><span /></div>
//         <h1>Wisp</h1>
//         <p>Real-time DMs and groups, built to feel instant.</p>
//       </div>
//       <div className="auth-wrap">
//         <form className="auth-form" onSubmit={submit}>
//           <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
//           {err && <div className="err">{err}</div>}
//           {mode === "register" && (
//             <label>Username
//               <input required minLength={3} value={form.username}
//                 onChange={(e) => setForm({ ...form, username: e.target.value })} />
//             </label>
//           )}
//           <label>Email
//             <input type="email" required value={form.email}
//               onChange={(e) => setForm({ ...form, email: e.target.value })} />
//           </label>
//           <label>Password
//             <input type="password" required minLength={6} value={form.password}
//               onChange={(e) => setForm({ ...form, password: e.target.value })} />
//           </label>
//           <button className="btn primary" disabled={busy}>
//             {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
//           </button>
//           <p className="switch">
//             {mode === "login" ? "New to Wisp?" : "Already have an account?"}{" "}
//             <a onClick={() => setMode(mode === "login" ? "register" : "login")}>
//               {mode === "login" ? "Create an account" : "Sign in"}
//             </a>
//           </p>
//         </form>
//       </div>
//     </div>
//   );
// }

// // ---------- New chat / new group modal ----------
// function NewModal({ isGroup, onClose, onCreated }) {
//   const [q, setQ] = useState(""); const [name, setName] = useState("");
//   const [users, setUsers] = useState([]); const [sel, setSel] = useState([]); const [err, setErr] = useState("");

//   useEffect(() => {
//     const t = setTimeout(() => api.get(`/users?search=${encodeURIComponent(q)}`).then((r) => setUsers(r.data)).catch(() => {}), 250);
//     return () => clearTimeout(t);
//   }, [q]);

//   const toggle = (u) => setSel((s) => s.some((x) => x._id === u._id) ? s.filter((x) => x._id !== u._id) : [...s, u]);

//   const create = async (directUserId) => {
//     setErr("");
//     try {
//       if (isGroup) {
//         if (!name.trim()) return setErr("Give your group a name");
//         if (!sel.length) return setErr("Add at least one member");
//         const { data } = await api.post("/conversations/group", { name, participantIds: sel.map((u) => u._id) });
//         onCreated(data);
//       } else {
//         const userId = directUserId || sel[0]?._id;
//         if (!userId) return setErr("Pick someone to message");
//         const { data } = await api.post("/conversations/dm", { userId });
//         onCreated(data);
//       }
//     } catch (e) { setErr(e.response?.data?.message || "Failed"); }
//   };

//   return (
//     <div className="overlay" onClick={onClose}>
//       <div className="modal" onClick={(e) => e.stopPropagation()}>
//         <div className="modal-head"><h3>{isGroup ? "New group" : "New message"}</h3><button className="ibtn" onClick={onClose}>✕</button></div>
//         {isGroup && <input className="search" placeholder="Group name…" value={name} onChange={(e) => setName(e.target.value)} />}
//         {!!sel.length && <div className="chips">{sel.map((u) => <span key={u._id} className="chip" onClick={() => toggle(u)}>{u.username} ✕</span>)}</div>}
//         <input className="search" placeholder="Search username…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
//         {err && <div className="err">{err}</div>}
//         <div className="list">
//           {users.map((u) => (
//             <button key={u._id} className={`row ${sel.some((s) => s._id === u._id) ? "sel" : ""}`}
//               onClick={() => (isGroup ? toggle(u) : create(u._id))}>
//               <Avatar name={u.username} size={34} /><span>{u.username}</span>
//               {isGroup && sel.some((s) => s._id === u._id) && <span className="check">✓</span>}
//             </button>
//           ))}
//           {!users.length && <div className="empty">No users found</div>}
//         </div>
//         {isGroup && <button className="btn primary" onClick={create}>Create group</button>}
//       </div>
//     </div>
//   );
// }

// // ---------- Forward modal (pick a conversation to resend a message to) ----------
// function ForwardModal({ convos, nameOf, onClose, onPick }) {
//   return (
//     <div className="overlay" onClick={onClose}>
//       <div className="modal" onClick={(e) => e.stopPropagation()}>
//         <div className="modal-head"><h3>Forward to…</h3><button className="ibtn" onClick={onClose}>✕</button></div>
//         <div className="list">
//           {convos.map((c) => (
//             <button key={c._id} className="row" onClick={() => onPick(c)}>
//               <Avatar name={nameOf(c)} size={34} /><span>{nameOf(c)}</span>
//             </button>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// // ---------- Message right-click / long-press context menu ----------
// function MsgMenu({ x, y, own, onReply, onForward, onCopy, onEdit, onDelete, onReact, onClose }) {
//   useEffect(() => {
//     const h = () => onClose();
//     window.addEventListener("click", h);
//     return () => window.removeEventListener("click", h);
//   }, [onClose]);
//   return (
//     <div className="msg-menu" style={{ top: y, left: x }} onClick={(e) => e.stopPropagation()}>
//       <div className="react-row">{REACT_SET.map((r) => <span key={r} onClick={() => onReact(r)}>{r}</span>)}</div>
//       <button onClick={onReply}>↩ Reply</button>
//       <button onClick={onForward}>➜ Forward</button>
//       {onCopy && <button onClick={onCopy}>⧉ Copy</button>}
//       {own && onEdit && <button onClick={onEdit}>✎ Edit</button>}
//       {own && <button className="danger" onClick={() => onDelete(true)}>🗑 Delete for everyone</button>}
//       <button className="danger" onClick={() => onDelete(false)}>🗑 Delete for me</button>
//     </div>
//   );
// }

// // ---------- Main chat app ----------
// function ChatApp({ user, onLogout }) {
//   const socketRef = useRef(null);
//   const bottomRef = useRef(null);
//   const [online, setOnline] = useState(new Set());
//   const [convos, setConvos] = useState([]);
//   const [active, setActive] = useState(null);
//   const activeRef = useRef(null); activeRef.current = active;
//   const [msgs, setMsgs] = useState([]);
//   const [typing, setTyping] = useState({}); // convId -> {userId: username}
//   const [modal, setModal] = useState(null); // null | "dm" | "group"
//   const [text, setText] = useState("");
//   const [file, setFile] = useState(null);
//   const fileRef = useRef(null);
//   const typingTimeout = useRef(null);

//   const [menu, setMenu] = useState(null); // {x,y,msg}
//   const [replyTo, setReplyTo] = useState(null);
//   const [editing, setEditing] = useState(null); // message being edited
//   const [forwardMsg, setForwardMsg] = useState(null);
//   const [showEmoji, setShowEmoji] = useState(false);
//   const [convoMenu, setConvoMenu] = useState(null); // {x,y,convo}
//   const [searchOpen, setSearchOpen] = useState(false);
//   const [searchQ, setSearchQ] = useState("");
//   const [recording, setRecording] = useState(false);
//   const recRef = useRef(null); const chunksRef = useRef([]);

//   const [call, setCall] = useState(null); // {type,status,peer,name,offer}
//   const callRef = useRef(null); useEffect(() => { callRef.current = call; }, [call]);
//   const [muted, setMuted] = useState(false);
//   const [camOff, setCamOff] = useState(false);
//   const [callErr, setCallErr] = useState("");
//   const pcRef = useRef(null);
//   const localStreamRef = useRef(null);
//   const localVideoRef = useRef(null);
//   const remoteVideoRef = useRef(null);
//   const ringTimeoutRef = useRef(null);

//   const addMsg = (m) => setMsgs((p) => (p.some((x) => x._id === m._id) ? p : [...p, m]));

//   const cleanupCall = () => {
//     clearTimeout(ringTimeoutRef.current);
//     pcRef.current?.close(); pcRef.current = null;
//     localStreamRef.current?.getTracks().forEach((t) => t.stop()); localStreamRef.current = null;
//     if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
//     if (localVideoRef.current) localVideoRef.current.srcObject = null;
//     setCall(null); setMuted(false); setCamOff(false);
//   };

//   const makePC = (peerId) => {
//     const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
//     pc.onicecandidate = (e) => { if (e.candidate) socketRef.current?.emit("call:ice", { to: peerId, candidate: e.candidate }); };
//     // always attach remote stream, even for audio-only calls, or the callee never hears anything
//     pc.ontrack = (e) => { if (remoteVideoRef.current) remoteVideoRef.current.srcObject = e.streams[0]; };
//     pc.onconnectionstatechange = () => { if (["failed", "disconnected", "closed"].includes(pc.connectionState) && callRef.current) cleanupCall(); };
//     pcRef.current = pc;
//     return pc;
//   };

//   const mediaError = (e) => e?.name === "NotAllowedError" ? "Camera/mic permission denied" : e?.name === "NotFoundError" ? "No camera/mic found on this device" : "Couldn't access camera/mic";

//   const startCall = async (type) => {
//     const peer = otherOf(active);
//     if (!peer || call) return;
//     setCallErr("");
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: type === "video" });
//       localStreamRef.current = stream;
//       if (localVideoRef.current) localVideoRef.current.srcObject = stream;
//       const pc = makePC(peer._id);
//       stream.getTracks().forEach((t) => pc.addTrack(t, stream));
//       const offer = await pc.createOffer();
//       await pc.setLocalDescription(offer);
//       setCall({ type, status: "outgoing", peer: peer._id, name: peer.username });
//       socketRef.current?.emit("call:invite", { to: peer._id, from: user._id, fromName: user.username, type, offer });
//       ringTimeoutRef.current = setTimeout(() => { if (callRef.current?.status === "outgoing") { setCallErr("No answer"); cleanupCall(); } }, 30000);
//     } catch (e) { setCallErr(mediaError(e)); cleanupCall(); }
//   };

//   const acceptCall = async () => {
//     setCallErr("");
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: call.type === "video" });
//       localStreamRef.current = stream;
//       if (localVideoRef.current) localVideoRef.current.srcObject = stream;
//       const pc = makePC(call.peer);
//       stream.getTracks().forEach((t) => pc.addTrack(t, stream));
//       await pc.setRemoteDescription(call.offer);
//       const answer = await pc.createAnswer();
//       await pc.setLocalDescription(answer);
//       socketRef.current?.emit("call:answer", { to: call.peer, answer });
//       setCall((c) => ({ ...c, status: "active" }));
//     } catch (e) { setCallErr(mediaError(e)); declineCall(); }
//   };

//   const declineCall = () => { socketRef.current?.emit("call:end", { to: call.peer }); cleanupCall(); };
//   const endCall = () => { if (call) socketRef.current?.emit("call:end", { to: call.peer }); cleanupCall(); };
//   const toggleMute = () => { const t = localStreamRef.current?.getAudioTracks()[0]; if (t) { t.enabled = muted; setMuted(!muted); } };
//   const toggleCam = () => { const t = localStreamRef.current?.getVideoTracks()[0]; if (t) { t.enabled = camOff; setCamOff(!camOff); } };

//   // socket lifecycle
//   useEffect(() => {
//     const s = io(API, { auth: { token: user.token }, transports: ["websocket"] });
//     socketRef.current = s;
//     s.on("user:online", ({ userId }) => setOnline((p) => new Set(p).add(userId)));
//     s.on("user:offline", ({ userId }) => setOnline((p) => { const n = new Set(p); n.delete(userId); return n; }));
//     s.on("message:receive", (m) => {
//       const isActive = activeRef.current?._id === m.conversation;
//       if (isActive) { addMsg(m); s.emit("message:read", { conversationId: m.conversation, messageId: m._id }); }
//       setConvos((p) => p.map((c) => c._id === m.conversation
//         ? { ...c, lastMessage: m, unreadCount: isActive ? 0 : (c.unreadCount || 0) + 1 }
//         : c).sort(sortConvos));
//     });
//     s.on("call:invite", ({ from, fromName, type, offer }) => {
//       if (callRef.current) { s.emit("call:end", { to: from }); return; }
//       setCall({ type, status: "incoming", peer: from, name: fromName, offer });
//     });
//     s.on("call:answer", async ({ answer }) => {
//       clearTimeout(ringTimeoutRef.current);
//       try { await pcRef.current?.setRemoteDescription(answer); } catch {}
//       setCall((c) => c ? { ...c, status: "active" } : c);
//     });
//     s.on("call:ice", ({ candidate }) => { pcRef.current?.addIceCandidate(candidate).catch(() => {}); });
//     s.on("call:end", () => cleanupCall());
//     s.on("message:read", ({ conversationId, messageId }) =>
//       setMsgs((p) => p.map((m) => m._id === messageId ? { ...m, status: "read" } : m)));
//     s.on("message:delivered", ({ messageId }) =>
//       setMsgs((p) => p.map((m) => m._id === messageId ? { ...m, status: m.status === "read" ? "read" : "delivered" } : m)));
//     s.on("message:deleted", ({ messageId }) =>
//       setMsgs((p) => p.map((m) => m._id === messageId ? { ...m, text: "", deleted: true, attachment: null } : m)));
//     s.on("message:edited", ({ messageId, text }) =>
//       setMsgs((p) => p.map((m) => m._id === messageId ? { ...m, text, edited: true } : m)));
//     s.on("message:reacted", ({ messageId, reactions }) =>
//       setMsgs((p) => p.map((m) => m._id === messageId ? { ...m, reactions } : m)));
//     s.on("typing:start", ({ conversationId, userId, username }) =>
//       setTyping((p) => ({ ...p, [conversationId]: { ...p[conversationId], [userId]: username } })));
//     s.on("typing:stop", ({ conversationId, userId }) =>
//       setTyping((p) => { const c = { ...(p[conversationId] || {}) }; delete c[userId]; return { ...p, [conversationId]: c }; }));
//     return () => s.disconnect();
//   }, [user.token]);

//   const sortConvos = (a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || new Date(b.lastMessage?.createdAt || b.updatedAt) - new Date(a.lastMessage?.createdAt || a.updatedAt);

//   useEffect(() => { api.get("/conversations").then((r) => setConvos(r.data.sort(sortConvos))); }, []);

//   useEffect(() => {
//     if (!active) return;
//     socketRef.current?.emit("conversation:join", active._id);
//     api.get(`/messages/${active._id}`).then((r) => setMsgs(r.data));
//     api.put(`/messages/${active._id}/read`);
//     setConvos((p) => p.map((c) => c._id === active._id ? { ...c, unreadCount: 0 } : c));
//     setSearchOpen(false); setSearchQ("");
//     return () => socketRef.current?.emit("conversation:leave", active._id);
//   }, [active]);

//   useEffect(() => { if (!searchQ) bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

//   const otherOf = (c) => c.participants.find((p) => p._id !== user._id);
//   const nameOf = (c) => c.isGroup ? c.name : otherOf(c)?.username || "Unknown";

//   const send = async (e) => {
//     e.preventDefault();
//     if (!text.trim() && !file) return;
//     if (editing) return saveEdit();
//     const fd = new FormData();
//     fd.append("conversationId", active._id); fd.append("text", text);
//     if (replyTo) fd.append("replyTo", replyTo._id);
//     if (file) fd.append("file", file);
//     const { data: m } = await api.post("/messages", fd, { headers: { "Content-Type": "multipart/form-data" } });
//     addMsg({ ...m, status: "sent" });
//     setConvos((p) => p.map((c) => c._id === active._id ? { ...c, lastMessage: m } : c).sort(sortConvos));
//     socketRef.current?.emit("message:send", m);
//     setText(""); setFile(null); setReplyTo(null); if (fileRef.current) fileRef.current.value = "";
//     socketRef.current?.emit("typing:stop", { conversationId: active._id });
//   };

//   const onType = (v) => {
//     setText(v);
//     if (!active) return;
//     socketRef.current?.emit("typing:start", { conversationId: active._id, username: user.username });
//     clearTimeout(typingTimeout.current);
//     typingTimeout.current = setTimeout(() => socketRef.current?.emit("typing:stop", { conversationId: active._id }), 1500);
//   };

//   const onCreated = (c) => {
//     setConvos((p) => (p.some((x) => x._id === c._id) ? p : [c, ...p]));
//     setActive(c); setModal(null);
//   };

//   // ---- message actions ----
//   const openMenu = (e, m) => { e.preventDefault(); setMenu({ x: e.clientX, y: e.clientY, msg: m }); };

//   const doReply = () => { setReplyTo(menu.msg); setEditing(null); setMenu(null); };
//   const doForward = () => { setForwardMsg(menu.msg); setMenu(null); };
//   const doCopy = () => { navigator.clipboard.writeText(menu.msg.text || ""); setMenu(null); };
//   const doEdit = () => { setEditing(menu.msg); setText(menu.msg.text || ""); setReplyTo(null); setMenu(null); };
//   const doReact = (emoji) => {
//     const m = menu.msg;
//     api.put(`/messages/${m._id}/react`, { emoji }).catch(() => {});
//     setMsgs((p) => p.map((x) => x._id === m._id ? { ...x, reactions: { ...(x.reactions || {}), [emoji]: [...((x.reactions || {})[emoji] || []), user._id] } } : x));
//     socketRef.current?.emit("message:react", { conversationId: active._id, messageId: m._id, emoji, userId: user._id });
//     setMenu(null);
//   };
//   const doDelete = (everyone) => {
//     const m = menu.msg;
//     if (everyone) {
//       api.delete(`/messages/${m._id}`).catch(() => {});
//       socketRef.current?.emit("message:delete", { conversationId: active._id, messageId: m._id });
//       setMsgs((p) => p.map((x) => x._id === m._id ? { ...x, deleted: true, text: "", attachment: null } : x));
//     } else {
//       setMsgs((p) => p.filter((x) => x._id !== m._id));
//     }
//     setMenu(null);
//   };
//   const saveEdit = async () => {
//     await api.put(`/messages/${editing._id}`, { text }).catch(() => {});
//     setMsgs((p) => p.map((x) => x._id === editing._id ? { ...x, text, edited: true } : x));
//     socketRef.current?.emit("message:edit", { conversationId: active._id, messageId: editing._id, text });
//     setEditing(null); setText("");
//   };
//   const pickForward = async (target) => {
//     const fd = new FormData();
//     fd.append("conversationId", target._id); fd.append("text", forwardMsg.text || "");
//     fd.append("forwardOf", forwardMsg._id);
//     const { data: m } = await api.post("/messages", fd);
//     socketRef.current?.emit("message:send", m);
//     if (target._id === active?._id) addMsg(m);
//     setConvos((p) => p.map((c) => c._id === target._id ? { ...c, lastMessage: m } : c).sort(sortConvos));
//     setForwardMsg(null);
//   };

//   // ---- conversation actions ----
//   const togglePin = (c) => {
//     api.put(`/conversations/${c._id}`, { pinned: !c.pinned }).catch(() => {});
//     setConvos((p) => p.map((x) => x._id === c._id ? { ...x, pinned: !x.pinned } : x).sort(sortConvos));
//     setConvoMenu(null);
//   };
//   const toggleConvoMute = (c) => {
//     api.put(`/conversations/${c._id}`, { muted: !c.muted }).catch(() => {});
//     setConvos((p) => p.map((x) => x._id === c._id ? { ...x, muted: !x.muted } : x));
//     setConvoMenu(null);
//   };
//   const deleteConvo = (c) => {
//     api.delete(`/conversations/${c._id}`).catch(() => {});
//     setConvos((p) => p.filter((x) => x._id !== c._id));
//     if (active?._id === c._id) setActive(null);
//     setConvoMenu(null);
//   };

//   // ---- voice notes ----
//   const toggleRecord = async () => {
//     if (recording) { recRef.current?.stop(); setRecording(false); return; }
//     const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//     const rec = new MediaRecorder(stream);
//     chunksRef.current = [];
//     rec.ondataavailable = (e) => chunksRef.current.push(e.data);
//     rec.onstop = () => {
//       const blob = new Blob(chunksRef.current, { type: "audio/webm" });
//       setFile(new File([blob], `voice-${Date.now()}.webm`, { type: "audio/webm" }));
//       stream.getTracks().forEach((t) => t.stop());
//     };
//     rec.start(); recRef.current = rec; setRecording(true);
//   };

//   const insertEmoji = (e) => { setText((t) => t + e); setShowEmoji(false); };

//   const typingNames = active ? Object.values(typing[active._id] || {}) : [];
//   const shownMsgs = searchQ ? msgs.filter((m) => (m.text || "").toLowerCase().includes(searchQ.toLowerCase())) : msgs;

//   return (
//     <div className={`shell ${active ? "chat-open" : ""}`}>
//       <aside className="sidebar">
//         <div className="sb-head">
//           <div className="sb-user"><Avatar name={user.username} size={36} /><span>{user.username}</span></div>
//           <button className="ibtn" title="Log out" onClick={onLogout}>⏻</button>
//         </div>
//         <div className="sb-actions">
//           <button className="pill" onClick={() => setModal("dm")}>+ New chat</button>
//           <button className="pill sec" onClick={() => setModal("group")}>+ New group</button>
//         </div>
//         <div className="convo-list">
//           {convos.map((c) => {
//             const other = otherOf(c);
//             const preview = c.lastMessage?.text || (c.lastMessage?.attachment?.url ? "📎 Attachment" : "Say hello 👋");
//             return (
//               <button key={c._id} className={`convo ${active?._id === c._id ? "active" : ""}`}
//                 onClick={() => setActive(c)} onContextMenu={(e) => { e.preventDefault(); setConvoMenu({ x: e.clientX, y: e.clientY, convo: c }); }}>
//                 <Avatar name={nameOf(c)} size={42} online={online.has(other?._id)} dot={!c.isGroup} />
//                 <div className="convo-body">
//                   <div className="convo-top">
//                     <span className="convo-name">{c.pinned && "📌 "}{c.isGroup && <em>Group</em>} {nameOf(c)}</span>
//                     <span className="convo-time">{c.lastMessage && fmtTime(c.lastMessage.createdAt)}</span>
//                   </div>
//                   <div className="convo-bottom">
//                     <div className="convo-prev">{c.muted && "🔇 "}{c.lastMessage?.sender?.username ? `${c.lastMessage.sender.username}: ` : ""}{preview}</div>
//                     {!!c.unreadCount && <span className="badge">{c.unreadCount}</span>}
//                   </div>
//                 </div>
//               </button>
//             );
//           })}
//           {!convos.length && <div className="empty">No conversations yet — start one!</div>}
//         </div>
//       </aside>

//       <main className="main">
//         {!active ? (
//           <div className="placeholder"><div className="mark"><span /><span /><span /></div><h2>Select a conversation</h2><p>Or start something new.</p></div>
//         ) : (
//           <>
//             <div className="chat-head">
//               <button type="button" className="ibtn back-btn" onClick={() => setActive(null)}>←</button>
//               <Avatar name={nameOf(active)} size={40} online={online.has(otherOf(active)?._id)} dot={!active.isGroup} />
//               <div className="chat-title">
//                 <div className="chat-name">{nameOf(active)}</div>
//                 <div className="chat-sub">
//                   {active.isGroup ? `${active.participants.length} members`
//                     : (online.has(otherOf(active)?._id) ? "Online" : lastSeenLabel(otherOf(active)?.lastSeen))}
//                 </div>
//               </div>
//               {!active.isGroup && (
//                 <>
//                   <button className="ibtn" title="Voice call" onClick={() => startCall("audio")}>📞</button>
//                   <button className="ibtn" title="Video call" onClick={() => startCall("video")}>🎥</button>
//                 </>
//               )}
//               <button className="ibtn" title="Search" onClick={() => setSearchOpen((s) => !s)}>🔍</button>
//             </div>
//             {searchOpen && (
//               <div className="search-bar">
//                 <input autoFocus placeholder="Search in conversation…" value={searchQ} onChange={(e) => setSearchQ(e.target.value)} />
//               </div>
//             )}
//             <div className="messages">
//               {shownMsgs.map((m, i) => {
//                 const own = m.sender?._id === user._id;
//                 const prev = shownMsgs[i - 1];
//                 const newDay = !prev || fmtDay(prev.createdAt) !== fmtDay(m.createdAt);
//                 const showSender = active.isGroup && !own && (!prev || prev.sender?._id !== m.sender?._id || newDay);
//                 return (
//                   <div key={m._id}>
//                     {newDay && <div className="day-pill"><span>{fmtDay(m.createdAt)}</span></div>}
//                     <div className={`m-row ${own ? "own" : ""}`}>
//                       <div className={`bubble ${own ? "own" : ""} ${m.deleted ? "gone" : ""}`}
//                         onContextMenu={(e) => !m.deleted && openMenu(e, m)}>
//                         {showSender && <div className="sender">{m.sender?.username}</div>}
//                         {m.deleted ? (
//                           <div className="m-text deleted">🚫 This message was deleted</div>
//                         ) : (
//                           <>
//                             {m.replyTo && <div className="quote"><b>{m.replyTo.sender?.username || "Reply"}</b>{m.replyTo.text?.slice(0, 60)}</div>}
//                             {m.attachment?.type === "image" && <img className="m-img" src={`${API}${m.attachment.url}`} alt="" />}
//                             {m.attachment?.type === "audio" && <audio className="m-audio" controls src={`${API}${m.attachment.url}`} />}
//                             {m.attachment?.type === "file" && <a className="m-file" href={`${API}${m.attachment.url}`} target="_blank" rel="noreferrer">📎 {m.attachment.name}</a>}
//                             {m.text && <div className="m-text">{m.text}</div>}
//                           </>
//                         )}
//                         <div className="m-time">{m.edited && "edited · "}{fmtTime(m.createdAt)} {own && !m.deleted && <Tick status={m.status || "sent"} />}</div>
//                         {!!m.reactions && Object.entries(m.reactions).some(([, v]) => v.length) && (
//                           <div className="reactions">
//                             {Object.entries(m.reactions).filter(([, v]) => v.length).map(([em, v]) => (
//                               <span key={em} className="reaction">{em} {v.length > 1 ? v.length : ""}</span>
//                             ))}
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })}
//               {!!typingNames.length && (
//                 <div className="typing"><span className="tdots"><i /><i /><i /></span>{typingNames.join(", ")} typing…</div>
//               )}
//               <div ref={bottomRef} />
//             </div>

//             {replyTo && (
//               <div className="reply-bar">
//                 <div><b>{replyTo.sender?.username}</b><span>{replyTo.text?.slice(0, 80) || "Attachment"}</span></div>
//                 <button className="ibtn" onClick={() => setReplyTo(null)}>✕</button>
//               </div>
//             )}
//             {editing && (
//               <div className="reply-bar edit"><div><b>Editing message</b></div><button className="ibtn" onClick={() => { setEditing(null); setText(""); }}>✕</button></div>
//             )}

//             <form className="input-bar" onSubmit={send}>
//               {file && (
//                 <div className="file-prev">
//                   {file.type.startsWith("image/") ? <img src={URL.createObjectURL(file)} alt="" />
//                     : file.type.startsWith("audio/") ? <span>🎤 Voice note</span> : <span>📎 {file.name}</span>}
//                   <button type="button" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ""; }}>✕</button>
//                 </div>
//               )}
//               <div className="input-row">
//                 <button type="button" className="ibtn" onClick={() => setShowEmoji((s) => !s)}>😊</button>
//                 {showEmoji && (
//                   <div className="emoji-pop">{EMOJIS.map((e) => <span key={e} onClick={() => insertEmoji(e)}>{e}</span>)}</div>
//                 )}
//                 <button type="button" className="ibtn" onClick={() => fileRef.current?.click()}>📎</button>
//                 <input ref={fileRef} type="file" hidden onChange={(e) => setFile(e.target.files[0])} accept="image/*,.pdf,.doc,.docx,.txt,.zip" />
//                 <input className="txt" placeholder="Write a message…" value={text} onChange={(e) => onType(e.target.value)} />
//                 {!text.trim() && !file ? (
//                   <button type="button" className={`ibtn mic ${recording ? "rec" : ""}`} onClick={toggleRecord}>🎤</button>
//                 ) : (
//                   <button className="btn primary send">{editing ? "Save" : "Send"}</button>
//                 )}
//               </div>
//             </form>
//           </>
//         )}
//       </main>

//       {modal && <NewModal isGroup={modal === "group"} onClose={() => setModal(null)} onCreated={onCreated} />}
//       {forwardMsg && <ForwardModal convos={convos} nameOf={nameOf} onClose={() => setForwardMsg(null)} onPick={pickForward} />}
//       {menu && (
//         <MsgMenu x={menu.x} y={menu.y} own={menu.msg.sender?._id === user._id}
//           onReply={doReply} onForward={doForward} onCopy={menu.msg.text ? doCopy : null}
//           onEdit={menu.msg.text ? doEdit : null} onDelete={doDelete} onReact={doReact} onClose={() => setMenu(null)} />
//       )}
//       {convoMenu && (
//         <div className="msg-menu" style={{ top: convoMenu.y, left: convoMenu.x }} onClick={(e) => e.stopPropagation()}>
//           <button onClick={() => togglePin(convoMenu.convo)}>{convoMenu.convo.pinned ? "📌 Unpin chat" : "📌 Pin chat"}</button>
//           <button onClick={() => toggleConvoMute(convoMenu.convo)}>{convoMenu.convo.muted ? "🔔 Unmute" : "🔇 Mute"}</button>
//           <button className="danger" onClick={() => deleteConvo(convoMenu.convo)}>🗑 Delete chat</button>
//         </div>
//       )}
//       {(menu || convoMenu) && <div className="menu-overlay" onClick={() => { setMenu(null); setConvoMenu(null); }} />}
//       {call && (
//         <CallOverlay call={call} localVideoRef={localVideoRef} remoteVideoRef={remoteVideoRef}
//           muted={muted} camOff={camOff} onAccept={acceptCall} onDecline={declineCall}
//           onEnd={endCall} onToggleMute={toggleMute} onToggleCam={toggleCam} />
//       )}
//       {callErr && !call && <div className="call-toast">{callErr}<button onClick={() => setCallErr("")}>✕</button></div>}
//     </div>
//   );
// }

// // ---------- Audio / video call overlay ----------
// function CallOverlay({ call, localVideoRef, remoteVideoRef, muted, camOff, onAccept, onDecline, onEnd, onToggleMute, onToggleCam }) {
//   const isVideo = call.type === "video";
//   const status = call.status === "incoming" ? `Incoming ${isVideo ? "video" : "voice"} call…`
//     : call.status === "outgoing" ? "Calling…" : isVideo ? "" : "Connected";
//   return (
//     <div className="call-overlay">
//       {/* remote video/audio element stays mounted for BOTH call types, otherwise audio-only calls play no sound */}
//       <video ref={remoteVideoRef} className={isVideo ? "call-remote" : "call-remote-audio"} autoPlay playsInline />
//       {isVideo && <video ref={localVideoRef} className="call-local" autoPlay playsInline muted />}
//       {!isVideo && <div className="call-avatar-wrap"><Avatar name={call.name} size={120} /></div>}
//       <div className="call-info"><h2>{call.name}</h2>{status && <p>{status}</p>}</div>
//       <div className="call-controls">
//         {call.status === "incoming" ? (
//           <>
//             <button className="call-btn end" onClick={onDecline}>✕</button>
//             <button className="call-btn accept" onClick={onAccept}>📞</button>
//           </>
//         ) : (
//           <>
//             <button className={`call-btn ${muted ? "off" : ""}`} onClick={onToggleMute}>{muted ? "🔇" : "🎙️"}</button>
//             {isVideo && <button className={`call-btn ${camOff ? "off" : ""}`} onClick={onToggleCam}>{camOff ? "📵" : "📷"}</button>}
//             <button className="call-btn end" onClick={onEnd}>✕</button>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }

// // ---------- Root ----------
// export default function App() {
//   const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("wisp_user") || "null"));
//   return (
//     <>
//       <style>{CSS}</style>
//       {user ? <ChatApp user={user} onLogout={() => { localStorage.removeItem("wisp_user"); setUser(null); }} /> : <AuthScreen onAuth={setUser} />}
//     </>
//   );
// }

// const CSS = `
// :root{--bg:#12141c;--panel:#181b26;--panel2:#1f2330;--border:#2a2e3d;--text:#f4f3f7;--dim:#8a8ca3;
// --accent:#8c7cf0;--glow:rgba(140,124,240,.35);--success:#4dd0a1;--bmine:linear-gradient(135deg,#7c6cf0,#a68cf5);--bthem:#23273a;}
// *{box-sizing:border-box}html,body,#root{height:100%;margin:0}
// body{background:var(--bg);color:var(--text);font-family:Inter,sans-serif}
// button{cursor:pointer;font-family:inherit}
// input,textarea,button{outline:none}
// ::-webkit-scrollbar{width:8px}::-webkit-scrollbar-thumb{background:#2a2e3d;border-radius:8px}
// .avatar{position:relative;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;color:#fff;flex-shrink:0;font-family:Sora,sans-serif}
// .dot{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;border:2px solid var(--panel)}
// .dot.on{background:var(--success);box-shadow:0 0 8px 1px rgba(77,208,161,.6)}.dot.off{background:#565b70}
// .mark{display:flex;gap:8px;margin-bottom:20px}.mark span{width:12px;height:12px;border-radius:50%;background:var(--accent)}
// /* auth */
// .auth-screen{height:100%;display:grid;grid-template-columns:1fr 1fr}
// .auth-aside{display:flex;flex-direction:column;justify-content:center;padding:64px;background:radial-gradient(circle at 20% 20%,var(--glow),transparent 60%),linear-gradient(160deg,#171a26,#12141c 70%);border-right:1px solid var(--border)}
// .auth-aside h1{font-family:Sora,sans-serif;font-size:52px;margin:0 0 12px}
// .auth-aside p{color:var(--dim);max-width:360px}
// .auth-wrap{display:flex;align-items:center;justify-content:center;padding:24px}
// .auth-form{width:100%;max-width:360px;display:flex;flex-direction:column;gap:14px}
// .auth-form h2{font-family:Sora,sans-serif;margin:0}
// .auth-form label{display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--dim);font-weight:500}
// .auth-form input{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:12px 14px;color:var(--text);font-size:15px}
// .auth-form input:focus{border-color:var(--accent)}
// .switch{text-align:center;color:var(--dim);font-size:13px}
// .switch a{color:var(--accent);font-weight:600;cursor:pointer}
// .err{background:rgba(255,111,89,.12);border:1px solid rgba(255,111,89,.4);color:#ffb3a5;padding:10px 12px;border-radius:8px;font-size:13px}
// .btn{border:none;border-radius:12px;padding:12px;font-weight:600;font-size:15px}
// .btn.primary{background:var(--bmine);color:#fff}
// .btn:disabled{opacity:.5;cursor:not-allowed}
// @media(max-width:800px){.auth-screen{grid-template-columns:1fr}.auth-aside{display:none}}
// /* shell */
// .shell{height:100%;display:grid;grid-template-columns:320px 1fr;background:var(--bg);position:relative}
// .sidebar{border-right:1px solid var(--border);background:var(--panel);display:flex;flex-direction:column;min-height:0}
// .sb-head{display:flex;justify-content:space-between;align-items:center;padding:18px 18px 12px}
// .sb-user{display:flex;align-items:center;gap:10px;font-weight:600;font-family:Sora,sans-serif}
// .sb-actions{display:flex;gap:8px;padding:0 18px 14px}
// .pill{flex:1;background:var(--panel2);border:1px solid var(--border);color:var(--text);padding:9px;border-radius:999px;font-size:13px;font-weight:600}
// .pill:hover{border-color:var(--accent)}.pill.sec{color:var(--dim)}
// .ibtn{background:none;border:none;color:var(--dim);font-size:16px;padding:6px;border-radius:8px}
// .ibtn:hover{background:var(--panel2);color:var(--text)}
// .ibtn.mic.rec{color:#ff6f59;animation:pulse 1s infinite}
// @keyframes pulse{50%{opacity:.4}}
// .convo-list{flex:1;overflow-y:auto;padding:4px 8px 12px}
// .convo{width:100%;display:flex;gap:12px;align-items:center;padding:10px;border:none;background:none;border-radius:12px;text-align:left;color:var(--text)}
// .convo:hover{background:var(--panel2)}.convo.active{background:var(--panel2);box-shadow:inset 2px 0 0 var(--accent)}
// .convo-body{flex:1;min-width:0}
// .convo-top{display:flex;justify-content:space-between;align-items:baseline}
// .convo-name{font-weight:600;font-size:14.5px}
// .convo-name em{font-style:normal;font-size:10px;color:var(--accent);border:1px solid var(--accent);border-radius:4px;padding:1px 4px;margin-right:4px}
// .convo-time{font-size:11px;color:var(--dim);flex-shrink:0}
// .convo-bottom{display:flex;justify-content:space-between;align-items:center;gap:6px}
// .convo-prev{font-size:13px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
// .badge{background:var(--accent);color:#fff;font-size:11px;font-weight:700;border-radius:999px;padding:1px 7px;flex-shrink:0}
// .empty{padding:30px 20px;text-align:center;color:var(--dim);font-size:13px}
// /* main */
// .main{min-height:0;display:flex;flex-direction:column}
// .placeholder{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--dim);text-align:center}
// .placeholder h2{font-family:Sora,sans-serif;color:var(--text);margin:8px 0 0}
// .chat-head{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--border);background:var(--panel)}
// .back-btn{display:none;font-size:20px;flex-shrink:0}
// .chat-head .ibtn{flex-shrink:0}
// .chat-title{flex:1;min-width:0}
// .chat-name{font-family:Sora,sans-serif;font-weight:600;font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.chat-sub{font-size:12.5px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
// .search-bar{padding:8px 22px;border-bottom:1px solid var(--border);background:var(--panel)}
// .search-bar input{width:100%;background:var(--panel2);border:1px solid var(--border);border-radius:10px;padding:8px 12px;color:var(--text);font-size:13.5px}
// .messages{flex:1;overflow-y:auto;padding:20px 22px 8px;display:flex;flex-direction:column}
// .day-pill{display:flex;justify-content:center;margin:10px 0}
// .day-pill span{background:var(--panel2);color:var(--dim);font-size:11.5px;padding:4px 12px;border-radius:999px}
// .m-row{display:flex;margin-bottom:6px}.m-row.own{justify-content:flex-end}
// .bubble{max-width:62%;padding:9px 13px;border-radius:18px;font-size:14.5px;line-height:1.4;background:var(--bthem);position:relative}
// .bubble.own{background:var(--bmine);color:#fff;border-bottom-right-radius:4px}
// .bubble:not(.own){border-bottom-left-radius:4px}
// .bubble.gone{opacity:.7}
// .sender{font-size:12px;font-weight:700;color:var(--accent);margin-bottom:2px}
// .m-text{white-space:pre-wrap;word-break:break-word}
// .m-text.deleted{font-style:italic;color:var(--dim);opacity:.8}
// .m-time{font-size:10.5px;opacity:.65;margin-top:3px;text-align:right;display:flex;gap:4px;justify-content:flex-end;align-items:center}
// .tick{letter-spacing:-2px}.tick.read{color:#53bdeb}
// .m-img{max-width:240px;border-radius:12px;display:block;margin-bottom:4px}
// .m-audio{max-width:230px}
// .m-file{color:inherit;display:inline-block;margin-bottom:4px}
// .quote{border-left:3px solid var(--accent);background:rgba(0,0,0,.15);padding:5px 8px;border-radius:6px;font-size:12.5px;margin-bottom:5px;opacity:.9}
// .quote b{display:block;color:var(--accent);font-size:11.5px}
// .reactions{display:flex;gap:4px;margin-top:4px}
// .reaction{background:var(--panel2);border:1px solid var(--border);border-radius:999px;padding:1px 6px;font-size:12px}
// .typing{display:flex;align-items:center;gap:8px;color:var(--dim);font-size:12.5px;padding:4px 2px 10px}
// .tdots{display:inline-flex;gap:3px}.tdots i{width:5px;height:5px;border-radius:50%;background:var(--dim);display:inline-block;animation:b 1.2s infinite}
// .tdots i:nth-child(2){animation-delay:.15s}.tdots i:nth-child(3){animation-delay:.3s}
// @keyframes b{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}
// .reply-bar{display:flex;justify-content:space-between;align-items:center;background:var(--panel2);border-top:1px solid var(--border);padding:8px 18px;font-size:13px}
// .reply-bar div span{display:block;color:var(--dim);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:400px}
// .reply-bar.edit{color:var(--accent)}
// .input-bar{border-top:1px solid var(--border);background:var(--panel);padding:12px 18px;position:relative}
// .input-row{display:flex;align-items:center;gap:6px}
// .txt{flex:1;min-width:0;background:var(--panel2);border:1px solid var(--border);color:var(--text);border-radius:999px;padding:11px 16px;font-size:14.5px}
// .txt:focus{border-color:var(--accent)}
// .send{border-radius:999px;padding:10px 20px}
// .file-prev{display:inline-flex;align-items:center;gap:8px;background:var(--panel2);border:1px solid var(--border);border-radius:12px;padding:6px 10px;margin-bottom:8px}
// .file-prev img{height:40px;border-radius:8px}
// .emoji-pop{position:absolute;bottom:56px;left:14px;background:var(--panel2);border:1px solid var(--border);border-radius:12px;padding:8px;display:grid;grid-template-columns:repeat(6,1fr);gap:4px;z-index:40}
// .emoji-pop span{cursor:pointer;font-size:18px;text-align:center;padding:3px;border-radius:6px}
// .emoji-pop span:hover{background:var(--bg)}
// /* modal */
// .overlay{position:fixed;inset:0;background:rgba(10,11,16,.6);display:flex;align-items:center;justify-content:center;z-index:50}
// .modal{background:var(--panel);border:1px solid var(--border);border-radius:18px;width:380px;max-height:80vh;display:flex;flex-direction:column;padding:18px;gap:12px}
// .modal-head{display:flex;justify-content:space-between;align-items:center}.modal-head h3{margin:0;font-family:Sora,sans-serif}
// .search{background:var(--panel2);border:1px solid var(--border);border-radius:12px;color:var(--text);padding:10px 12px;font-size:14px}
// .list{overflow-y:auto;display:flex;flex-direction:column;gap:2px;min-height:80px}
// .row{display:flex;align-items:center;gap:10px;padding:8px;border-radius:8px;background:none;border:none;color:var(--text);text-align:left;font-size:14px}
// .row:hover{background:var(--panel2)}.row.sel{background:rgba(140,124,240,.12)}
// .row .check{margin-left:auto;color:var(--accent);font-weight:700}
// .chips{display:flex;flex-wrap:wrap;gap:6px}
// .chip{background:var(--panel2);border:1px solid var(--accent);color:var(--accent);border-radius:999px;padding:4px 10px;font-size:12px}
// /* context menus */
// .menu-overlay{position:fixed;inset:0;z-index:59}
// .msg-menu{position:fixed;z-index:60;background:var(--panel2);border:1px solid var(--border);border-radius:12px;padding:6px;display:flex;flex-direction:column;min-width:190px;box-shadow:0 12px 30px rgba(0,0,0,.4)}
// .msg-menu button{background:none;border:none;color:var(--text);text-align:left;padding:8px 10px;border-radius:8px;font-size:13.5px}
// .msg-menu button:hover{background:var(--bg)}
// .msg-menu button.danger{color:#ff6f59}
// .react-row{display:flex;justify-content:space-between;padding:4px 6px 8px;border-bottom:1px solid var(--border);margin-bottom:4px}
// .react-row span{cursor:pointer;font-size:19px}
// .react-row span:hover{transform:scale(1.25)}
// /* calls */
// .call-overlay{position:fixed;inset:0;background:radial-gradient(circle at 30% 20%,#20233a,#0b0c12 75%);z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px}
// .call-avatar-wrap{display:flex}
// .call-info{text-align:center;color:#fff}
// .call-info h2{font-family:Sora,sans-serif;margin:0 0 6px;font-size:24px}
// .call-info p{color:var(--dim);margin:0}
// .call-remote{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000}
// .call-remote-audio{width:0;height:0;position:absolute}
// .call-local{position:absolute;bottom:110px;right:28px;width:150px;height:200px;object-fit:cover;border-radius:16px;border:2px solid var(--border);background:#000;z-index:2}
// .call-controls{display:flex;gap:18px;z-index:3}
// .call-btn{width:58px;height:58px;border-radius:50%;border:none;background:var(--panel2);color:#fff;font-size:22px;display:flex;align-items:center;justify-content:center}
// .call-btn.off{background:#ff6f59;color:#fff}
// .call-btn.end{background:#e5384b}
// .call-btn.accept{background:var(--success)}
// .call-toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#2a2e3d;color:#fff;padding:10px 16px;border-radius:10px;display:flex;gap:12px;align-items:center;font-size:13.5px;z-index:90;box-shadow:0 8px 24px rgba(0,0,0,.4)}
// .call-toast button{background:none;border:none;color:var(--dim);font-size:14px}

// /* ---- responsive: tablet ---- */
// @media(max-width:960px){
//   .shell{grid-template-columns:260px 1fr}
//   .call-local{width:110px;height:150px;bottom:100px;right:16px}
// }
// /* ---- responsive: phone (single-pane, list <-> chat) ---- */
// @media(max-width:720px){
//   .shell{grid-template-columns:1fr}
//   .sidebar{display:flex}
//   .main{display:none}
//   .shell.chat-open .sidebar{display:none}
//   .shell.chat-open .main{display:flex}
//   .back-btn{display:flex}
//   .chat-head{padding:10px 12px}
//   .messages{padding:14px 12px 8px}
//   .input-bar{padding:8px 10px}
//   .bubble{max-width:80%}
//   .auth-aside{padding:32px}
//   .call-controls{gap:12px}
//   .call-btn{width:52px;height:52px;font-size:19px}
//   .call-local{width:92px;height:126px;bottom:96px;right:12px}
// }
// `;

// ---------------

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { loadOrCreateKeys, encryptFor, decryptFrom, safetyNumber } from "./crypto";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const api = axios.create({ baseURL: `${API}/api` });
api.interceptors.request.use((c) => {
  const u = JSON.parse(localStorage.getItem("wisp_user") || "null");
  if (u?.token) c.headers.Authorization = `Bearer ${u.token}`;
  return c;
});

const initials = (n = "") => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
const hue = (s = "") => { let h = 0; for (const c of s) h = c.charCodeAt(0) + ((h << 5) - h); return Math.abs(h) % 360; };
const REACT_SET = ["❤️", "😂", "😮", "😢", "🙏", "👍"];
const EMOJIS = "😀 😁 😂 🤣 😊 😍 😘 😜 🤔 😎 😭 😡 👍 👎 🙏 👏 🔥 🎉 ❤️ 💯".split(" ");

const fmtTime = (d) => new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const fmtDay = (d) => {
  const t = new Date(d), now = new Date();
  const strip = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const diff = (strip(now) - strip(t)) / 86400000;
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return t.toLocaleDateString([], { day: "numeric", month: "short", year: t.getFullYear() !== now.getFullYear() ? "numeric" : undefined });
};
const lastSeenLabel = (iso) => {
  if (!iso) return "Offline";
  const mins = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (mins < 1) return "last seen just now";
  if (mins < 60) return `last seen ${mins}m ago`;
  if (mins < 1440) return `last seen ${fmtTime(iso)}`;
  return `last seen ${fmtDay(iso)}`;
};

const Avatar = ({ name, size = 40, online, dot }) => (
  <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.38, background: `hsl(${hue(name)},60%,55%)` }}>
    {initials(name)}
    {dot && <span className={`dot ${online ? "on" : "off"}`} />}
  </div>
);

const Tick = ({ status }) => (
  <span className={`tick ${status === "read" ? "read" : ""}`}>
    {status === "sent" ? "✓" : "✓✓"}
  </span>
);

// ---------- Auth screen (login + register in one) ----------
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const body = mode === "login" ? { email: form.email, password: form.password } : form;
      const { data } = await api.post(path, body);
      localStorage.setItem("wisp_user", JSON.stringify(data));
      onAuth(data);
    } catch (e2) {
      setErr(e2.response?.data?.message || "Something went wrong");
    } finally { setBusy(false); }
  };

  return (
    <div className="auth-screen">
      <div className="auth-aside">
        <div className="mark"><span /><span /><span /></div>
        <h1>Wisp</h1>
        <p>Real-time DMs and groups, built to feel instant.</p>
      </div>
      <div className="auth-wrap">
        <form className="auth-form" onSubmit={submit}>
          <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
          {err && <div className="err">{err}</div>}
          {mode === "register" && (
            <label>Username
              <input required minLength={3} value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </label>
          )}
          <label>Email
            <input type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label>Password
            <input type="password" required minLength={6} value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </label>
          <button className="btn primary" disabled={busy}>
            {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
          </button>
          <p className="switch">
            {mode === "login" ? "New to Wisp?" : "Already have an account?"}{" "}
            <a onClick={() => setMode(mode === "login" ? "register" : "login")}>
              {mode === "login" ? "Create an account" : "Sign in"}
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}

// ---------- New chat / new group modal ----------
function NewModal({ isGroup, onClose, onCreated }) {
  const [q, setQ] = useState(""); const [name, setName] = useState("");
  const [users, setUsers] = useState([]); const [sel, setSel] = useState([]); const [err, setErr] = useState("");

  useEffect(() => {
    const t = setTimeout(() => api.get(`/users?search=${encodeURIComponent(q)}`).then((r) => setUsers(r.data)).catch(() => {}), 250);
    return () => clearTimeout(t);
  }, [q]);

  const toggle = (u) => setSel((s) => s.some((x) => x._id === u._id) ? s.filter((x) => x._id !== u._id) : [...s, u]);

  const create = async (directUserId) => {
    setErr("");
    try {
      if (isGroup) {
        if (!name.trim()) return setErr("Give your group a name");
        if (!sel.length) return setErr("Add at least one member");
        const { data } = await api.post("/conversations/group", { name, participantIds: sel.map((u) => u._id) });
        onCreated(data);
      } else {
        const userId = directUserId || sel[0]?._id;
        if (!userId) return setErr("Pick someone to message");
        const { data } = await api.post("/conversations/dm", { userId });
        onCreated(data);
      }
    } catch (e) { setErr(e.response?.data?.message || "Failed"); }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head"><h3>{isGroup ? "New group" : "New message"}</h3><button className="ibtn" onClick={onClose}>✕</button></div>
        {isGroup && <input className="search" placeholder="Group name…" value={name} onChange={(e) => setName(e.target.value)} />}
        {!!sel.length && <div className="chips">{sel.map((u) => <span key={u._id} className="chip" onClick={() => toggle(u)}>{u.username} ✕</span>)}</div>}
        <input className="search" placeholder="Search username…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
        {err && <div className="err">{err}</div>}
        <div className="list">
          {users.map((u) => (
            <button key={u._id} className={`row ${sel.some((s) => s._id === u._id) ? "sel" : ""}`}
              onClick={() => (isGroup ? toggle(u) : create(u._id))}>
              <Avatar name={u.username} size={34} /><span>{u.username}</span>
              {isGroup && sel.some((s) => s._id === u._id) && <span className="check">✓</span>}
            </button>
          ))}
          {!users.length && <div className="empty">No users found</div>}
        </div>
        {isGroup && <button className="btn primary" onClick={create}>Create group</button>}
      </div>
    </div>
  );
}

// ---------- Forward modal (pick a conversation to resend a message to) ----------
function ForwardModal({ convos, nameOf, onClose, onPick }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head"><h3>Forward to…</h3><button className="ibtn" onClick={onClose}>✕</button></div>
        <div className="list">
          {convos.map((c) => (
            <button key={c._id} className="row" onClick={() => onPick(c)}>
              <Avatar name={nameOf(c)} size={34} /><span>{nameOf(c)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- Message right-click / long-press context menu ----------
function MsgMenu({ x, y, own, onReply, onForward, onCopy, onEdit, onDelete, onReact, onClose }) {
  useEffect(() => {
    const h = () => onClose();
    window.addEventListener("click", h);
    return () => window.removeEventListener("click", h);
  }, [onClose]);
  return (
    <div className="msg-menu" style={{ top: y, left: x }} onClick={(e) => e.stopPropagation()}>
      <div className="react-row">{REACT_SET.map((r) => <span key={r} onClick={() => onReact(r)}>{r}</span>)}</div>
      <button onClick={onReply}>↩ Reply</button>
      <button onClick={onForward}>➜ Forward</button>
      {onCopy && <button onClick={onCopy}>⧉ Copy</button>}
      {own && onEdit && <button onClick={onEdit}>✎ Edit</button>}
      {own && <button className="danger" onClick={() => onDelete(true)}>🗑 Delete for everyone</button>}
      <button className="danger" onClick={() => onDelete(false)}>🗑 Delete for me</button>
    </div>
  );
}

// ---------- Main chat app ----------
function ChatApp({ user, onLogout }) {
  const socketRef = useRef(null);
  const bottomRef = useRef(null);
  const [online, setOnline] = useState(new Set());
  const [convos, setConvos] = useState([]);
  const [active, setActive] = useState(null);
  const activeRef = useRef(null); activeRef.current = active;
  const [msgs, setMsgs] = useState([]);
  const [typing, setTyping] = useState({}); // convId -> {userId: username}
  const [modal, setModal] = useState(null); // null | "dm" | "group"
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const fileRef = useRef(null);
  const typingTimeout = useRef(null);

  const [menu, setMenu] = useState(null); // {x,y,msg}
  const [replyTo, setReplyTo] = useState(null);
  const [editing, setEditing] = useState(null); // message being edited
  const [forwardMsg, setForwardMsg] = useState(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [convoMenu, setConvoMenu] = useState(null); // {x,y,convo}
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [recording, setRecording] = useState(false);
  const recRef = useRef(null); const chunksRef = useRef([]);

  const [call, setCall] = useState(null); // {type,status,peer,name,offer}
  const callRef = useRef(null); useEffect(() => { callRef.current = call; }, [call]);
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [callErr, setCallErr] = useState("");
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const ringTimeoutRef = useRef(null);

  const addMsg = (m) => setMsgs((p) => (p.some((x) => x._id === m._id) ? p : [...p, m]));

  // ---- end-to-end encryption ----
  const keys = useRef(loadOrCreateKeys(user._id)).current;
  useEffect(() => { api.put("/users/me/publickey", { publicKey: keys.publicKey }).catch(() => {}); }, []);
  const [safetyFor, setSafetyFor] = useState(null); // convo shown in the safety-number modal

  const pubKeyOf = (userId) => convos.flatMap((c) => c.participants).find((p) => p._id === userId)?.publicKey;

  const decryptText = (m) => {
    if (!m.ciphertext && !m.recipients) return m.text || "";
    if (m.recipients) {
      const mine = m.recipients.find((r) => r.userId === user._id);
      if (!mine) return "🔒 Encrypted message";
      const senderPub = pubKeyOf(m.sender?._id);
      return (senderPub && decryptFrom(mine.ciphertext, mine.nonce, senderPub, keys.secretKey)) || "🔒 Couldn't decrypt";
    }
    const theirPub = otherOf(active)?.publicKey;
    return (theirPub && decryptFrom(m.ciphertext, m.nonce, theirPub, keys.secretKey)) || "🔒 Couldn't decrypt";
  };

  const cleanupCall = () => {
    clearTimeout(ringTimeoutRef.current);
    pcRef.current?.close(); pcRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop()); localStreamRef.current = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    setCall(null); setMuted(false); setCamOff(false);
  };

  const makePC = (peerId) => {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    pc.onicecandidate = (e) => { if (e.candidate) socketRef.current?.emit("call:ice", { to: peerId, candidate: e.candidate }); };
    // always attach remote stream, even for audio-only calls, or the callee never hears anything
    pc.ontrack = (e) => { if (remoteVideoRef.current) remoteVideoRef.current.srcObject = e.streams[0]; };
    pc.onconnectionstatechange = () => { if (["failed", "disconnected", "closed"].includes(pc.connectionState) && callRef.current) cleanupCall(); };
    pcRef.current = pc;
    return pc;
  };

  const mediaError = (e) => e?.name === "NotAllowedError" ? "Camera/mic permission denied" : e?.name === "NotFoundError" ? "No camera/mic found on this device" : "Couldn't access camera/mic";

  const startCall = async (type) => {
    const peer = otherOf(active);
    if (!peer || call) return;
    setCallErr("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: type === "video" });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      const pc = makePC(peer._id);
      stream.getTracks().forEach((t) => pc.addTrack(t, stream));
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      setCall({ type, status: "outgoing", peer: peer._id, name: peer.username });
      socketRef.current?.emit("call:invite", { to: peer._id, from: user._id, fromName: user.username, type, offer });
      ringTimeoutRef.current = setTimeout(() => { if (callRef.current?.status === "outgoing") { setCallErr("No answer"); cleanupCall(); } }, 30000);
    } catch (e) { setCallErr(mediaError(e)); cleanupCall(); }
  };

  const acceptCall = async () => {
    setCallErr("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: call.type === "video" });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      const pc = makePC(call.peer);
      stream.getTracks().forEach((t) => pc.addTrack(t, stream));
      await pc.setRemoteDescription(call.offer);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socketRef.current?.emit("call:answer", { to: call.peer, answer });
      setCall((c) => ({ ...c, status: "active" }));
    } catch (e) { setCallErr(mediaError(e)); declineCall(); }
  };

  const declineCall = () => { socketRef.current?.emit("call:end", { to: call.peer }); cleanupCall(); };
  const endCall = () => { if (call) socketRef.current?.emit("call:end", { to: call.peer }); cleanupCall(); };
  const toggleMute = () => { const t = localStreamRef.current?.getAudioTracks()[0]; if (t) { t.enabled = muted; setMuted(!muted); } };
  const toggleCam = () => { const t = localStreamRef.current?.getVideoTracks()[0]; if (t) { t.enabled = camOff; setCamOff(!camOff); } };

  // socket lifecycle
  useEffect(() => {
    const s = io(API, { auth: { token: user.token }, transports: ["websocket"] });
    socketRef.current = s;
    s.on("user:online", ({ userId }) => setOnline((p) => new Set(p).add(userId)));
    s.on("user:offline", ({ userId }) => setOnline((p) => { const n = new Set(p); n.delete(userId); return n; }));
    s.on("message:receive", (m) => {
      const isActive = activeRef.current?._id === m.conversation;
      if (isActive) { addMsg(m); s.emit("message:read", { conversationId: m.conversation, messageId: m._id }); }
      setConvos((p) => p.map((c) => c._id === m.conversation
        ? { ...c, lastMessage: m, unreadCount: isActive ? 0 : (c.unreadCount || 0) + 1 }
        : c).sort(sortConvos));
    });
    s.on("call:invite", ({ from, fromName, type, offer }) => {
      if (callRef.current) { s.emit("call:end", { to: from }); return; }
      setCall({ type, status: "incoming", peer: from, name: fromName, offer });
    });
    s.on("call:answer", async ({ answer }) => {
      clearTimeout(ringTimeoutRef.current);
      try { await pcRef.current?.setRemoteDescription(answer); } catch {}
      setCall((c) => c ? { ...c, status: "active" } : c);
    });
    s.on("call:ice", ({ candidate }) => { pcRef.current?.addIceCandidate(candidate).catch(() => {}); });
    s.on("call:end", () => cleanupCall());
    s.on("message:read", ({ conversationId, messageId }) =>
      setMsgs((p) => p.map((m) => m._id === messageId ? { ...m, status: "read" } : m)));
    s.on("message:delivered", ({ messageId }) =>
      setMsgs((p) => p.map((m) => m._id === messageId ? { ...m, status: m.status === "read" ? "read" : "delivered" } : m)));
    s.on("message:deleted", ({ messageId }) =>
      setMsgs((p) => p.map((m) => m._id === messageId ? { ...m, text: "", deleted: true, attachment: null } : m)));
    s.on("message:edited", ({ messageId, text }) =>
      setMsgs((p) => p.map((m) => m._id === messageId ? { ...m, text, edited: true } : m)));
    s.on("message:reacted", ({ messageId, reactions }) =>
      setMsgs((p) => p.map((m) => m._id === messageId ? { ...m, reactions } : m)));
    s.on("typing:start", ({ conversationId, userId, username }) =>
      setTyping((p) => ({ ...p, [conversationId]: { ...p[conversationId], [userId]: username } })));
    s.on("typing:stop", ({ conversationId, userId }) =>
      setTyping((p) => { const c = { ...(p[conversationId] || {}) }; delete c[userId]; return { ...p, [conversationId]: c }; }));
    return () => s.disconnect();
  }, [user.token]);

  const sortConvos = (a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || new Date(b.lastMessage?.createdAt || b.updatedAt) - new Date(a.lastMessage?.createdAt || a.updatedAt);

  useEffect(() => { api.get("/conversations").then((r) => setConvos(r.data.sort(sortConvos))); }, []);

  useEffect(() => {
    if (!active) return;
    socketRef.current?.emit("conversation:join", active._id);
    api.get(`/messages/${active._id}`).then((r) => setMsgs(r.data));
    api.put(`/messages/${active._id}/read`);
    setConvos((p) => p.map((c) => c._id === active._id ? { ...c, unreadCount: 0 } : c));
    setSearchOpen(false); setSearchQ("");
    return () => socketRef.current?.emit("conversation:leave", active._id);
  }, [active]);

  useEffect(() => { if (!searchQ) bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  const otherOf = (c) => c.participants.find((p) => p._id !== user._id);
  const nameOf = (c) => c.isGroup ? c.name : otherOf(c)?.username || "Unknown";

  // encrypt plaintext for every recipient of a conversation; empty object means
  // "no known public key yet" so callers fall back to sending plaintext
  const encryptForConvo = (convo, plaintext) => {
    if (!plaintext) return {};
    if (convo.isGroup) {
      const recipients = convo.participants
        .map((p) => (p.publicKey ? { userId: p._id, ...encryptFor(plaintext, p.publicKey, keys.secretKey) } : null))
        .filter(Boolean);
      return recipients.length === convo.participants.length ? { recipients } : {};
    }
    const pub = otherOf(convo)?.publicKey;
    return pub ? encryptFor(plaintext, pub, keys.secretKey) : {};
  };

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() && !file) return;
    if (editing) return saveEdit();
    const fd = new FormData();
    fd.append("conversationId", active._id);
    const enc = encryptForConvo(active, text);
    if (enc.recipients) { fd.append("recipients", JSON.stringify(enc.recipients)); fd.append("encrypted", "true"); }
    else if (enc.ciphertext) { fd.append("ciphertext", enc.ciphertext); fd.append("nonce", enc.nonce); fd.append("encrypted", "true"); }
    else fd.append("text", text); // no public key on file yet for someone — falls back to plaintext so the chat still works
    if (replyTo) fd.append("replyTo", replyTo._id);
    if (file) fd.append("file", file);
    const { data: m } = await api.post("/messages", fd, { headers: { "Content-Type": "multipart/form-data" } });
    addMsg({ ...m, status: "sent" });
    setConvos((p) => p.map((c) => c._id === active._id ? { ...c, lastMessage: m } : c).sort(sortConvos));
    socketRef.current?.emit("message:send", m);
    setText(""); setFile(null); setReplyTo(null); if (fileRef.current) fileRef.current.value = "";
    socketRef.current?.emit("typing:stop", { conversationId: active._id });
  };

  const onType = (v) => {
    setText(v);
    if (!active) return;
    socketRef.current?.emit("typing:start", { conversationId: active._id, username: user.username });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => socketRef.current?.emit("typing:stop", { conversationId: active._id }), 1500);
  };

  const onCreated = (c) => {
    setConvos((p) => (p.some((x) => x._id === c._id) ? p : [c, ...p]));
    setActive(c); setModal(null);
  };

  // ---- message actions ----
  const openMenu = (e, m) => { e.preventDefault(); setMenu({ x: e.clientX, y: e.clientY, msg: m }); };

  const doReply = () => { setReplyTo(menu.msg); setEditing(null); setMenu(null); };
  const doForward = () => { setForwardMsg(menu.msg); setMenu(null); };
  const doCopy = () => { navigator.clipboard.writeText(menu.msg.text || ""); setMenu(null); };
  const doEdit = () => { setEditing(menu.msg); setText(menu.msg.text || ""); setReplyTo(null); setMenu(null); };
  const doReact = (emoji) => {
    const m = menu.msg;
    api.put(`/messages/${m._id}/react`, { emoji }).catch(() => {});
    setMsgs((p) => p.map((x) => x._id === m._id ? { ...x, reactions: { ...(x.reactions || {}), [emoji]: [...((x.reactions || {})[emoji] || []), user._id] } } : x));
    socketRef.current?.emit("message:react", { conversationId: active._id, messageId: m._id, emoji, userId: user._id });
    setMenu(null);
  };
  const doDelete = (everyone) => {
    const m = menu.msg;
    if (everyone) {
      api.delete(`/messages/${m._id}`).catch(() => {});
      socketRef.current?.emit("message:delete", { conversationId: active._id, messageId: m._id });
      setMsgs((p) => p.map((x) => x._id === m._id ? { ...x, deleted: true, text: "", attachment: null } : x));
    } else {
      setMsgs((p) => p.filter((x) => x._id !== m._id));
    }
    setMenu(null);
  };
  const saveEdit = async () => {
    await api.put(`/messages/${editing._id}`, { text }).catch(() => {});
    setMsgs((p) => p.map((x) => x._id === editing._id ? { ...x, text, edited: true } : x));
    socketRef.current?.emit("message:edit", { conversationId: active._id, messageId: editing._id, text });
    setEditing(null); setText("");
  };
  const pickForward = async (target) => {
    const fd = new FormData();
    fd.append("conversationId", target._id); fd.append("text", forwardMsg.text || "");
    fd.append("forwardOf", forwardMsg._id);
    const { data: m } = await api.post("/messages", fd);
    socketRef.current?.emit("message:send", m);
    if (target._id === active?._id) addMsg(m);
    setConvos((p) => p.map((c) => c._id === target._id ? { ...c, lastMessage: m } : c).sort(sortConvos));
    setForwardMsg(null);
  };

  // ---- conversation actions ----
  const togglePin = (c) => {
    api.put(`/conversations/${c._id}`, { pinned: !c.pinned }).catch(() => {});
    setConvos((p) => p.map((x) => x._id === c._id ? { ...x, pinned: !x.pinned } : x).sort(sortConvos));
    setConvoMenu(null);
  };
  const toggleConvoMute = (c) => {
    api.put(`/conversations/${c._id}`, { muted: !c.muted }).catch(() => {});
    setConvos((p) => p.map((x) => x._id === c._id ? { ...x, muted: !x.muted } : x));
    setConvoMenu(null);
  };
  const deleteConvo = (c) => {
    api.delete(`/conversations/${c._id}`).catch(() => {});
    setConvos((p) => p.filter((x) => x._id !== c._id));
    if (active?._id === c._id) setActive(null);
    setConvoMenu(null);
  };

  // ---- voice notes ----
  const toggleRecord = async () => {
    if (recording) { recRef.current?.stop(); setRecording(false); return; }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream);
    chunksRef.current = [];
    rec.ondataavailable = (e) => chunksRef.current.push(e.data);
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      setFile(new File([blob], `voice-${Date.now()}.webm`, { type: "audio/webm" }));
      stream.getTracks().forEach((t) => t.stop());
    };
    rec.start(); recRef.current = rec; setRecording(true);
  };

  const insertEmoji = (e) => { setText((t) => t + e); setShowEmoji(false); };

  const typingNames = active ? Object.values(typing[active._id] || {}) : [];
  const shownMsgs = searchQ ? msgs.filter((m) => (m.text || "").toLowerCase().includes(searchQ.toLowerCase())) : msgs;

  return (
    <div className={`shell ${active ? "chat-open" : ""}`}>
      <aside className="sidebar">
        <div className="sb-head">
          <div className="sb-user"><Avatar name={user.username} size={36} /><span>{user.username}</span></div>
          <button className="ibtn" title="Log out" onClick={onLogout}>⏻</button>
        </div>
        <div className="sb-actions">
          <button className="pill" onClick={() => setModal("dm")}>+ New chat</button>
          <button className="pill sec" onClick={() => setModal("group")}>+ New group</button>
        </div>
        <div className="convo-list">
          {convos.map((c) => {
            const other = otherOf(c);
            const preview = c.lastMessage?.text || (c.lastMessage?.attachment?.url ? "📎 Attachment" : "Say hello 👋");
            return (
              <button key={c._id} className={`convo ${active?._id === c._id ? "active" : ""}`}
                onClick={() => setActive(c)} onContextMenu={(e) => { e.preventDefault(); setConvoMenu({ x: e.clientX, y: e.clientY, convo: c }); }}>
                <Avatar name={nameOf(c)} size={42} online={online.has(other?._id)} dot={!c.isGroup} />
                <div className="convo-body">
                  <div className="convo-top">
                    <span className="convo-name">{c.pinned && "📌 "}{c.isGroup && <em>Group</em>} {nameOf(c)}</span>
                    <span className="convo-time">{c.lastMessage && fmtTime(c.lastMessage.createdAt)}</span>
                  </div>
                  <div className="convo-bottom">
                    <div className="convo-prev">{c.muted && "🔇 "}{c.lastMessage?.sender?.username ? `${c.lastMessage.sender.username}: ` : ""}{preview}</div>
                    {!!c.unreadCount && <span className="badge">{c.unreadCount}</span>}
                  </div>
                </div>
              </button>
            );
          })}
          {!convos.length && <div className="empty">No conversations yet — start one!</div>}
        </div>
      </aside>

      <main className="main">
        {!active ? (
          <div className="placeholder"><div className="mark"><span /><span /><span /></div><h2>Select a conversation</h2><p>Or start something new.</p></div>
        ) : (
          <>
            <div className="chat-head">
              <button type="button" className="ibtn back-btn" onClick={() => setActive(null)}>←</button>
              <Avatar name={nameOf(active)} size={40} online={online.has(otherOf(active)?._id)} dot={!active.isGroup} />
              <div className="chat-title">
                <div className="chat-name">{nameOf(active)}</div>
                <div className="chat-sub">
                  {active.isGroup ? `${active.participants.length} members`
                    : (online.has(otherOf(active)?._id) ? "Online" : lastSeenLabel(otherOf(active)?.lastSeen))}
                </div>
              </div>
              {!active.isGroup && (
                <>
                  <button className="ibtn" title="Voice call" onClick={() => startCall("audio")}>📞</button>
                  <button className="ibtn" title="Video call" onClick={() => startCall("video")}>🎥</button>
                </>
              )}
              <button className="ibtn" title="Search" onClick={() => setSearchOpen((s) => !s)}>🔍</button>
            </div>
            {searchOpen && (
              <div className="search-bar">
                <input autoFocus placeholder="Search in conversation…" value={searchQ} onChange={(e) => setSearchQ(e.target.value)} />
              </div>
            )}
            <div className="messages">
              {shownMsgs.map((m, i) => {
                const own = m.sender?._id === user._id;
                const prev = shownMsgs[i - 1];
                const newDay = !prev || fmtDay(prev.createdAt) !== fmtDay(m.createdAt);
                const showSender = active.isGroup && !own && (!prev || prev.sender?._id !== m.sender?._id || newDay);
                return (
                  <div key={m._id}>
                    {newDay && <div className="day-pill"><span>{fmtDay(m.createdAt)}</span></div>}
                    <div className={`m-row ${own ? "own" : ""}`}>
                      <div className={`bubble ${own ? "own" : ""} ${m.deleted ? "gone" : ""}`}
                        onContextMenu={(e) => !m.deleted && openMenu(e, m)}>
                        {showSender && <div className="sender">{m.sender?.username}</div>}
                        {m.deleted ? (
                          <div className="m-text deleted">🚫 This message was deleted</div>
                        ) : (
                          <>
                            {m.replyTo && <div className="quote"><b>{m.replyTo.sender?.username || "Reply"}</b>{m.replyTo.text?.slice(0, 60)}</div>}
                            {m.attachment?.type === "image" && <img className="m-img" src={`${API}${m.attachment.url}`} alt="" />}
                            {m.attachment?.type === "audio" && <audio className="m-audio" controls src={`${API}${m.attachment.url}`} />}
                            {m.attachment?.type === "file" && <a className="m-file" href={`${API}${m.attachment.url}`} target="_blank" rel="noreferrer">📎 {m.attachment.name}</a>}
                            {m.text && <div className="m-text">{m.text}</div>}
                          </>
                        )}
                        <div className="m-time">{m.edited && "edited · "}{fmtTime(m.createdAt)} {own && !m.deleted && <Tick status={m.status || "sent"} />}</div>
                        {!!m.reactions && Object.entries(m.reactions).some(([, v]) => v.length) && (
                          <div className="reactions">
                            {Object.entries(m.reactions).filter(([, v]) => v.length).map(([em, v]) => (
                              <span key={em} className="reaction">{em} {v.length > 1 ? v.length : ""}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {!!typingNames.length && (
                <div className="typing"><span className="tdots"><i /><i /><i /></span>{typingNames.join(", ")} typing…</div>
              )}
              <div ref={bottomRef} />
            </div>

            {replyTo && (
              <div className="reply-bar">
                <div><b>{replyTo.sender?.username}</b><span>{replyTo.text?.slice(0, 80) || "Attachment"}</span></div>
                <button className="ibtn" onClick={() => setReplyTo(null)}>✕</button>
              </div>
            )}
            {editing && (
              <div className="reply-bar edit"><div><b>Editing message</b></div><button className="ibtn" onClick={() => { setEditing(null); setText(""); }}>✕</button></div>
            )}

            <form className="input-bar" onSubmit={send}>
              {file && (
                <div className="file-prev">
                  {file.type.startsWith("image/") ? <img src={URL.createObjectURL(file)} alt="" />
                    : file.type.startsWith("audio/") ? <span>🎤 Voice note</span> : <span>📎 {file.name}</span>}
                  <button type="button" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ""; }}>✕</button>
                </div>
              )}
              <div className="input-row">
                <button type="button" className="ibtn" onClick={() => setShowEmoji((s) => !s)}>😊</button>
                {showEmoji && (
                  <div className="emoji-pop">{EMOJIS.map((e) => <span key={e} onClick={() => insertEmoji(e)}>{e}</span>)}</div>
                )}
                <button type="button" className="ibtn" onClick={() => fileRef.current?.click()}>📎</button>
                <input ref={fileRef} type="file" hidden onChange={(e) => setFile(e.target.files[0])} accept="image/*,.pdf,.doc,.docx,.txt,.zip" />
                <input className="txt" placeholder="Write a message…" value={text} onChange={(e) => onType(e.target.value)} />
                {!text.trim() && !file ? (
                  <button type="button" className={`ibtn mic ${recording ? "rec" : ""}`} onClick={toggleRecord}>🎤</button>
                ) : (
                  <button className="btn primary send">{editing ? "Save" : "Send"}</button>
                )}
              </div>
            </form>
          </>
        )}
      </main>

      {modal && <NewModal isGroup={modal === "group"} onClose={() => setModal(null)} onCreated={onCreated} />}
      {forwardMsg && <ForwardModal convos={convos} nameOf={nameOf} onClose={() => setForwardMsg(null)} onPick={pickForward} />}
      {menu && (
        <MsgMenu x={menu.x} y={menu.y} own={menu.msg.sender?._id === user._id}
          onReply={doReply} onForward={doForward} onCopy={menu.msg.text ? doCopy : null}
          onEdit={menu.msg.text ? doEdit : null} onDelete={doDelete} onReact={doReact} onClose={() => setMenu(null)} />
      )}
      {convoMenu && (
        <div className="msg-menu" style={{ top: convoMenu.y, left: convoMenu.x }} onClick={(e) => e.stopPropagation()}>
          <button onClick={() => togglePin(convoMenu.convo)}>{convoMenu.convo.pinned ? "📌 Unpin chat" : "📌 Pin chat"}</button>
          <button onClick={() => toggleConvoMute(convoMenu.convo)}>{convoMenu.convo.muted ? "🔔 Unmute" : "🔇 Mute"}</button>
          <button className="danger" onClick={() => deleteConvo(convoMenu.convo)}>🗑 Delete chat</button>
        </div>
      )}
      {(menu || convoMenu) && <div className="menu-overlay" onClick={() => { setMenu(null); setConvoMenu(null); }} />}
      {call && (
        <CallOverlay call={call} localVideoRef={localVideoRef} remoteVideoRef={remoteVideoRef}
          muted={muted} camOff={camOff} onAccept={acceptCall} onDecline={declineCall}
          onEnd={endCall} onToggleMute={toggleMute} onToggleCam={toggleCam} />
      )}
      {callErr && !call && <div className="call-toast">{callErr}<button onClick={() => setCallErr("")}>✕</button></div>}
    </div>
  );
}

// ---------- Audio / video call overlay ----------
function CallOverlay({ call, localVideoRef, remoteVideoRef, muted, camOff, onAccept, onDecline, onEnd, onToggleMute, onToggleCam }) {
  const isVideo = call.type === "video";
  const status = call.status === "incoming" ? `Incoming ${isVideo ? "video" : "voice"} call…`
    : call.status === "outgoing" ? "Calling…" : isVideo ? "" : "Connected";
  return (
    <div className="call-overlay">
      {/* remote video/audio element stays mounted for BOTH call types, otherwise audio-only calls play no sound */}
      <video ref={remoteVideoRef} className={isVideo ? "call-remote" : "call-remote-audio"} autoPlay playsInline />
      {isVideo && <video ref={localVideoRef} className="call-local" autoPlay playsInline muted />}
      {!isVideo && <div className="call-avatar-wrap"><Avatar name={call.name} size={120} /></div>}
      <div className="call-info"><h2>{call.name}</h2>{status && <p>{status}</p>}</div>
      <div className="call-controls">
        {call.status === "incoming" ? (
          <>
            <button className="call-btn end" onClick={onDecline}>✕</button>
            <button className="call-btn accept" onClick={onAccept}>📞</button>
          </>
        ) : (
          <>
            <button className={`call-btn ${muted ? "off" : ""}`} onClick={onToggleMute}>{muted ? "🔇" : "🎙️"}</button>
            {isVideo && <button className={`call-btn ${camOff ? "off" : ""}`} onClick={onToggleCam}>{camOff ? "📵" : "📷"}</button>}
            <button className="call-btn end" onClick={onEnd}>✕</button>
          </>
        )}
      </div>
    </div>
  );
}

// ---------- Root ----------
export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("wisp_user") || "null"));
  return (
    <>
      <style>{CSS}</style>
      {user ? <ChatApp user={user} onLogout={() => { localStorage.removeItem("wisp_user"); setUser(null); }} /> : <AuthScreen onAuth={setUser} />}
    </>
  );
}

const CSS = `
:root{--bg:#12141c;--panel:#181b26;--panel2:#1f2330;--border:#2a2e3d;--text:#f4f3f7;--dim:#8a8ca3;
--accent:#8c7cf0;--glow:rgba(140,124,240,.35);--success:#4dd0a1;--bmine:linear-gradient(135deg,#7c6cf0,#a68cf5);--bthem:#23273a;}
*{box-sizing:border-box}html,body,#root{height:100%;margin:0}
body{background:var(--bg);color:var(--text);font-family:Inter,sans-serif}
button{cursor:pointer;font-family:inherit}
input,textarea,button{outline:none}
::-webkit-scrollbar{width:8px}::-webkit-scrollbar-thumb{background:#2a2e3d;border-radius:8px}
.avatar{position:relative;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;color:#fff;flex-shrink:0;font-family:Sora,sans-serif}
.dot{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;border:2px solid var(--panel)}
.dot.on{background:var(--success);box-shadow:0 0 8px 1px rgba(77,208,161,.6)}.dot.off{background:#565b70}
.mark{display:flex;gap:8px;margin-bottom:20px}.mark span{width:12px;height:12px;border-radius:50%;background:var(--accent)}
/* auth */
.auth-screen{height:100%;display:grid;grid-template-columns:1fr 1fr}
.auth-aside{display:flex;flex-direction:column;justify-content:center;padding:64px;background:radial-gradient(circle at 20% 20%,var(--glow),transparent 60%),linear-gradient(160deg,#171a26,#12141c 70%);border-right:1px solid var(--border)}
.auth-aside h1{font-family:Sora,sans-serif;font-size:52px;margin:0 0 12px}
.auth-aside p{color:var(--dim);max-width:360px}
.auth-wrap{display:flex;align-items:center;justify-content:center;padding:24px}
.auth-form{width:100%;max-width:360px;display:flex;flex-direction:column;gap:14px}
.auth-form h2{font-family:Sora,sans-serif;margin:0}
.auth-form label{display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--dim);font-weight:500}
.auth-form input{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:12px 14px;color:var(--text);font-size:15px}
.auth-form input:focus{border-color:var(--accent)}
.switch{text-align:center;color:var(--dim);font-size:13px}
.switch a{color:var(--accent);font-weight:600;cursor:pointer}
.err{background:rgba(255,111,89,.12);border:1px solid rgba(255,111,89,.4);color:#ffb3a5;padding:10px 12px;border-radius:8px;font-size:13px}
.btn{border:none;border-radius:12px;padding:12px;font-weight:600;font-size:15px}
.btn.primary{background:var(--bmine);color:#fff}
.btn:disabled{opacity:.5;cursor:not-allowed}
@media(max-width:800px){.auth-screen{grid-template-columns:1fr}.auth-aside{display:none}}
/* shell */
.shell{height:100%;display:grid;grid-template-columns:320px 1fr;background:var(--bg);position:relative}
.sidebar{border-right:1px solid var(--border);background:var(--panel);display:flex;flex-direction:column;min-height:0}
.sb-head{display:flex;justify-content:space-between;align-items:center;padding:18px 18px 12px}
.sb-user{display:flex;align-items:center;gap:10px;font-weight:600;font-family:Sora,sans-serif}
.sb-actions{display:flex;gap:8px;padding:0 18px 14px}
.pill{flex:1;background:var(--panel2);border:1px solid var(--border);color:var(--text);padding:9px;border-radius:999px;font-size:13px;font-weight:600}
.pill:hover{border-color:var(--accent)}.pill.sec{color:var(--dim)}
.ibtn{background:none;border:none;color:var(--dim);font-size:16px;padding:6px;border-radius:8px}
.ibtn:hover{background:var(--panel2);color:var(--text)}
.ibtn.mic.rec{color:#ff6f59;animation:pulse 1s infinite}
@keyframes pulse{50%{opacity:.4}}
.convo-list{flex:1;overflow-y:auto;padding:4px 8px 12px}
.convo{width:100%;display:flex;gap:12px;align-items:center;padding:10px;border:none;background:none;border-radius:12px;text-align:left;color:var(--text)}
.convo:hover{background:var(--panel2)}.convo.active{background:var(--panel2);box-shadow:inset 2px 0 0 var(--accent)}
.convo-body{flex:1;min-width:0}
.convo-top{display:flex;justify-content:space-between;align-items:baseline}
.convo-name{font-weight:600;font-size:14.5px}
.convo-name em{font-style:normal;font-size:10px;color:var(--accent);border:1px solid var(--accent);border-radius:4px;padding:1px 4px;margin-right:4px}
.convo-time{font-size:11px;color:var(--dim);flex-shrink:0}
.convo-bottom{display:flex;justify-content:space-between;align-items:center;gap:6px}
.convo-prev{font-size:13px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.badge{background:var(--accent);color:#fff;font-size:11px;font-weight:700;border-radius:999px;padding:1px 7px;flex-shrink:0}
.empty{padding:30px 20px;text-align:center;color:var(--dim);font-size:13px}
/* main */
.main{min-height:0;display:flex;flex-direction:column}
.placeholder{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--dim);text-align:center}
.placeholder h2{font-family:Sora,sans-serif;color:var(--text);margin:8px 0 0}
.chat-head{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--border);background:var(--panel)}
.back-btn{display:none;font-size:20px;flex-shrink:0}
.chat-head .ibtn{flex-shrink:0}
.chat-title{flex:1;min-width:0}
.chat-name{font-family:Sora,sans-serif;font-weight:600;font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.chat-sub{font-size:12.5px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.search-bar{padding:8px 22px;border-bottom:1px solid var(--border);background:var(--panel)}
.search-bar input{width:100%;background:var(--panel2);border:1px solid var(--border);border-radius:10px;padding:8px 12px;color:var(--text);font-size:13.5px}
.messages{flex:1;overflow-y:auto;padding:20px 22px 8px;display:flex;flex-direction:column}
.day-pill{display:flex;justify-content:center;margin:10px 0}
.day-pill span{background:var(--panel2);color:var(--dim);font-size:11.5px;padding:4px 12px;border-radius:999px}
.m-row{display:flex;margin-bottom:6px}.m-row.own{justify-content:flex-end}
.bubble{max-width:62%;padding:9px 13px;border-radius:18px;font-size:14.5px;line-height:1.4;background:var(--bthem);position:relative}
.bubble.own{background:var(--bmine);color:#fff;border-bottom-right-radius:4px}
.bubble:not(.own){border-bottom-left-radius:4px}
.bubble.gone{opacity:.7}
.sender{font-size:12px;font-weight:700;color:var(--accent);margin-bottom:2px}
.m-text{white-space:pre-wrap;word-break:break-word}
.m-text.deleted{font-style:italic;color:var(--dim);opacity:.8}
.m-time{font-size:10.5px;opacity:.65;margin-top:3px;text-align:right;display:flex;gap:4px;justify-content:flex-end;align-items:center}
.tick{letter-spacing:-2px}.tick.read{color:#53bdeb}
.m-img{max-width:240px;border-radius:12px;display:block;margin-bottom:4px}
.m-audio{max-width:230px}
.m-file{color:inherit;display:inline-block;margin-bottom:4px}
.quote{border-left:3px solid var(--accent);background:rgba(0,0,0,.15);padding:5px 8px;border-radius:6px;font-size:12.5px;margin-bottom:5px;opacity:.9}
.quote b{display:block;color:var(--accent);font-size:11.5px}
.reactions{display:flex;gap:4px;margin-top:4px}
.reaction{background:var(--panel2);border:1px solid var(--border);border-radius:999px;padding:1px 6px;font-size:12px}
.typing{display:flex;align-items:center;gap:8px;color:var(--dim);font-size:12.5px;padding:4px 2px 10px}
.tdots{display:inline-flex;gap:3px}.tdots i{width:5px;height:5px;border-radius:50%;background:var(--dim);display:inline-block;animation:b 1.2s infinite}
.tdots i:nth-child(2){animation-delay:.15s}.tdots i:nth-child(3){animation-delay:.3s}
@keyframes b{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}
.reply-bar{display:flex;justify-content:space-between;align-items:center;background:var(--panel2);border-top:1px solid var(--border);padding:8px 18px;font-size:13px}
.reply-bar div span{display:block;color:var(--dim);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:400px}
.reply-bar.edit{color:var(--accent)}
.input-bar{border-top:1px solid var(--border);background:var(--panel);padding:12px 18px;position:relative}
.input-row{display:flex;align-items:center;gap:6px}
.txt{flex:1;min-width:0;background:var(--panel2);border:1px solid var(--border);color:var(--text);border-radius:999px;padding:11px 16px;font-size:14.5px}
.txt:focus{border-color:var(--accent)}
.send{border-radius:999px;padding:10px 20px}
.file-prev{display:inline-flex;align-items:center;gap:8px;background:var(--panel2);border:1px solid var(--border);border-radius:12px;padding:6px 10px;margin-bottom:8px}
.file-prev img{height:40px;border-radius:8px}
.emoji-pop{position:absolute;bottom:56px;left:14px;background:var(--panel2);border:1px solid var(--border);border-radius:12px;padding:8px;display:grid;grid-template-columns:repeat(6,1fr);gap:4px;z-index:40}
.emoji-pop span{cursor:pointer;font-size:18px;text-align:center;padding:3px;border-radius:6px}
.emoji-pop span:hover{background:var(--bg)}
/* modal */
.overlay{position:fixed;inset:0;background:rgba(10,11,16,.6);display:flex;align-items:center;justify-content:center;z-index:50}
.modal{background:var(--panel);border:1px solid var(--border);border-radius:18px;width:380px;max-height:80vh;display:flex;flex-direction:column;padding:18px;gap:12px}
.modal-head{display:flex;justify-content:space-between;align-items:center}.modal-head h3{margin:0;font-family:Sora,sans-serif}
.search{background:var(--panel2);border:1px solid var(--border);border-radius:12px;color:var(--text);padding:10px 12px;font-size:14px}
.list{overflow-y:auto;display:flex;flex-direction:column;gap:2px;min-height:80px}
.row{display:flex;align-items:center;gap:10px;padding:8px;border-radius:8px;background:none;border:none;color:var(--text);text-align:left;font-size:14px}
.row:hover{background:var(--panel2)}.row.sel{background:rgba(140,124,240,.12)}
.row .check{margin-left:auto;color:var(--accent);font-weight:700}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chip{background:var(--panel2);border:1px solid var(--accent);color:var(--accent);border-radius:999px;padding:4px 10px;font-size:12px}
/* context menus */
.menu-overlay{position:fixed;inset:0;z-index:59}
.msg-menu{position:fixed;z-index:60;background:var(--panel2);border:1px solid var(--border);border-radius:12px;padding:6px;display:flex;flex-direction:column;min-width:190px;box-shadow:0 12px 30px rgba(0,0,0,.4)}
.msg-menu button{background:none;border:none;color:var(--text);text-align:left;padding:8px 10px;border-radius:8px;font-size:13.5px}
.msg-menu button:hover{background:var(--bg)}
.msg-menu button.danger{color:#ff6f59}
.react-row{display:flex;justify-content:space-between;padding:4px 6px 8px;border-bottom:1px solid var(--border);margin-bottom:4px}
.react-row span{cursor:pointer;font-size:19px}
.react-row span:hover{transform:scale(1.25)}
/* calls */
.call-overlay{position:fixed;inset:0;background:radial-gradient(circle at 30% 20%,#20233a,#0b0c12 75%);z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px}
.call-avatar-wrap{display:flex}
.call-info{text-align:center;color:#fff}
.call-info h2{font-family:Sora,sans-serif;margin:0 0 6px;font-size:24px}
.call-info p{color:var(--dim);margin:0}
.call-remote{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000}
.call-remote-audio{width:0;height:0;position:absolute}
.call-local{position:absolute;bottom:110px;right:28px;width:150px;height:200px;object-fit:cover;border-radius:16px;border:2px solid var(--border);background:#000;z-index:2}
.call-controls{display:flex;gap:18px;z-index:3}
.call-btn{width:58px;height:58px;border-radius:50%;border:none;background:var(--panel2);color:#fff;font-size:22px;display:flex;align-items:center;justify-content:center}
.call-btn.off{background:#ff6f59;color:#fff}
.call-btn.end{background:#e5384b}
.call-btn.accept{background:var(--success)}
.call-toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#2a2e3d;color:#fff;padding:10px 16px;border-radius:10px;display:flex;gap:12px;align-items:center;font-size:13.5px;z-index:90;box-shadow:0 8px 24px rgba(0,0,0,.4)}
.call-toast button{background:none;border:none;color:var(--dim);font-size:14px}

/* ---- responsive: tablet ---- */
@media(max-width:960px){
  .shell{grid-template-columns:260px 1fr}
  .call-local{width:110px;height:150px;bottom:100px;right:16px}
}
/* ---- responsive: phone (single-pane, list <-> chat) ---- */
@media(max-width:720px){
  .shell{grid-template-columns:1fr}
  .sidebar{display:flex}
  .main{display:none}
  .shell.chat-open .sidebar{display:none}
  .shell.chat-open .main{display:flex}
  .back-btn{display:flex}
  .chat-head{padding:10px 12px}
  .messages{padding:14px 12px 8px}
  .input-bar{padding:8px 10px}
  .bubble{max-width:80%}
  .auth-aside{padding:32px}
  .call-controls{gap:12px}
  .call-btn{width:52px;height:52px;font-size:19px}
  .call-local{width:92px;height:126px;bottom:96px;right:12px}
}
`;