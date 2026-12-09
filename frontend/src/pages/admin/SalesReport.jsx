import { useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api, { getErrorMessage, money } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";

export default function SalesReport() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/dashboard/").then((r) => setStats(r.data)).catch((e) => setError(getErrorMessage(e)));
  }, []);

  if (error) return <ErrorMessage message={error} />;
  if (!stats) return <Loader />;

  const data = stats.daily_sales.map((d) => ({ day: d.day, total: Number(d.total), orders: d.count }));
  const weekTotal = data.reduce((s, d) => s + d.total, 0);
  const weekOrders = data.reduce((s, d) => s + d.orders, 0);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Sales Report</h2>
        <button className="btn btn-outline-dark no-print" onClick={() => window.print()}><i className="bi bi-printer" /> Print</button>
      </div>
      <p className="text-muted">Only completed orders count as sales; cancelled orders are excluded.</p>
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3"><div className="card stat-card shadow-sm"><div className="card-body"><div className="small text-muted">All-time sales</div><div className="fs-5 fw-bold">{money(stats.total_sales)}</div></div></div></div>
        <div className="col-6 col-md-3"><div className="card stat-card shadow-sm"><div className="card-body"><div className="small text-muted">Today's sales</div><div className="fs-5 fw-bold">{money(stats.todays_sales)}</div></div></div></div>
        <div className="col-6 col-md-3"><div className="card stat-card shadow-sm"><div className="card-body"><div className="small text-muted">Last 7 days</div><div className="fs-5 fw-bold">{money(weekTotal)}</div></div></div></div>
        <div className="col-6 col-md-3"><div className="card stat-card shadow-sm"><div className="card-body"><div className="small text-muted">Completed orders (7 days)</div><div className="fs-5 fw-bold">{weekOrders}</div></div></div></div>
      </div>
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5>Daily sales</h5>
          <div style={{ height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip formatter={(v, n) => (n === "total" ? money(v) : v)} />
                <Line type="monotone" dataKey="total" stroke="#c0392b" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="row g-4">
        <div className="col-12 col-md-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Daily breakdown</h5>
              <table className="table table-sm mb-0">
                <thead><tr><th>Date</th><th>Orders</th><th className="text-end">Sales</th></tr></thead>
                <tbody>
                  {data.map((d) => <tr key={d.day}><td>{d.day}</td><td>{d.orders}</td><td className="text-end">{money(d.total)}</td></tr>)}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Top selling foods</h5>
              <table className="table table-sm mb-0">
                <thead><tr><th>Food</th><th className="text-end">Qty sold</th></tr></thead>
                <tbody>
                  {stats.top_foods.map((f) => <tr key={f.food_name}><td>{f.food_name}</td><td className="text-end">{f.qty}</td></tr>)}
                  {stats.top_foods.length === 0 && <tr><td colSpan="2" className="text-muted">No completed orders yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
