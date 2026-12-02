const PROFILES = [
  { role: "client", id: "c1", name: "Camille Dupont", title: "Client", text: "Écrire au service client" },
  { role: "advisor", id: "a1", name: "Awa M.", title: "Conseiller", text: "Répondre aux clients" },
  { role: "manager", id: "g1", name: "Gérant", title: "Gérant", text: "Superviser l’équipe" },
];

export default function Login({ onLogin }) {
  return (
    <main className="login">
      <h1 className="brand big-brand">ChatSupport</h1>
      <p className="muted">Choisissez votre espace pour continuer.</p>
      <div className="login-grid">
        {PROFILES.map((p) => (
          <button key={p.role} className="card profile" onClick={() => onLogin(p)}>
            <strong>{p.title}</strong>
            <span className="muted">{p.text}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
