// Shared status/payment label used by booking, client, event, and task views.
export default function Badge({ children }) {
  const statusLabels = {
    PENDING: "Pending",
    IN_PROGRESS: "In Progress",
    COMPLETED: "Completed",
  };
  const value = String(children);
  const label = statusLabels[value] ?? value.replace(/_/g, " ");
  const className = label.toLowerCase().replace(/[ ]+/g, "-");
  return (
    <span className={`badge-soft ${className}`}>
      {statusLabels[value] ? label : label.replace(/\b\w/g, (letter) => letter.toUpperCase())}
    </span>
  );
}
