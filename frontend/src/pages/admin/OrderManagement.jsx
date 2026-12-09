import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage, money } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import StatusBadge from "../../components/StatusBadge";

const NEXT = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["completed"],
  completed: [],
  cancelled: [],
};
const FILTERS = ["", "pending", "confirmed", "preparing", "ready", "completed", "cancelled"];

export default function OrderManagement() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.get("/orders/", { params: filter ? { status: filter } : {} })
      .then((r) => setOrders(r.data))
      .catch((e) => setError(getErrorMessage(e)));
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const setStatus = async (o, status) => {
    if (status === "cancelled" && !window.confirm(`Cancel order ${o.order_number}?`)) return;
    setError("");
    try {
      await api.patch(`/orders/${o.id}/status/`, { status });
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <h2 className="mb-3">Orders</h2>
      <ErrorMessage message={error} onClose={() => setError("")} />
      <div className="btn-group flex-wrap mb-3">
        {FILTERS.map((f) => (
          <button key={f} className={`btn btn-sm ${filter === f ? "btn-dark" : "btn-outline-dark"} text-capitalize`}
                  onClick={() => setFilter(f)}>{f || "All"}</button>
        ))}
      </div>
      {!orders ? <Loader /> : (
        <div className="card shadow-sm table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr><th>Order #</th><th>Customer</th><th>Table</th><th>Items</th><th>Total</th><th>Status</th><th>Payment</th><th>Update</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link to={`/orders/${o.id}`} className="fw-semibold">{o.order_number}</Link>
                    <div className="small text-muted">{new Date(o.created_at).toLocaleString()}</div>
                  </td>
                  <td>{o.customer_name}</td>
                  <td>{o.table_number ?? "-"}</td>
                  <td className="small">{o.items.map((i) => `${i.quantity}x ${i.food_name}`).join(", ")}</td>
                  <td>{money(o.total_amount)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td><StatusBadge status={o.payment?.status} /></td>
                  <td className="text-nowrap">
                    {NEXT[o.status].map((s) => (
                      <button key={s} className={`btn btn-sm me-1 text-capitalize ${s === "cancelled" ? "btn-outline-danger" : "btn-outline-success"}`}
                              onClick={() => setStatus(o, s)}>{s}</button>
                    ))}
                    {NEXT[o.status].length === 0 && <span className="text-muted small">Final</span>}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan="8" className="text-center text-muted">No orders found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
