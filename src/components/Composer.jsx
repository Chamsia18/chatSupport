import { useState } from "react";

export default function Composer({ onSend, disabled = false, placeholder = "Écrire un message" }) {
  const [text, setText] = useState("");
  const submit = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || disabled) return;
    onSend(t);
    setText("");
  };
  return (
    <form className="composer" onSubmit={submit}>
      <label className="sr-only" htmlFor="composer-input">Votre message</label>
      <input id="composer-input" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} disabled={disabled} />
      <button className="btn" type="submit" disabled={disabled || !text.trim()}>Envoyer</button>
    </form>
  );
}
