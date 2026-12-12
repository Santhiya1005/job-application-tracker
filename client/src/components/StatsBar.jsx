const ITEMS = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function StatsBar({ stats }) {
  if (!stats) return null;
  return (
    <div className="stats">
      <div className="stat">
        <span className="stat-number">{stats.total}</span>
        <span className="stat-label">Total</span>
      </div>
      {ITEMS.map((s) => (
        <div key={s} className={`stat status-${s.toLowerCase()}`}>
          <span className="stat-number">{stats[s]}</span>
          <span className="stat-label">{s}</span>
        </div>
      ))}
    </div>
  );
}