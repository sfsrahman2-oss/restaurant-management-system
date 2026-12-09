import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage, money } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import StatusBadge from "../../components/StatusBadge";

const METHOD_LABEL = { cash: "Cash", card: "Card", mobile_banking: "Mobile Banking" };

export default function PaymentManagement() {
  const [payments, setPayments] = useState(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.get("/payments/", { params: filter ? { status: filter } : {} })
      .then((r) => setPayments(r.data))
      .catch((e) => setError(getErrorMessage(e)));
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const markPaid = async (p) => {
    try {
      await api.patch(`/orders/${p.order}/pay/`, { method: p.method });
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <h2 className="mb-3">Payments</h2>
      <ErrorMessage message={error} onClose={() => setError("")} />
      <div className="btn-group mb-3">
        {[["", "All"], ["pending", "Pending"], ["paid", "Paid"]].map(([v, l]) => (
          <button key={v} className={`btn btn-sm ${filter === v ? "btn-dark" : "btn-outline-dark"}`} onClick={() => setFilter(v)}>{l}</button>
        ))}
      </div>
      {!payments ? <Loader /> : (
        <div className="card shadow-sm table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr><th>Order #</th><th>Customer</th><th>Method</th><th>Amount</th><th>Status</th><th>Paid at</th><th /></tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td><Link to={`/orders/${p.order}`}>{p.order_number}</Link></td>
                  <td>{p.customer_name}</td>
                  <td>{METHOD_LABEL[p.method]}</td>
                  <td>{money(p.amount)}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td>{p.paid_at ? new Date(p.paid_at).toLocaleString() : "-"}</td>
                  <td>
                    {p.status === "pending" && (
                      <button className="btn btn-sm btn-outline-success" onClick={() => markPaid(p)}>Mark paid</button>
                    )}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && <tr><td colSpan="7" className="text-center text-muted">No payments found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
