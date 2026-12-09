import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import api, { getErrorMessage, money } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import { useCart } from "../../context/CartContext";

export default function Checkout() {
  const { cart, loaded, refresh } = useCart();
  const navigate = useNavigate();
  const [tables, setTables] = useState([]);
  const [form, setForm] = useState({ table_id: "", payment_method: "cash", note: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/tables/").then((r) => setTables(r.data)).catch(() => {});
  }, []);

  if (!loaded) return <Loader />;
  if (!cart.items.length && !busy) return <Navigate to="/cart" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/orders/", {
        table_id: form.table_id ? Number(form.table_id) : null,
        payment_method: form.payment_method,
        note: form.note,
      });
      await refresh();
      navigate(`/orders/${data.id}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="row g-4">
      <div className="col-12 col-lg-7">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h3 className="mb-3">Checkout</h3>
            <ErrorMessage message={error} />
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Table (optional)</label>
                <select className="form-select" value={form.table_id}
                        onChange={(e) => setForm({ ...form, table_id: e.target.value })}>
                  <option value="">Takeaway / no table</option>
                  {tables.filter((t) => t.status === "available").map((t) => (
                    <option key={t.id} value={t.id}>Table {t.table_number} (seats {t.capacity})</option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label d-block">Payment method</label>
                {[["cash", "Cash"], ["card", "Card"], ["mobile_banking", "Mobile Banking"]].map(([v, l]) => (
                  <div className="form-check form-check-inline" key={v}>
                    <input className="form-check-input" type="radio" id={v} checked={form.payment_method === v}
                           onChange={() => setForm({ ...form, payment_method: v })} />
                    <label className="form-check-label" htmlFor={v}>{l}</label>
                  </div>
                ))}
              </div>
              <div className="mb-3">
                <label className="form-label">Note for the kitchen</label>
                <textarea className="form-control" rows="2" value={form.note} maxLength={500}
                          onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </div>
              <button className="btn btn-brand w-100" disabled={busy}>{busy ? "Placing order..." : "Place order"}</button>
            </form>
          </div>
        </div>
      </div>
      <div className="col-12 col-lg-5">
        <div className="card shadow-sm">
          <div className="card-body">
            <h5>Your order</h5>
            {cart.items.map((i) => (
              <div key={i.id} className="d-flex justify-content-between small py-1">
                <span>{i.quantity} x {i.food_name}</span><span>{money(i.subtotal)}</span>
              </div>
            ))}
            <hr />
            <div className="d-flex justify-content-between fs-5">
              <strong>Total</strong><strong className="text-brand">{money(cart.total)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
