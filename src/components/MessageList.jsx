import { useEffect, useRef, useState } from "react";
import { hhmm } from "../services/chatStore.js";

// meRole : "client" | "advisor". Les messages de meRole s’affichent à droite et sont modifiables.
export default function MessageList({ messages, meRole, onEdit, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState("");
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages.length]);

  const save = (id) => {
    if (draft.trim()) onEdit(id, draft.trim());
    setEditing(null);
  };

  return (
    <div className="messages" aria-live="polite">
      {messages.map((m) => {
        const mine = m.authorRole === meRole;
        return (
          <div key={m.id} className={`msg-wrap ${mine ? "mine" : ""}`}>
            {m.deleted ? (
              <div className="bubble deleted">Message supprimé</div>
            ) : editing === m.id ? (
              <div className="row">
                <label className="sr-only" htmlFor={`edit-${m.id}`}>Modifier le message</label>
                <input id={`edit-${m.id}`} value={draft} onChange={(e) => setDraft(e.target.value)} />
                <button className="btn" onClick={() => save(m.id)}>Enregistrer</button>
                <button className="btn ghost" onClick={() => setEditing(null)}>Annuler</button>
              </div>
            ) : (
              <div className={`bubble ${mine ? "out" : "in"}`}>{m.text}</div>
            )}
            <div className="meta">
              {hhmm(m.createdAt)}
              {m.edited && !m.deleted && " · Modifié"}
              {mine && !m.deleted && ` · ${m.status === "read" ? "Lu" : "Envoyé"}`}
              {mine && !m.deleted && editing !== m.id && (
                <>
                  {" · "}
                  <button className="link" onClick={() => { setEditing(m.id); setDraft(m.text); }}>Modifier</button>
                  {" · "}
                  <button className="link" onClick={() => onDelete(m.id)}>Supprimer</button>
                </>
              )}
            </div>
          </div>
        );
      })}
      <div ref={end} />
    </div>
  );
}
