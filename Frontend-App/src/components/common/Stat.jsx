// Reusable metric card composed by the dashboard and event detail pages.
export default function Stat({ icon, label, value, change, sub, }) {
    return (<article className="panel stat-card">
      <div className="stat-top">
        <span className="stat-icon">{icon}</span>
        <span className="stat-change">{change}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-sub">{sub}</div>
    </article>);
}
