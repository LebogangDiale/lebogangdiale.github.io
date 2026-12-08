import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, sendEmailVerification, sendPasswordResetEmail, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, query, where, orderBy, limit, onSnapshot, serverTimestamp, increment, writeBatch } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

// The super admin. The real protection is in firestore.rules, this only decides what buttons to show.
const ADMIN_EMAIL = "lm.diale.ld@gmail.com";
const configured = !!firebaseConfig.apiKey && !String(firebaseConfig.apiKey).startsWith("PASTE");
let auth, db;
if (configured) { const app = initializeApp(firebaseConfig); auth = getAuth(app); db = getFirestore(app); }

const $ = s => document.querySelector(s);
const NEED = ["locBtn", "locName", "locHint", "barArea", "recent", "q", "themeBtn", "livePill", "locDlg", "locPick", "locPath", "locAdd", "locClear", "locDone", "fLoc", "fCat", "fTitle", "fDetails", "fContact", "cancel", "navUser", "stats", "list", "board", "feedTitle", "top", "adminBtn", "adBtn", "authDlg", "authForm", "authTitle", "authGo", "authCancel", "tabIn", "tabNew", "nameRow", "aName", "aEmail", "aPass", "aErr", "googleBtn", "forgotBtn", "form", "dlg", "toast", "verifyBar", "verifyEmail", "verifyDone", "verifyResend", "suspBar", "setupBar", "adminDlg", "uq", "uList", "adminClose", "repDlg", "repWhat", "repReason", "repNote", "repErr", "repSend", "repCancel", "repList", "repCount", "locSuggest", "sugDlg", "sugParent", "sugName", "sugSiblings", "sugErr", "sugSend", "sugCancel", "sugMine", "reqList", "reqCount"];
const missing = NEED.filter(id => !document.getElementById(id));
if (missing.length) {
  const m = document.createElement("div"); m.className = "alert alert-danger m-3";
  m.textContent = "NeighbourNet: your index.html is not the newest version. Missing parts: " + missing.join(", ") + ". Replace index.html with the latest one.";
  document.body.prepend(m); throw new Error("Missing elements: " + missing.join(", "));
}

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ICONS = {
  issue: '<svg viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  business: '<svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
  room: '<svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>',
  notice: '<svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  users: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>'
};
const CATS = [["issue", "Issues", "#2F6FB5", "Water, power, roads"], ["business", "Businesses", "#FF7A00", "Plumbers, mechanics"], ["room", "Rooms", "#2F8A12", "Available and wanted"], ["notice", "Notices", "#B5472F", "Meetings and alerts"]];
const KEY = "neighbournet-demo-v1", day = 864e5;

function read(k, fallback) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fallback; } catch (e) { return fallback; } }
function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function ico(name, cls) { const s = el("span", "ico " + (cls || "")); s.innerHTML = ICONS[name] || ""; s.setAttribute("aria-hidden", "true"); return s; }
function phone(n) { let d = String(n).replace(/\D/g, ""); if (d.startsWith("0")) d = "27" + d.slice(1); return d; }
function ago(t) { const d = Math.floor((Date.now() - t) / day); return d < 1 ? "Today" : d === 1 ? "Yesterday" : d + " days ago"; }
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 3200); }
function opts(sel, list) { sel.textContent = ""; list.forEach(v => sel.append(new Option(v[1], v[0]))); }
function countUp(node, to) {
  if (calm || skipAnim || to < 2) return;
  const t = performance.now();
  (function f(now) { const k = Math.max(0, Math.min(1, (now - t) / 450)); node.textContent = String(Math.round(to * k)); if (k < 1) requestAnimationFrame(f); })(t);
}
function friendly(e) {
  const c = (e && e.code) || "";
  if (c === "auth/email-already-in-use") return "This email already has an account. Tap Sign in.";
  if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email"].includes(c)) return "Wrong email or password.";
  if (c === "auth/weak-password") return "Choose a stronger password (at least 8 characters).";
  if (c === "auth/network-request-failed") return "No internet connection. Try again.";
  if (c === "auth/too-many-requests") return "Too many tries. Please wait a few minutes.";
  if (c === "auth/popup-blocked") return "Your browser blocked the Google window. Allow pop-ups and try again.";
  if (c === "auth/unauthorized-domain") return "This website is not allowed to use sign-in yet. The admin must add it in Firebase.";
  if (c === "permission-denied") return "You are not allowed to do that. If you just verified your email, sign out and sign in again.";
  return "Something went wrong. Please try again.";
}

// ---------- state ----------
let posts = [], loaded = false, feedErr = "", unsub = null, extra = [], usersList = [], reqs = [], myReqs = [], reps = [], repTarget = null;
let loc = read(KEY + ":loc", []), tmp = [], formPath = [], cat = "issue", q = "", skipAnim = false, recent = read(KEY + ":recent", []);
let me = null, profile = null, isAdmin = false, votes = new Set(), authMode = "in", pending = null, pendingName = "";
let MAP = {}, TREE = [];
const openC = new Set(), cache = {}, drafts = {};

// ---------- locations ----------
function index(nodes, path) { nodes.forEach(n => { n.path = [...path, n.id]; MAP[n.id] = n; if (n.c) index(n.c, n.path); }); }
function applyExtras() {
  extra.forEach(x => { const p = MAP[x.parent]; if (!p || MAP[x.id] || (p.dir && !p.loaded)) return; p.kids = p.kids || "Area"; const n = { id: x.id, name: x.name }; (p.c = p.c || []).push(n); index([n], p.path); });
}
const loading = {};
function ensureNode(id) {
  const n = MAP[id]; if (!n || !n.dir || n.loaded) return Promise.resolve();
  return loading[id] || (loading[id] = fetch(n.base + "index.json").then(r => { if (r.status === 404) return { c: [] }; if (!r.ok) throw 0; return r.json(); })
    .then(d => { n.c = d.c || []; n.c.forEach(k => { if (k.dir) k.base = n.base + k.dir; }); n.loaded = true; index(n.c, n.path); applyExtras(); })
    .catch(() => { n.c = []; n.loaded = true; n.failed = true; toast("Could not load more places for " + n.name + "."); })
    .then(() => { delete loading[id]; }));
}
function names(path, n) { return path.slice(-n).map(id => MAP[id] && MAP[id].name).filter(Boolean).join(", "); }
function picker(box, path, onChange) {
  const todo = path.map(id => MAP[id]).find(n => n && n.dir && !n.loaded);
  if (todo) { box.textContent = "Loading..."; ensureNode(todo.id).then(() => picker(box, path, onChange)); return; }
  box.textContent = "";
  let list = TREE, label = "Province", i = 0;
  while (list && list.length) {
    const sel = document.createElement("select"); sel.className = "form-select"; sel.setAttribute("aria-label", label);
    sel.append(new Option("Select " + label.toLowerCase() + "...", ""));
    list.forEach(n => sel.append(new Option(n.name, n.id)));
    sel.value = path[i] || "";
    const lvl = i;
    sel.onchange = () => { const np = path.slice(0, lvl); if (sel.value) np.push(sel.value); picker(box, np, onChange); onChange(np); };
    box.append(sel);
    const cur = path[i] && MAP[path[i]]; if (!cur) break;
    list = cur.c; label = cur.kids || "Area"; i++;
  }
}
function showTmp() {
  $("#locPath").textContent = tmp.length ? tmp.map(id => MAP[id] && MAP[id].name).filter(Boolean).join(" \u203a ") : "All of South Africa";
  $("#locAdd").hidden = !isAdmin; $("#locAdd").disabled = !tmp.length;
}
function openLoc() { tmp = [...loc]; picker($("#locPick"), tmp, p => { tmp = p; showTmp(); }); showTmp(); $("#locDlg").showModal(); }
async function goTo(path) { for (const id of path) { if (!MAP[id]) break; await ensureNode(id); } loc = path; write(KEY + ":loc", loc); subscribe(); render(); }

// ---------- data ----------
const ms = p => (p.t && p.t.toMillis) ? p.t.toMillis() : Date.now();
function subscribe() {
  if (unsub) { unsub(); unsub = null; }
  if (!configured) return;
  loaded = false; feedErr = "";
  const last = loc[loc.length - 1];
  const qy = last ? query(collection(db, "posts"), where("loc", "array-contains", last), limit(200)) : query(collection(db, "posts"), orderBy("t", "desc"), limit(100));
  unsub = onSnapshot(qy, s => {
    posts = s.docs.map(d => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) })).sort((a, b) => ms(b) - ms(a));
    loaded = true; feedErr = ""; render();
  }, () => { loaded = true; feedErr = "Could not load posts. Check your connection and refresh."; render(); });
}
async function loadVotes() {
  votes = new Set(); if (!me) return;
  try { const s = await getDocs(query(collection(db, "votes"), where("uid", "==", me.uid))); s.docs.forEach(d => votes.add(d.data().post)); } catch (e) {}
}
async function ensureProfile(u) {
  const ref = doc(db, "users", u.uid), snap = await getDoc(ref);
  if (snap.exists()) { profile = snap.data(); return; }
  const data = { name: (pendingName || u.displayName || (u.email || "Neighbour").split("@")[0]).slice(0, 60), email: u.email || "", photo: u.photoURL || "", createdAt: serverTimestamp(), suspended: false };
  await setDoc(ref, data); profile = { ...data };
}
async function checkAdmin(u) {
  if (u.emailVerified && (u.email || "").toLowerCase() === ADMIN_EMAIL) return true;
  try { return (await getDoc(doc(db, "admins", u.uid))).exists(); } catch (e) { return false; }
}
if (configured) onAuthStateChanged(auth, async u => {
  me = u; profile = null; isAdmin = false; votes = new Set();
  if (u) {
    try { await ensureProfile(u); isAdmin = await checkAdmin(u); await loadVotes(); if (isAdmin) { loadReqs(); loadReports(); } }
    catch (e) { toast("Could not load your account. Refresh and try again."); }
    if ($("#authDlg").open) $("#authDlg").close();
  }
  render();
  if (u && pending) { const f = pending; pending = null; requireUser(f); }
});
function requireUser(cb) {
  if (!configured) { toast("Sign-in is not set up yet."); return; }
  if (!me) { pending = cb; setMode("in"); $("#authDlg").showModal(); return; }
  if (!profile) { toast("Loading your account. Try again in a moment."); return; }
  if (profile.suspended) { toast("Your account is suspended. Please contact the admin."); return; }
  if (!me.emailVerified) { toast("Please verify your email first."); $("#verifyBar").scrollIntoView(); return; }
  cb();
}

// ---------- sign-in ----------
function setErr(t) { $("#aErr").textContent = t || ""; }
function setMode(m) {
  authMode = m; $("#nameRow").hidden = m === "in"; $("#aName").required = m === "new"; setErr("");
  $("#authTitle").textContent = m === "in" ? "Sign in" : "Create your free account";
  $("#authGo").textContent = m === "in" ? "Sign in with email" : "Create account";
  $("#tabIn").classList.toggle("active", m === "in"); $("#tabNew").classList.toggle("active", m === "new");
  $("#aPass").autocomplete = m === "in" ? "current-password" : "new-password";
  $("#forgotBtn").hidden = m !== "in";
}
$("#tabIn").onclick = () => setMode("in"); $("#tabNew").onclick = () => setMode("new");
$("#authCancel").onclick = () => { pending = null; $("#authDlg").close(); };
$("#googleBtn").onclick = async () => {
  setErr("");
  try { await signInWithPopup(auth, new GoogleAuthProvider()); }
  catch (e) { if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") setErr(friendly(e)); }
};
$("#authForm").onsubmit = async e => {
  e.preventDefault(); setErr("");
  const email = $("#aEmail").value.trim(), pw = $("#aPass").value, name = $("#aName").value.trim();
  try {
    if (authMode === "new") {
      if (pw.length < 8) { setErr("Choose a password with at least 8 characters."); return; }
      pendingName = name;
      const c = await createUserWithEmailAndPassword(auth, email, pw);
      await updateProfile(c.user, { displayName: name }); await sendEmailVerification(c.user);
      toast("We sent a link to " + email + ". Open it to verify your email.");
    } else await signInWithEmailAndPassword(auth, email, pw);
  } catch (err) { pendingName = ""; setErr(friendly(err)); }
};
$("#forgotBtn").onclick = async () => {
  const email = $("#aEmail").value.trim();
  if (!email) { setErr("Type your email above first."); return; }
  try { await sendPasswordResetEmail(auth, email); toast("If that email has an account, a reset link is on its way."); } catch (e) { setErr(friendly(e)); }
};
$("#verifyDone").onclick = async () => {
  try { await me.reload(); await me.getIdToken(true); } catch (e) {}
  render(); toast(me.emailVerified ? "Email verified. You can post now." : "Not verified yet. Open the link we emailed you first.");
};
$("#verifyResend").onclick = async () => { try { await sendEmailVerification(me); toast("Verification email sent again."); } catch (e) { toast(friendly(e)); } };

// ---------- admin ----------
function drawUsers() {
  const box = $("#uList"), t = $("#uq").value.trim().toLowerCase(); box.textContent = "";
  const rows = usersList.filter(u => !t || ((u.name || "") + " " + (u.email || "")).toLowerCase().includes(t));
  if (!rows.length) box.append(el("p", "text-secondary small mb-0", "No accounts found."));
  rows.forEach(u => {
    const r = el("div", "card nn-card"), b = el("div", "card-body d-flex align-items-center gap-2 py-2");
    const info = el("div", "min-w-0 flex-grow-1");
    info.append(el("div", "fw-bold text-truncate", u.name || "No name"), el("div", "small text-secondary text-truncate", u.email || ""));
    const joined = u.createdAt && u.createdAt.toDate ? u.createdAt.toDate().toLocaleDateString() : "";
    if (joined) info.append(el("div", "small text-secondary", "Joined " + joined));
    const badge = el("span", "badge " + (u.suspended ? "text-bg-danger" : "text-bg-success"), u.suspended ? "Suspended" : "Active");
    const btn = el("button", "btn btn-sm " + (u.suspended ? "btn-success" : "btn-outline-danger"), u.id === me.uid ? "You" : u.suspended ? "Restore" : "Suspend");
    btn.type = "button"; btn.disabled = u.id === me.uid;
    btn.onclick = async () => {
      if (!u.suspended && !confirm("Suspend " + (u.name || u.email) + "? They will not be able to post.")) return;
      try { await updateDoc(doc(db, "users", u.id), { suspended: !u.suspended }); u.suspended = !u.suspended; drawUsers(); toast(u.suspended ? "Account suspended" : "Account restored"); } catch (e) { toast(friendly(e)); }
    };
    b.append(info, badge, btn); r.append(b); box.append(r);
  });
}
const REASONS = { spam: "Spam", scam: "Scam or fake", abuse: "Abusive", wrong: "Misleading", illegal: "Illegal", other: "Other" };
function openReport(t) {
  requireUser(() => { repTarget = t; $("#repWhat").textContent = (t.kind === "post" ? "Post: " : "Comment: ") + t.snippet; $("#repReason").value = "spam"; $("#repNote").value = ""; $("#repErr").textContent = ""; $("#repDlg").showModal(); });
}
$("#repCancel").onclick = () => $("#repDlg").close();
$("#repSend").onclick = async () => {
  if (!repTarget || !me) return; const t = repTarget; $("#repSend").disabled = true;
  try {
    await setDoc(doc(db, "reports", me.uid + "_" + t.target), { uid: me.uid, kind: t.kind, postId: t.postId, target: t.target, reason: $("#repReason").value, note: $("#repNote").value.trim(), snippet: String(t.snippet).slice(0, 160), authorName: String(t.authorName || "").slice(0, 60), authorUid: String(t.authorUid || "").slice(0, 60), t: serverTimestamp() });
    $("#repDlg").close(); toast("Thank you. The admin will look at it.");
  } catch (e) { $("#repErr").textContent = e.code === "permission-denied" ? "You may have reported this already. Thank you." : friendly(e); }
  $("#repSend").disabled = false;
};
async function loadReports() {
  if (!isAdmin) return;
  try { const s = await getDocs(query(collection(db, "reports"), orderBy("t", "asc"), limit(100))); reps = s.docs.map(d => ({ id: d.id, ...d.data() })); } catch (e) {}
  drawReps(); render();
}
function drawReps() {
  const box = $("#repList"); box.textContent = ""; $("#repCount").textContent = reps.length ? String(reps.length) : "";
  if (!reps.length) { box.append(el("p", "small text-secondary mb-0", "No reports waiting.")); return; }
  reps.forEach(r => {
    const c = el("div", "card nn-card"), b = el("div", "card-body py-2 d-grid gap-2");
    const head = el("div", "d-flex flex-wrap gap-2 align-items-center"); head.append(el("span", "badge text-bg-danger", REASONS[r.reason] || r.reason), el("span", "small text-secondary", r.kind === "post" ? "Post" : "Comment"));
    b.append(head, el("div", "fw-bold", r.snippet), el("div", "small text-secondary", "By " + (r.authorName || "unknown")));
    if (r.note) b.append(el("div", "small", "Note: " + r.note));
    const row = el("div", "d-flex flex-wrap gap-2");
    const gone = async () => { for (const x of reps.filter(y => y.target === r.target)) { try { await deleteDoc(doc(db, "reports", x.id)); } catch (e) {} } reps = reps.filter(y => y.target !== r.target); drawReps(); render(); };
    const del = el("button", "btn btn-sm btn-danger", "Delete content"); del.type = "button";
    del.onclick = async () => {
      if (!confirm("Delete this " + r.kind + "?")) return;
      try {
        if (r.kind === "post") await deleteDoc(doc(db, "posts", r.postId));
        else { const bt = writeBatch(db); bt.delete(doc(db, "posts", r.postId, "comments", r.target)); bt.update(doc(db, "posts", r.postId), { c: increment(-1), lastC: r.target }); await bt.commit(); delete cache[r.postId]; }
        await gone(); toast("Deleted");
      } catch (e) { toast(friendly(e)); }
    };
    const sus = el("button", "btn btn-sm btn-outline-danger", "Suspend author"); sus.type = "button"; sus.disabled = !r.authorUid;
    sus.onclick = async () => { if (!confirm("Suspend " + (r.authorName || "this account") + "?")) return; try { await updateDoc(doc(db, "users", r.authorUid), { suspended: true }); toast("Account suspended"); } catch (e) { toast(friendly(e)); } };
    const dis = el("button", "btn btn-sm btn-outline-secondary", "Dismiss"); dis.type = "button";
    dis.onclick = async () => { try { await deleteDoc(doc(db, "reports", r.id)); reps = reps.filter(y => y.id !== r.id); drawReps(); render(); } catch (e) { toast(friendly(e)); } };
    row.append(del, sus, dis); b.append(row); c.append(b); box.append(c);
  });
}
const norm = t => String(t).toLowerCase().replace(/extension/g, "ext").replace(/[^a-z0-9]/g, "");
async function loadReqs() {
  if (!isAdmin) return;
  try { const s = await getDocs(query(collection(db, "areaRequests"), orderBy("t", "asc"), limit(100))); reqs = s.docs.map(d => ({ id: d.id, ...d.data() })); } catch (e) {}
  drawReqs(); render();
}
function drawReqs() {
  const box = $("#reqList"); box.textContent = ""; $("#reqCount").textContent = reqs.length ? String(reqs.length) : "";
  if (!reqs.length) { box.append(el("p", "small text-secondary mb-0", "No suggestions waiting.")); return; }
  reqs.forEach(r => {
    const c = el("div", "card nn-card"), b = el("div", "card-body py-2 d-grid gap-2");
    b.append(el("div", "fw-bold", r.name), el("div", "small text-secondary", "Under: " + r.parentName), el("div", "small text-secondary", "Suggested by " + (r.author || "someone")));
    const row = el("div", "d-flex gap-2");
    const ok = el("button", "btn btn-sm btn-success", "Approve"); ok.type = "button";
    ok.onclick = async () => {
      const nm = prompt("Name for this area (you can fix the spelling):", r.name); if (!nm || !nm.trim()) return;
      const id = r.parent + "-x" + Date.now().toString(36);
      try {
        const bt = writeBatch(db);
        bt.set(doc(db, "areas", id), { parent: r.parent, name: nm.trim() }); bt.delete(doc(db, "areaRequests", r.id));
        await bt.commit(); extra.push({ id, parent: r.parent, name: nm.trim() }); applyExtras(); reqs = reqs.filter(x => x.id !== r.id); drawReqs(); render(); toast("Area added");
      } catch (e) { toast(friendly(e)); }
    };
    const no = el("button", "btn btn-sm btn-outline-danger", "Reject"); no.type = "button";
    no.onclick = async () => { if (!confirm("Reject this suggestion?")) return; try { await deleteDoc(doc(db, "areaRequests", r.id)); reqs = reqs.filter(x => x.id !== r.id); drawReqs(); render(); } catch (e) { toast(friendly(e)); } };
    row.append(ok, no); b.append(row); c.append(b); box.append(c);
  });
}
async function loadMine() {
  myReqs = [];
  try { const s = await getDocs(query(collection(db, "areaRequests"), where("uid", "==", me.uid))); myReqs = s.docs.map(d => ({ id: d.id, ...d.data() })); } catch (e) {}
  const box = $("#sugMine"); box.textContent = "";
  myReqs.forEach(r => {
    const row = el("div", "d-flex align-items-center gap-2 small");
    const info = el("span", "flex-grow-1", r.name + " (waiting for the admin)");
    const x = el("button", "btn btn-link btn-sm text-danger p-0", "Cancel"); x.type = "button";
    x.onclick = async () => { try { await deleteDoc(doc(db, "areaRequests", r.id)); await loadMine(); } catch (e) { toast(friendly(e)); } };
    row.append(info, x); box.append(row);
  });
}
function openSuggest() {
  if (tmp.length < 2) { toast("First choose a province and a municipality (or a town) where your area belongs."); return; }
  requireUser(async () => {
    const par = MAP[tmp[tmp.length - 1]];
    $("#sugParent").textContent = tmp.map(id => MAP[id] && MAP[id].name).filter(Boolean).join(" \u203a "); $("#sugName").value = ""; $("#sugErr").textContent = "";
    const sib = (par.c || []).map(n => n.name);
    $("#sugSiblings").textContent = sib.length ? "Already listed here: " + sib.slice(0, 30).join(", ") + (sib.length > 30 ? "..." : "") : "Nothing is listed here yet.";
    $("#sugDlg").showModal(); await loadMine();
  });
}
$("#locSuggest").onclick = openSuggest; $("#sugCancel").onclick = () => $("#sugDlg").close();
$("#sugSend").onclick = async () => {
  const err = $("#sugErr"); err.textContent = "";
  const par = tmp[tmp.length - 1], name = $("#sugName").value.trim().replace(/\s+/g, " ");
  if (name.length < 2) { err.textContent = "Type the name of your area."; return; }
  if ((MAP[par].c || []).some(n => norm(n.name) === norm(name))) { err.textContent = "That area is already in the list above. Go back and choose it."; return; }
  if (myReqs.some(r => r.parent === par && norm(r.name) === norm(name))) { err.textContent = "You already suggested that one."; return; }
  const slot = ["a", "b", "c"].find(s => !myReqs.some(r => r.id === me.uid + "_" + s));
  if (!slot) { err.textContent = "You already have 3 suggestions waiting. Please wait for the admin."; return; }
  try {
    await setDoc(doc(db, "areaRequests", me.uid + "_" + slot), { uid: me.uid, author: profile.name, parent: par, parentName: tmp.map(id => MAP[id] && MAP[id].name).filter(Boolean).join(" \u203a ").slice(0, 150), name, slot, t: serverTimestamp() });
    $("#sugName").value = ""; await loadMine(); toast("Sent. The admin will check it.");
  } catch (e) { err.textContent = friendly(e); }
};
async function openAdmin() {
  $("#adminDlg").showModal(); loadReqs(); loadReports(); $("#uList").textContent = "Loading...";
  try { const s = await getDocs(query(collection(db, "users"), orderBy("createdAt", "desc"), limit(200))); usersList = s.docs.map(d => ({ id: d.id, ...d.data() })); drawUsers(); }
  catch (e) { $("#uList").textContent = "Could not load accounts."; }
}
$("#adminBtn").onclick = openAdmin; $("#uq").oninput = drawUsers; $("#adminClose").onclick = () => $("#adminDlg").close();

// ---------- feed ----------
async function loadComments(id) {
  try {
    const s = await getDocs(query(collection(db, "posts", id, "comments"), orderBy("t", "asc"), limit(100)));
    cache[id] = s.docs.map(d => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) })).sort((a, b) => ms(a) - ms(b));
  } catch (e) { cache[id] = cache[id] || []; toast("Could not load comments."); }
}
async function toggleComments(p) {
  if (openC.has(p.id)) { openC.delete(p.id); render(); return; }
  openC.add(p.id); render(); await loadComments(p.id); render();
  const i = document.querySelector('[data-cin="' + p.id + '"]'); if (i) i.focus();
}
function commentPanel(p) {
  const box = el("div", "comments d-grid gap-2"), list = cache[p.id];
  if (!list) box.append(el("p", "small text-secondary mb-0", "Loading comments..."));
  else if (!list.length) box.append(el("p", "small text-secondary mb-0", "No comments yet. Be the first."));
  else list.forEach(c => {
    const row = el("div", "cmt"), head = el("div", "d-flex align-items-center gap-2 small");
    head.append(el("b", "", c.author || "Neighbour"), el("span", "text-secondary", ago(ms(c))));
    const act = el("span", "ms-auto d-flex gap-3"); head.append(act);
    if (!(me && c.uid === me.uid)) { const rb = el("button", "btn btn-link btn-sm text-secondary p-0", "Report"); rb.type = "button"; rb.onclick = () => openReport({ kind: "comment", postId: p.id, target: c.id, snippet: c.text, authorName: c.author, authorUid: c.uid }); act.append(rb); }
    if ((me && c.uid === me.uid) || isAdmin) {
      const d = el("button", "btn btn-link btn-sm text-danger p-0", "Delete"); d.type = "button";
      d.onclick = async () => {
        if (!confirm("Delete this comment?")) return;
        try {
          const bt = writeBatch(db);
          bt.delete(doc(db, "posts", p.id, "comments", c.id));
          bt.update(doc(db, "posts", p.id), { c: increment(-1), lastC: c.id });
          await bt.commit(); await loadComments(p.id); render();
        } catch (e) { toast(friendly(e)); }
      };
      act.append(d);
    }
    row.append(head, el("p", "mb-0 pre", c.text)); box.append(row);
  });
  if (!me) {
    const b = el("button", "btn btn-outline-success btn-sm align-self-start", "Sign in to comment"); b.type = "button"; b.onclick = () => requireUser(() => {}); box.append(b);
  } else {
    const g = el("div", "input-group"), inp = document.createElement("input");
    inp.className = "form-control"; inp.maxLength = 300; inp.placeholder = "Write a comment..."; inp.setAttribute("aria-label", "Write a comment"); inp.dataset.cin = p.id; inp.value = drafts[p.id] || "";
    inp.oninput = () => { drafts[p.id] = inp.value; };
    const send = el("button", "btn btn-success", "Send"); send.type = "button";
    const go = () => requireUser(async () => {
      const text = (drafts[p.id] || "").trim(); if (!text) return;
      send.disabled = true;
      try {
        const ref = doc(collection(db, "posts", p.id, "comments")), bt = writeBatch(db);
        bt.set(ref, { uid: me.uid, author: profile.name, text, t: serverTimestamp() });
        bt.update(doc(db, "posts", p.id), { c: increment(1), lastC: ref.id });
        await bt.commit(); drafts[p.id] = ""; await loadComments(p.id); render();
      } catch (e) { toast(friendly(e)); send.disabled = false; }
    });
    send.onclick = go; inp.onkeydown = ev => { if (ev.key === "Enter") { ev.preventDefault(); go(); } };
    g.append(inp, send); box.append(g);
  }
  return box;
}
function card(p, i = 0) {
  const cinfo = CATS.find(c => c[0] === p.cat) || CATS[0], who = p.author || "Neighbour", mine = me && p.uid === me.uid;
  const c = el("article", "card nn-card post"), b = el("div", "card-body d-grid gap-2"); c.append(b); c.style.setProperty("--c", cinfo[2]);
  if (!skipAnim) { c.classList.add("rise"); c.style.animationDelay = Math.min(i, 6) * 60 + "ms"; }
  const top = el("div", "d-flex flex-wrap gap-2 align-items-center");
  top.append(ico(p.cat, "sm"), el("span", "badge bg-light text-dark border", cinfo[1]), el("span", "badge text-bg-success", p.place || names(p.loc || [], 2) || "South Africa"), el("span", "ms-auto small text-secondary", ago(ms(p))));
  const by = el("div", "d-flex align-items-center gap-2 small text-secondary"); by.append(el("span", "avatar", who[0].toUpperCase()), el("span", "", "Posted by " + who));
  b.append(top, el("h3", "h6 fw-bold mb-0", p.title), el("p", "mb-0 text-secondary pre", p.details), by);
  const acts = el("div", "d-flex flex-wrap gap-2");
  if (p.contact) {
    const wa = el("a", "btn btn-success", "WhatsApp"); wa.href = "https://wa.me/" + phone(p.contact); wa.target = "_blank"; wa.rel = "noopener";
    const call = el("a", "btn btn-outline-success", "Call"); call.href = "tel:+" + phone(p.contact);
    acts.append(wa, call);
  }
  if (p.cat === "issue") {
    const m = el("button", "btn btn-outline-success", "Me too \u00b7 " + (p.me || 0)); m.type = "button"; m.disabled = votes.has(p.id);
    m.onclick = () => requireUser(async () => {
      if (votes.has(p.id)) return;
      try {
        const bt = writeBatch(db);
        bt.set(doc(db, "votes", p.id + "_" + me.uid), { post: p.id, uid: me.uid });
        bt.update(doc(db, "posts", p.id), { me: increment(1) });
        await bt.commit(); votes.add(p.id); render();
      } catch (e) { toast(friendly(e)); }
    });
    acts.append(m);
  }
  const cb = el("button", "btn btn-outline-success" + (openC.has(p.id) ? " active" : "")); cb.type = "button"; cb.setAttribute("aria-expanded", String(openC.has(p.id)));
  const ci = el("span", "ibtn"); ci.innerHTML = ICONS.chat; ci.setAttribute("aria-hidden", "true");
  cb.append(ci, document.createTextNode(p.c ? "Comments \u00b7 " + p.c : "Add a comment"));
  cb.onclick = () => toggleComments(p); acts.append(cb);
  const sh = el("button", "btn btn-outline-secondary", "Share"); sh.type = "button";
  sh.onclick = () => {
    const url = location.href.split("#")[0], txt = p.title + " (" + (p.place || names(p.loc || [], 2)) + ")";
    if (navigator.share) navigator.share({ title: p.title, text: txt, url }).catch(() => {});
    else window.open("https://wa.me/?text=" + encodeURIComponent(txt + " " + url), "_blank", "noopener");
  };
  acts.append(sh);
  if (mine || isAdmin) {
    const r = el("button", "btn btn-outline-danger", "Delete"); r.type = "button";
    r.onclick = async () => { if (confirm("Delete this post?")) { try { await deleteDoc(doc(db, "posts", p.id)); toast("Post deleted"); } catch (e) { toast(friendly(e)); } } };
    acts.append(r);
  }
  if (!mine) { const rp2 = el("button", "btn btn-link btn-sm text-secondary", "Report"); rp2.type = "button"; rp2.onclick = () => openReport({ kind: "post", postId: p.id, target: p.id, snippet: p.title, authorName: p.author || "", authorUid: p.uid || "" }); acts.append(rp2); }
  b.append(acts);
  if (openC.has(p.id)) b.append(commentPanel(p));
  return c;
}

function render() {
  const nu = $("#navUser"); nu.textContent = "";
  if (me) {
    const o = el("button", "btn btn-outline-secondary btn-sm", "Sign out"); o.type = "button"; o.onclick = async () => { await signOut(auth); toast("Signed out"); };
    nu.append(el("span", "small d-none d-sm-inline", "Hi, " + ((profile && profile.name) || me.displayName || "neighbour").split(" ")[0]));
    if (isAdmin) { const a = el("button", "btn btn-warning btn-sm", "Admin" + (reqs.length + reps.length ? " \u00b7 " + (reqs.length + reps.length) : "")); a.type = "button"; a.onclick = openAdmin; nu.append(a); }
    nu.append(o);
  } else { const i = el("button", "btn btn-outline-secondary btn-sm", "Sign in"); i.type = "button"; i.onclick = () => requireUser(() => {}); nu.append(i); }
  $("#adminBtn").hidden = !isAdmin;
  $("#setupBar").hidden = configured;
  $("#verifyBar").hidden = !(me && !me.emailVerified); $("#verifyEmail").textContent = me ? me.email : "";
  $("#suspBar").hidden = !(profile && profile.suspended);

  const where = loc.length ? (names(loc, 2) || "Loading area...") : "All of South Africa";
  $("#locName").textContent = where; $("#barArea").textContent = where;
  $("#locHint").textContent = loc.length ? "Tap to change your area" : "Tap to choose: 9 provinces, then your town and street";
  $("#locBtn").classList.toggle("attn", !loc.length);
  renderRecent();
  $("#livePill").textContent = posts.length + " live post" + (posts.length === 1 ? "" : "s") + " in " + (loc.length ? names(loc, 1) || "your area" : "South Africa");
  const stats = $("#stats"); stats.textContent = "";
  CATS.forEach(([id, name, col, desc]) => {
    const w = el("div", "col-6 col-md-3"), b = el("button", "stat");
    b.type = "button"; b.style.setProperty("--c", col); b.setAttribute("aria-pressed", id === cat);
    const n = posts.filter(p => p.cat === id).length, num = el("b", "", String(n));
    b.append(ico(id), num, el("span", "", name), el("small", "", desc)); countUp(num, n);
    b.onclick = () => { cat = id; render(); }; w.append(b); stats.append(w);
  });
  $("#feedTitle").textContent = CATS.find(c => c[0] === cat)[1] + " in " + (loc.length ? names(loc, 1) : "South Africa");
  const list = posts.filter(p => p.cat === cat && (!q || (p.title + " " + p.details + " " + (p.place || "")).toLowerCase().includes(q)));
  const main = $("#list"); main.textContent = "";
  if (!list.length) {
    const e = el("div", "text-center py-4 empty-state");
    if (configured && !loaded && !feedErr) e.append(el("p", "text-secondary mb-0", "Loading posts..."));
    else if (feedErr) e.append(el("p", "text-danger mb-0", feedErr));
    else {
      const im = document.createElement("img"); im.src = "logo-mark.svg"; im.alt = ""; im.width = 120; im.height = 80;
      const bt = el("button", "btn btn-success", "Post something"); bt.type = "button"; bt.onclick = () => openForm(cat);
      e.append(im, el("p", "text-secondary mb-3", q ? "No posts match your search." : "Nothing here yet. Be the first to post."), bt);
    }
    main.append(e);
  }
  list.forEach((p, i) => main.append(card(p, i)));
  const top = $("#top"); top.textContent = "";
  const hot = posts.filter(p => p.cat === "issue" && p.me > 0).sort((a, b) => b.me - a.me).slice(0, 3);
  if (!hot.length) top.append(el("li", "small text-secondary", "No issues yet. Tap Me too on an issue you share."));
  hot.forEach(p => { const li = el("li", "tops"), b = el("button", "", p.me + " neighbours: " + p.title); b.type = "button"; b.onclick = () => { cat = "issue"; render(); }; li.append(b); top.append(li); });
}
function renderRecent() {
  const box = $("#recent"); box.textContent = ""; const cur = loc.join();
  recent.forEach(r => { const b = el("button", "rchip" + (r.path.join() === cur ? " on" : ""), r.name); b.type = "button"; b.onclick = () => goTo(r.path); box.append(b); });
  if (loc.length) { const a = el("button", "rchip", "All of South Africa"); a.type = "button"; a.onclick = () => goTo([]); box.append(a); }
}

// ---------- posting ----------
function openForm(c) {
  requireUser(() => { $("#fCat").value = c; formPath = [...loc]; picker($("#fLoc"), formPath, p => { formPath = p; }); $("#dlg").showModal(); });
}
opts($("#fCat"), CATS);
$("#cancel").onclick = () => $("#dlg").close();
$("#form").onsubmit = async e => {
  e.preventDefault();
  if (!me || !profile) return;
  if (formPath.length < 2) { toast("Choose at least a province and a municipality."); return; }
  const place = names(formPath, 2), c2 = $("#fCat").value, btn = e.submitter; if (btn) btn.disabled = true;
  try {
    await addDoc(collection(db, "posts"), { cat: c2, loc: formPath, place, title: $("#fTitle").value.trim(), details: $("#fDetails").value.trim(), contact: $("#fContact").value.trim(), uid: me.uid, author: profile.name, t: serverTimestamp(), me: 0 });
    e.target.reset(); $("#dlg").close(); cat = c2;
    if (!loc.every((id, i) => formPath[i] === id)) await goTo([...formPath]); else render();
    toast("Posted in " + place);
  } catch (err) { toast(friendly(err)); }
  if (btn) btn.disabled = false;
};

// ---------- other handlers ----------
$("#locBtn").onclick = openLoc;
$("#locClear").onclick = () => { tmp = []; picker($("#locPick"), tmp, p => { tmp = p; showTmp(); }); showTmp(); };
$("#locDone").onclick = () => {
  loc = tmp; write(KEY + ":loc", loc);
  if (loc.length) { recent = [{ path: [...loc], name: names(loc, 2) }, ...recent.filter(r => r.path.join() !== loc.join())].slice(0, 3); write(KEY + ":recent", recent); }
  $("#locDlg").close(); subscribe(); render();
};
$("#locAdd").onclick = async () => {
  const par = tmp[tmp.length - 1], nm = prompt("Name of the new area inside " + MAP[par].name + "?"); if (!nm || !nm.trim()) return;
  const id = par + "-x" + Date.now().toString(36);
  try { await setDoc(doc(db, "areas", id), { parent: par, name: nm.trim() }); extra.push({ id, parent: par, name: nm.trim() }); applyExtras(); picker($("#locPick"), tmp, p => { tmp = p; showTmp(); }); showTmp(); toast("Area added"); }
  catch (e) { toast(friendly(e)); }
};
document.querySelectorAll(".js-post").forEach(b => b.onclick = () => openForm(cat));
document.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => { cat = b.dataset.cat; render(); $("#board").scrollIntoView(); });
document.querySelectorAll(".js-ad").forEach(b => b.onclick = () => openForm("business"));
document.querySelectorAll(".js-loc").forEach(b => b.onclick = openLoc);
document.querySelectorAll("[data-icon]").forEach(e => { e.innerHTML = ICONS[e.dataset.icon] || ""; });
$("#q").oninput = e => { q = e.target.value.trim().toLowerCase(); skipAnim = true; render(); skipAnim = false; };
function themeLabel() { $("#themeBtn").textContent = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "Light mode" : "Dark mode"; }
$("#themeBtn").onclick = () => { const t = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark"; document.documentElement.setAttribute("data-bs-theme", t); write(KEY + ":theme", t); themeLabel(); };
themeLabel();
if (/FBAN|FBAV|Instagram|WhatsApp|Line\//i.test(navigator.userAgent)) $("#inAppNote") && ($("#inAppNote").hidden = false);

// ---------- start ----------
fetch("locations/index.json").then(r => r.json()).then(async d => {
  TREE = d.tree; TREE.forEach(k => { if (k.dir) k.base = "locations/" + k.dir; }); index(TREE, []);
  if (configured) { try { const s = await getDocs(collection(db, "areas")); extra = s.docs.map(x => ({ id: x.id, ...x.data() })); } catch (e) {} }
  applyExtras();
  for (const id of loc) { if (!MAP[id]) break; await ensureNode(id); }
  subscribe(); render();
}).catch(() => { $("#list").textContent = "Could not load locations/index.json. Check that the locations folder is inside the noticeboard folder with the same file names, and that you opened this page from your website, not as a file."; });
render();
