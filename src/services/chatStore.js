// Store en mémoire. Chaque action correspond à un appel API / un événement WebSocket.
// Pour passer au backend : remplacer le corps des actions par des appels fetch()
// et appeler applyServerEvent() depuis connectRealtime().
import { useSyncExternalStore } from "react";

const MIN = 60000;
const ago = (m) => Date.now() - m * MIN;
let uid = 100;
const nextId = (p) => `${p}${++uid}`;

let state = {
  advisors: [
    { id: "a1", name: "Awa M.", online: true },
    { id: "a2", name: "Joël T.", online: true },
    { id: "a3", name: "Lina K.", online: false },
  ],
  conversations: [
    { id: "k1", clientId: "c1", clientName: "Camille Dupont", subject: "Commande non reçue", status: "waiting", advisorId: null, createdAt: ago(6), firstReplyAt: null },
    { id: "k2", clientId: "c2", clientName: "Samuel Biya", subject: "Changer mon adresse", status: "waiting", advisorId: null, createdAt: ago(3), firstReplyAt: null },
    { id: "k3", clientId: "c3", clientName: "Nadia Kamga", subject: "Remboursement", status: "active", advisorId: "a1", createdAt: ago(20), firstReplyAt: ago(18) },
    { id: "k4", clientId: "c1", clientName: "Camille Dupont", subject: "Facture", status: "closed", advisorId: "a2", createdAt: ago(5000), firstReplyAt: ago(4997) },
  ],
  messages: {
    k1: [{ id: "m1", authorId: "c1", authorRole: "client", text: "Bonjour, ma commande n’est toujours pas arrivée.", createdAt: ago(6), status: "sent", edited: false, deleted: false }],
    k2: [{ id: "m2", authorId: "c2", authorRole: "client", text: "Je voudrais changer mon adresse de livraison.", createdAt: ago(3), status: "sent", edited: false, deleted: false }],
    k3: [
      { id: "m3", authorId: "c3", authorRole: "client", text: "Le remboursement est-il possible ?", createdAt: ago(20), status: "read", edited: false, deleted: false },
      { id: "m4", authorId: "a1", authorRole: "advisor", text: "Bonjour Nadia, je regarde votre dossier.", createdAt: ago(18), status: "read", edited: false, deleted: false },
      { id: "m5", authorId: "c3", authorRole: "client", text: "Merci, j’attends votre retour.", createdAt: ago(2), status: "sent", edited: false, deleted: false },
    ],
    k4: [{ id: "m6", authorId: "c1", authorRole: "client", text: "Pouvez-vous renvoyer ma facture ?", createdAt: ago(5000), status: "read", edited: false, deleted: false }],
  },
  hourly: { 8: 30, 9: 55, 10: 90, 11: 70, 12: 60, 14: 100, 15: 65, 16: 35 }, // données d’exemple
  pendingAcks: 3, // exemple : messages en XPENDING
};

const listeners = new Set();
const emit = (next) => { state = next; listeners.forEach((l) => l()); };
export const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const getState = () => state;
export const useChat = () => useSyncExternalStore(subscribe, getState);

const patchConv = (id, patch) =>
  emit({ ...state, conversations: state.conversations.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
const patchMsg = (convId, msgId, patch) =>
  emit({ ...state, messages: { ...state.messages, [convId]: state.messages[convId].map((m) => (m.id === msgId ? { ...m, ...patch } : m)) } });

export const chat = {
  startConversation({ clientId, clientName, subject, text }) {
    const id = nextId("k");
    const conv = { id, clientId, clientName, subject, status: "waiting", advisorId: null, createdAt: Date.now(), firstReplyAt: null };
    emit({ ...state, conversations: [conv, ...state.conversations], messages: { ...state.messages, [id]: [] } });
    chat.sendMessage(id, { id: clientId, role: "client" }, text);
    return id;
  },
  sendMessage(convId, author, text) {
    const msg = { id: nextId("m"), authorId: author.id, authorRole: author.role, text, createdAt: Date.now(), status: "sent", edited: false, deleted: false };
    emit({ ...state, messages: { ...state.messages, [convId]: [...(state.messages[convId] || []), msg] } });
    const conv = state.conversations.find((c) => c.id === convId);
    if (author.role === "advisor" && conv && !conv.firstReplyAt) patchConv(convId, { firstReplyAt: Date.now() });
  },
  editMessage(convId, msgId, text) { patchMsg(convId, msgId, { text, edited: true }); },
  deleteMessage(convId, msgId) { patchMsg(convId, msgId, { text: "", deleted: true }); },
  // Attribution atomique : un seul conseiller l’emporte (côté serveur : SET ... NX).
  claim(convId, advisorId) {
    const conv = state.conversations.find((c) => c.id === convId);
    if (!conv || conv.advisorId) return false;
    patchConv(convId, { advisorId, status: "active" });
    return true;
  },
  reassign(convId, advisorId) { patchConv(convId, { advisorId, status: "active" }); },
  close(convId) { patchConv(convId, { status: "closed" }); },
  markRead(convId, role) {
    const list = state.messages[convId] || [];
    if (!list.some((m) => m.authorRole === role && m.status === "sent")) return;
    emit({ ...state, messages: { ...state.messages, [convId]: list.map((m) => (m.authorRole === role ? { ...m, status: "read" } : m)) } });
  },
  setOnline(advisorId, online) {
    emit({ ...state, advisors: state.advisors.map((a) => (a.id === advisorId ? { ...a, online } : a)) });
  },
};

// Temps réel : à brancher sur le serveur.
export function connectRealtime(url) {
  const ws = new WebSocket(url);
  ws.onmessage = (e) => applyServerEvent(JSON.parse(e.data));
  return () => ws.close();
}
export function applyServerEvent(evt) {
  if (evt.type === "message") {
    emit({ ...state, messages: { ...state.messages, [evt.convId]: [...(state.messages[evt.convId] || []), evt.message] } });
  }
}

// Sélecteurs
export const unreadInConv = (s, convId) =>
  (s.messages[convId] || []).filter((m) => m.authorRole === "client" && m.status === "sent" && !m.deleted).length;

export const unreadFor = (s, advisorId) =>
  s.conversations
    .filter((c) => c.advisorId === advisorId && c.status === "active")
    .reduce((n, c) => n + unreadInConv(s, c.id), 0);

export function stats(s) {
  const waiting = s.conversations.filter((c) => c.status === "waiting");
  const active = s.conversations.filter((c) => c.status === "active");
  const replied = s.conversations.filter((c) => c.firstReplyAt);
  const avg = replied.length ? replied.reduce((n, c) => n + (c.firstReplyAt - c.createdAt), 0) / replied.length : 0;
  return {
    waiting: waiting.length,
    active: active.length,
    online: s.advisors.filter((a) => a.online).length,
    longestWait: waiting.length ? Math.max(...waiting.map((c) => Date.now() - c.createdAt)) : 0,
    avgFirstReply: avg,
    load: s.advisors.map((a) => ({ name: a.name, value: active.filter((c) => c.advisorId === a.id).length })),
    peaks: Object.entries(s.hourly).map(([h, v]) => ({ name: `${h}h`, value: v })),
  };
}

export const hhmm = (ts) => new Date(ts).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
export const minutes = (ms) => `${Math.max(1, Math.round(ms / MIN))} min`;
