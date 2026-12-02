// Barres verticales ou horizontales, une seule couleur d’accent.
export default function Bars({ data, vertical = false, highlightMax = false }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (vertical) {
    return (
      <div className="vbars" role="img" aria-label="Graphique en barres">
        {data.map((d) => (
          <div key={d.name} className="vbar-col">
            <div className={`vbar${highlightMax && d.value === max ? " strong" : ""}`} style={{ height: `${(d.value / max) * 100}%` }} title={`${d.name} : ${d.value}`} />
            <span className="small muted">{d.name}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="hbars">
      {data.map((d) => (
        <div key={d.name} className="hbar-row">
          <span className="hbar-name">{d.name}</span>
          <div className="hbar-track"><div className="hbar" style={{ width: `${(d.value / max) * 100}%` }} /></div>
          <b>{d.value}</b>
        </div>
      ))}
    </div>
  );
}
