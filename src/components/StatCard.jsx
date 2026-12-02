export default function StatCard({ label, value, note }) {
  return (
    <div className="card">
      <div className="label">{label}</div>
      <div className="big">{value}</div>
      {note && <div className="muted small">{note}</div>}
    </div>
  );
}
