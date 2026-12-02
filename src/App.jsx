import { useState } from "react";
import Login from "./pages/Login.jsx";
import ClientHome from "./pages/ClientHome.jsx";
import ClientChat from "./pages/ClientChat.jsx";
import AdvisorConsole from "./pages/AdvisorConsole.jsx";
import ManagerDashboard from "./pages/ManagerDashboard.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [convId, setConvId] = useState(null);

  if (!user) return <Login onLogin={setUser} />;

  const logout = () => { setUser(null); setConvId(null); };

  return (
    <>
      <header className="topbar">
        <span className="brand">ChatSupport</span>
        <span className="row">
          <span className="avatar" aria-hidden="true">{user.name.slice(0, 2).toUpperCase()}</span>
          <span className="small">{user.name}</span>
          <button className="btn ghost" onClick={logout}>Changer d’espace</button>
        </span>
      </header>
      {user.role === "client" && (convId
        ? <ClientChat user={user} convId={convId} onBack={() => setConvId(null)} />
        : <ClientHome user={user} onOpen={setConvId} />)}
      {user.role === "advisor" && <AdvisorConsole user={user} />}
      {user.role === "manager" && <ManagerDashboard />}
    </>
  );
}
