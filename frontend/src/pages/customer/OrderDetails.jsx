import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import api, { getErrorMessage, money } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import StatusBadge from "../../components/StatusBadge";
import SuccessMessage from "../../components/SuccessMessage";
import { useAuth } from "../../context/AuthContext";

const STEPS = ["pending", "confirmed", "preparing", "ready", "completed"];
const METHOD_LABEL = { cash: "Cash", card: "Card", mobile_banking: "Mobile Banking" };

export default function OrderDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const [bill, setBill] = useState(null);
  const [method, setMethod] = useState("cash");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.justPlaced ? "Your order has been placed!" : "");

  const load = useCallback(() => {
    api.get(`/orders/${id}/bill/`)
      .then((r) => { setBill(r.data); setMethod(r.data.payment?.method || "cash"); })
      .catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error && !bill) return <ErrorMessage message={error} />;
  if (!bill) return <Loader />;

  const pay = async () => {
    setError("");
    try {
      await api.patch(`/orders/${id}/pay/`, { method });
      setSuccess("Payment successful. Thank you!");
      load();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  const cancel = async () => {
    if (!window.confirm("Cancel this order?")) return;
    setError("");
    try {
      await api.patch(`/orders/${id}/cancel/`);
      setSuccess("Order cancelled.");
      load();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  const paid = bill.payment?.status === "paid";
  const stepIndex = STEPS.indexOf(bill.status);

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-8">
        <div className="no-print mb-3">
          <Link to={user.role === "customer" ? "/my-orders" : "/admin/orders"}>&larr; Back to orders</Link>
        </div>
        <ErrorMessage message={error} onClose={() => setError("")} />
        <SuccessMessage message={success} onClose={() => setSuccess("")} />

        {bill.status !== "cancelled" && (
          <div className="card shadow-sm mb-3 no-print">
            <div className="card-body">
              <div className="d-flex justify-content-between text-center small">
                {STEPS.map((s, i) => (
                  <div key={s} className={i <= stepIndex ? "text-success fw-semibold" : "text-muted"}>
                    <i className={`bi ${i <= stepIndex ? "bi-check-circle-fill" : "bi-circle"} fs-4 d-block`} />
                    <span className="text-capitalize">{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="card shadow-sm">
          <div className="card-body p-4">
            <div className="d-flex justify-content-between flex-wrap gap-2">
              <div>
                <h4 className="mb-0">{bill.restaurant}</h4>
                <small className="text-muted">Bill / Invoice</small>
              </div>
              <div className="text-end">
                <div className="fw-semibold">{bill.order_number}</div>
                <small className="text-muted">{new Date(bill.created_at).toLocaleString()}</small>
              </div>
            </div>
            <hr />
            <div className="row small mb-3">
              <div className="col-6">Customer: <strong>{bill.customer_name}</strong></div>
              <div className="col-6 text-end">Table: <strong>{bill.table_number ?? "Takeaway"}</strong></div>
              <div className="col-6">Status: <StatusBadge status={bill.status} /></div>
              <div className="col-6 text-end">Payment: <StatusBadge status={bill.payment?.status} /></div>
            </div>
            <div className="table-responsive">
              <table className="table">
                <thead><tr><th>Item</th><th className="text-end">Price</th><th className="text-center">Qty</th><th className="text-end">Subtotal</th></tr></thead>
                <tbody>
                  {bill.items.map((i) => (
                    <tr key={i.id}>
                      <td>{i.food_name}</td>
                      <td className="text-end">{money(i.unit_price)}</td>
                      <td className="text-center">{i.quantity}</td>
                      <td className="text-end">{money(i.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr><td colSpan="3" className="text-end">Subtotal</td><td className="text-end">{money(bill.subtotal)}</td></tr>
                  <tr className="fs-5"><th colSpan="3" className="text-end">Total</th><th className="text-end text-brand">{money(bill.total)}</th></tr>
                </tfoot>
              </table>
            </div>
            {bill.note && <p className="small"><strong>Note:</strong> {bill.note}</p>}
            {paid && (
              <p className="small text-success mb-0">
                Paid by {METHOD_LABEL[bill.payment.method]} on {new Date(bill.payment.paid_at).toLocaleString()} ·
                Txn {bill.payment.transaction_id}
              </p>
            )}
          </div>
        </div>

        <div className="d-flex gap-2 flex-wrap mt-3 no-print">
          {!paid && bill.status !== "cancelled" && (
            <>
              <select className="form-select" style={{ width: 200 }} value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="mobile_banking">Mobile Banking</option>
              </select>
              <button className="btn btn-success" onClick={pay}>
                <i className="bi bi-credit-card" /> {user.role === "customer" ? "Pay now" : "Mark as paid"}
              </button>
            </>
          )}
          {user.role === "customer" && bill.status === "pending" && !paid && (
            <button className="btn btn-outline-danger" onClick={cancel}>Cancel order</button>
          )}
          <button className="btn btn-outline-dark ms-auto" onClick={() => window.print()}>
            <i className="bi bi-printer" /> Print bill
          </button>
        </div>
      </div>
    </div>
  );
}
