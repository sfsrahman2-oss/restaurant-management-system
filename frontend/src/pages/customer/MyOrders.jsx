import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage, money } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import StatusBadge from "../../components/StatusBadge";

export default function MyOrders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/orders/").then((r) => setOrders(r.data)).catch((e) => setError(getErrorMessage(e)));
  }, []);

  if (error) return <ErrorMessage message={error} />;
  if (!orders) return <Loader />;

  return (
    <>
      <h2 className="mb-3">My Orders</h2>
      {orders.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">You have not placed any orders yet.</p>
          <Link to="/menu" className="btn btn-brand">Order now</Link>
        </div>
      ) : (
        <div className="table-responsive card shadow-sm">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr><th>Order #</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Payment</th><th /></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="fw-semibold">{o.order_number}</td>
                  <td>{new Date(o.created_at).toLocaleString()}</td>
                  <td>{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                  <td>{money(o.total_amount)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td><StatusBadge status={o.payment?.status} /></td>
                  <td><Link to={`/orders/${o.id}`} className="btn btn-sm btn-outline-dark">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
