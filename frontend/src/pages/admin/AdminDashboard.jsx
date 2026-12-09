import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api, { getErrorMessage, money } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import StatusBadge from "../../components/StatusBadge";

function StatCard({ label, value, icon }) {
  return (
    <div className="col-6 col-xl-3">
      <div className="card stat-card shadow-sm h-100">
        <div className="card-body d-flex justify-content-between align-items-center">
          <div>
            <div className="text-muted small">{label}</div>
            <div className="fs-4 fw-bold">{value}</div>
          </div>
          <i className={`bi bi-${icon} fs-2 text-brand`} />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/dashboard/").then((r) => setStats(r.data)).catch((e) => setError(getErrorMessage(e)));
  }, []);

  if (error) return <ErrorMessage message={error} />;
  if (!stats) return <Loader />;

  const chartData = stats.daily_sales.map((d) => ({
    day: new Date(d.day).toLocaleDateString(undefined, { weekday: "short", day: "numeric" }),
    total: Number(d.total),
  }));

  return (
    <>
      <h2 className="mb-3">Dashboard</h2>
      <div className="row g-3 mb-4">
        <StatCard label="Total Sales" value={money(stats.total_sales)} icon="cash-stack" />
        <StatCard label="Today's Orders" value={stats.todays_orders} icon="calendar-check" />
        <StatCard label="Total Orders" value={stats.total_orders} icon="receipt" />
        <StatCard label="Pending Orders" value={stats.pending_orders} icon="hourglass-split" />
        <StatCard label="Food Items" value={stats.total_food_items} icon="egg-fried" />
        <StatCard label="Categories" value={stats.total_categories} icon="tags" />
        <StatCard label="Customers" value={stats.total_customers} icon="people" />
        <StatCard label="Tables" value={stats.total_tables} icon="grid-3x3" />
      </div>

      <div className="row g-4 mb-4">
        <div className="col-12 col-xl-8">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h5>Sales, last 7 days (completed orders)</h5>
              <div style={{ height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip formatter={(v) => money(v)} />
                    <Bar dataKey="total" fill="#c0392b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-xl-4">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h5>Orders by status</h5>
              <ul className="list-group list-group-flush">
                {Object.entries(stats.orders_by_status).map(([s, c]) => (
                  <li key={s} className="list-group-item d-flex justify-content-between px-0">
                    <StatusBadge status={s} /><strong>{c}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h5 className="mb-0">Recent orders</h5>
            <Link to="/admin/orders">View all</Link>
          </div>
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead><tr><th>Order #</th><th>Customer</th><th>Total</th><th>Status</th><th>Payment</th><th>Date</th></tr></thead>
              <tbody>
                {stats.recent_orders.map((o) => (
                  <tr key={o.id}>
                    <td><Link to={`/orders/${o.id}`}>{o.order_number}</Link></td>
                    <td>{o.customer_name}</td>
                    <td>{money(o.total_amount)}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td><StatusBadge status={o.payment?.status} /></td>
                    <td>{new Date(o.created_at).toLocaleString()}</td>
                  </tr>
                ))}
                {stats.recent_orders.length === 0 && (
                  <tr><td colSpan="6" className="text-center text-muted">No orders yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
