const COLORS = {
  pending: "warning text-dark",
  confirmed: "info text-dark",
  preparing: "primary",
  ready: "success",
  completed: "dark",
  cancelled: "danger",
  paid: "success",
  available: "success",
  reserved: "warning text-dark",
  occupied: "danger",
};

export default function StatusBadge({ status }) {
  return <span className={`badge bg-${COLORS[status] || "secondary"} text-capitalize`}>{status}</span>;
}
