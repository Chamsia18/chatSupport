import { useEffect } from "react";
import { chat, useChat } from "../services/chatStore.js";
import MessageList from "../components/MessageList.jsx";
import Composer from "../components/Composer.jsx";

export default function ClientChat({ user, convId, onBack }) {
  const s = useChat();
  const conv = s.conversations.find((c) => c.id === convId);
  const messages = s.messages[convId] || [];
  const advisor = s.advisors.find((a) => a.id === conv?.advisorId);

  // Le client lit les messages du conseiller.
  useEffect(() => { chat.markRead(convId, "advisor"); }, [convId, messages.length]);

  if (!conv) return null;
  return (
    <main className="chat-page">
      <div className="chat-head">
        <button className="btn ghost" onClick={onBack}>Retour</button>
        <div>
          <h1 className="h-small">{conv.subject}</h1>
          <div className="muted small">
            {advisor ? `${advisor.name} · ${advisor.online ? "En ligne" : "Hors ligne"}` : "En attente d’un conseiller"}
          </div>
        </div>
      </div>
      <MessageList
        messages={messages}
        meRole="client"
        onEdit={(id, t) => chat.editMessage(convId, id, t)}
        onDelete={(id) => chat.deleteMessage(convId, id)}
      />
      <Composer disabled={conv.status === "closed"} placeholder={conv.status === "closed" ? "Conversation clôturée" : "Écrire un message"} onSend={(t) => chat.sendMessage(convId, { id: user.id, role: "client" }, t)} />
    </main>
  );
}
