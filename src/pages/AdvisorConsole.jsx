import { useEffect, useMemo, useState } from "react";
import { chat, useChat, unreadFor, unreadInConv, minutes } from "../services/chatStore.js";
import MessageList from "../components/MessageList.jsx";
import Composer from "../components/Composer.jsx";

export default function AdvisorConsole({ user }) {
  const s = useChat();
  const [tab, setTab] = useState("waiting");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState("");

  const me = s.advisors.find((a) => a.id === user.id);
  const waiting = s.conversations.filter((c) => c.status === "waiting");
  const mine = s.conversations.filter((c) => c.advisorId === user.id && c.status === "active");
  const unread = mine.filter((c) => unreadInConv(s, c.id) > 0);

  const list = useMemo(() => {
    const base = tab === "waiting" ? waiting : tab === "mine" ? mine : unread;
    const q = query.trim().toLowerCase();
    return base.filter((c) => !q || c.clientName.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q));
  }, [tab, query, s]);

  const conv = s.conversations.find((c) => c.id === selected);
  const isMine = conv && conv.advisorId === user.id && conv.status === "active";
  const messages = conv ? s.messages[conv.id] || [] : [];

  // Ouvrir une conversation qui m’appartient = lire les messages du client.
  useEffect(() => { if (isMine) chat.markRead(conv.id, "client"); }, [selected, isMine, messages.length]);

  const claim = () => {
    const ok = chat.claim(conv.id, user.id);
    setNotice(ok ? "" : "Cette conversation vient d’être prise par un autre conseiller.");
    if (ok) setTab("mine");
  };

  const history = conv ? s.conversations.filter((c) => c.clientId === conv.clientId) : [];

  return (
    <div className="console">
      <aside className="col-list">
        <div className="pad">
          <label className="sr-only" htmlFor="search">Rechercher</label>
          <input id="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un client ou un sujet" />
          <button className="btn ghost full" aria-pressed={me?.online} onClick={() => chat.setOnline(user.id, !me?.online)}>
            {me?.online ? "En ligne : passer hors ligne" : "Hors ligne : passer en ligne"}
          </button>
        </div>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === "waiting"} onClick={() => setTab("waiting")}>En attente <span className="badge">{waiting.length}</span></button>
          <button role="tab" aria-selected={tab === "mine"} onClick={() => setTab("mine")}>Mes conversations</button>
          <button role="tab" aria-selected={tab === "unread"} onClick={() => setTab("unread")}>Non lus <span className="badge">{unreadFor(s, user.id)}</span></button>
        </div>
        <ul className="list">
          {list.length === 0 && <li className="pad muted">Aucune conversation ici.</li>}
          {list.map((c) => (
            <li key={c.id}>
              <button className={`conv ${selected === c.id ? "sel" : ""}`} onClick={() => { setSelected(c.id); setNotice(""); }}>
                <span className="row between"><strong>{c.clientName}</strong><span className="small muted">{c.status === "waiting" ? `Attend ${minutes(Date.now() - c.createdAt)}` : ""}</span></span>
                <span className="muted small">{c.subject}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="col-chat">
        {!conv ? (
          <p className="pad muted">Sélectionnez une conversation.</p>
        ) : (
          <>
            <div className="chat-head between">
              <div>
                <h1 className="h-small">{conv.clientName}</h1>
                <div className="muted small">{conv.subject}</div>
              </div>
              {conv.status === "waiting" && <button className="btn" onClick={claim}>Prendre en charge</button>}
              {isMine && <button className="btn ghost" onClick={() => chat.close(conv.id)}>Clôturer</button>}
            </div>
            {notice && <div className="alert" role="alert">{notice}</div>}
            <MessageList
              messages={messages}
              meRole="advisor"
              onEdit={(id, t) => chat.editMessage(conv.id, id, t)}
              onDelete={(id) => chat.deleteMessage(conv.id, id)}
            />
            <Composer disabled={!isMine} placeholder={isMine ? "Écrire une réponse" : "Prenez en charge pour répondre"} onSend={(t) => chat.sendMessage(conv.id, { id: user.id, role: "advisor" }, t)} />
          </>
        )}
      </section>

      <aside className="col-info">
        <div className="label">Historique du client</div>
        <ul className="plain">
          {history.length === 0 && <li className="muted">Sélectionnez une conversation.</li>}
          {history.map((c) => <li key={c.id}><strong>{c.subject}</strong> <span className="muted">· {c.status === "closed" ? "Clôturée" : c.status === "active" ? "En cours" : "En attente"}</span></li>)}
        </ul>
        <div className="label">Conseillers</div>
        <ul className="plain">
          {s.advisors.map((a) => (
            <li key={a.id}><span className={`dot ${a.online ? "on" : ""}`} aria-hidden="true" />{a.name} <span className="muted">· {a.online ? "En ligne" : "Hors ligne"}</span></li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
