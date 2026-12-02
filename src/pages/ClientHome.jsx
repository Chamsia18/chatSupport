import { useState } from "react";
import { chat, useChat } from "../services/chatStore.js";

const STATUS = { waiting: "En attente", active: "En cours", closed: "Clôturée" };

export default function ClientHome({ user, onOpen }) {
  const s = useChat();
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const mine = s.conversations.filter((c) => c.clientId === user.id).sort((a, b) => b.createdAt - a.createdAt);

  const start = (e) => {
    e.preventDefault();
    if (!subject.trim() || !text.trim()) return;
    const id = chat.startConversation({ clientId: user.id, clientName: user.name, subject: subject.trim(), text: text.trim() });
    setSubject(""); setText("");
    onOpen(id);
  };

  return (
    <main className="narrow">
      <h1>Comment pouvons-nous vous aider ?</h1>
      <form className="stack" onSubmit={start}>
        <label htmlFor="sujet">Sujet de votre demande</label>
        <input id="sujet" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Ex. suivi de commande" />
        <label htmlFor="msg">Votre message</label>
        <textarea id="msg" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Décrivez votre problème" />
        <button className="btn" type="submit" disabled={!subject.trim() || !text.trim()}>Démarrer la conversation</button>
      </form>

      <h2>Mes conversations</h2>
      {mine.length === 0 && <p className="muted">Vous n’avez pas encore de conversation. Remplissez le formulaire pour en démarrer une.</p>}
      <ul className="list">
        {mine.map((c) => {
          const last = [...(s.messages[c.id] || [])].reverse().find((m) => !m.deleted);
          return (
            <li key={c.id}>
              <button className="conv" onClick={() => onOpen(c.id)}>
                <span className="row between"><strong>{c.subject}</strong><span className="small muted">{STATUS[c.status]}</span></span>
                <span className="muted small">{last ? last.text : "Aucun message"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
