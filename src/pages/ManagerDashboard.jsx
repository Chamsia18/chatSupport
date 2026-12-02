import { useState } from "react";
import { chat, useChat, stats, unreadFor, minutes } from "../services/chatStore.js";
import StatCard from "../components/StatCard.jsx";
import Bars from "../components/Bars.jsx";

export default function ManagerDashboard() {
  const s = useChat();
  const [tab, setTab] = useState("supervision");
  const st = stats(s);
  const waiting = s.conversations.filter((c) => c.status === "waiting");

  return (
    <main className="wide">
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "supervision"} onClick={() => setTab("supervision")}>Supervision</button>
        <button role="tab" aria-selected={tab === "analytics"} onClick={() => setTab("analytics")}>Analytique</button>
      </div>

      {tab === "supervision" ? (
        <>
          <div className="grid4">
            <StatCard label="En attente" value={st.waiting} />
            <StatCard label="En cours" value={st.active} />
            <StatCard label="Conseillers en ligne" value={`${st.online} / ${s.advisors.length}`} />
            <StatCard label="Attente la plus longue" value={st.waiting ? minutes(st.longestWait) : "Aucune"} />
          </div>
          <div className="grid2">
            <div className="card">
              <div className="label">Conseillers</div>
              <table>
                <thead><tr><th>Nom</th><th>Présence</th><th>En cours</th><th>Non lus</th></tr></thead>
                <tbody>
                  {s.advisors.map((a) => (
                    <tr key={a.id}>
                      <td><strong>{a.name}</strong></td>
                      <td>{a.online ? "En ligne" : "Hors ligne"}</td>
                      <td>{st.load.find((l) => l.name === a.name)?.value}</td>
                      <td>{unreadFor(s, a.id)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="card">
              <div className="label">Conversations en attente</div>
              {waiting.length === 0 && <p className="muted">Aucune conversation en attente.</p>}
              <ul className="plain">
                {waiting.map((c) => (
                  <li key={c.id} className="row between">
                    <span><strong>{c.clientName}</strong> <span className="muted">· {minutes(Date.now() - c.createdAt)}</span></span>
                    <span className="row">
                      <label className="sr-only" htmlFor={`re-${c.id}`}>Réaffecter {c.clientName}</label>
                      <select id={`re-${c.id}`} defaultValue="" onChange={(e) => e.target.value && chat.reassign(c.id, e.target.value)}>
                        <option value="" disabled>Réaffecter à…</option>
                        {s.advisors.filter((a) => a.online).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                      </select>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="note">Messages non acquittés : {s.pendingAcks}, relivrés automatiquement.</div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="grid4">
            <StatCard label="Délai de première réponse" value={st.avgFirstReply ? minutes(st.avgFirstReply) : "—"} note="Moyenne des conversations répondues" />
            <StatCard label="Conversations en cours" value={st.active} />
            <StatCard label="Conseillers en ligne" value={`${st.online} / ${s.advisors.length}`} />
          </div>
          <div className="grid2">
            <div className="card"><div className="label">Heures de pointe (messages par heure)</div><Bars data={st.peaks} vertical highlightMax /><p className="muted small">Barre foncée : heure la plus chargée.</p></div>
            <div className="card"><div className="label">Charge par conseiller</div><Bars data={st.load} /></div>
          </div>
        </>
      )}
    </main>
  );
}
