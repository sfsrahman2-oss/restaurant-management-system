import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage, imageUrl, money } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import { useCart } from "../../context/CartContext";

export default function Cart() {
  const { cart, loaded, refresh, updateQty, removeItem, clearCart } = useCart();
  const [error, setError] = useState("");

  useEffect(() => {
    refresh();
  }, [refresh]);

  const run = async (fn) => {
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  if (!loaded) return <Loader />;
  if (!cart.items.length) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-cart-x display-1 text-muted" />
        <h4 className="mt-3">Your cart is empty</h4>
        <Link to="/menu" className="btn btn-brand mt-2">Browse menu</Link>
      </div>
    );
  }

  const hasUnavailable = cart.items.some((i) => !i.is_available);

  return (
    <>
      <h2 className="mb-3">Your Cart</h2>
      <ErrorMessage message={error} onClose={() => setError("")} />
      {hasUnavailable && (
        <div className="alert alert-warning">Some items are no longer available. Remove them to check out.</div>
      )}
      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="card shadow-sm">
            <ul className="list-group list-group-flush">
              {cart.items.map((item) => (
                <li key={item.id} className="list-group-item py-3">
                  <div className="d-flex align-items-center gap-3 flex-wrap">
                    {item.food_image ? (
                      <img src={imageUrl(item.food_image)} alt="" width="64" height="64" className="rounded" style={{ objectFit: "cover" }} />
                    ) : (
                      <div className="rounded bg-light d-flex align-items-center justify-content-center" style={{ width: 64, height: 64 }}>
                        <i className="bi bi-egg-fried text-muted" />
                      </div>
                    )}
                    <div className="flex-grow-1">
                      <div className="fw-semibold">{item.food_name}</div>
                      <small className="text-muted">{money(item.unit_price)} each</small>
                      {!item.is_available && <div className="small text-danger">Unavailable</div>}
                    </div>
                    <div className="input-group" style={{ width: 130 }}>
                      <button className="btn btn-outline-secondary" disabled={item.quantity <= 1}
                              onClick={() => run(() => updateQty(item.id, item.quantity - 1))}>-</button>
                      <span className="form-control text-center">{item.quantity}</span>
                      <button className="btn btn-outline-secondary"
                              onClick={() => run(() => updateQty(item.id, item.quantity + 1))}>+</button>
                    </div>
                    <strong style={{ width: 100 }} className="text-end">{money(item.subtotal)}</strong>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => run(() => removeItem(item.id))}>
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <button className="btn btn-link text-danger mt-2" onClick={() => run(clearCart)}>Clear cart</button>
        </div>
        <div className="col-12 col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Order Summary</h5>
              <div className="d-flex justify-content-between"><span>Items</span><span>{cart.item_count}</span></div>
              <hr />
              <div className="d-flex justify-content-between fs-5">
                <strong>Total</strong><strong className="text-brand">{money(cart.total)}</strong>
              </div>
              <small className="text-muted d-block mb-3">Final total is calculated by the server at checkout.</small>
              <Link to="/checkout" className={`btn btn-brand w-100 ${hasUnavailable ? "disabled" : ""}`}>
                Proceed to checkout
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
