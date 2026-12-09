import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage, imageUrl, money } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function FoodCard({ food }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const handleAdd = async () => {
    if (!user) return navigate("/login", { state: { from: "/menu" } });
    setBusy(true);
    try {
      await addToCart(food.id, 1);
      setMsg("Added to cart");
    } catch (e) {
      setMsg(getErrorMessage(e));
    } finally {
      setBusy(false);
      setTimeout(() => setMsg(""), 2000);
    }
  };

  return (
    <div className="card h-100 shadow-sm">
      {food.image ? (
        <img src={imageUrl(food.image)} className="card-img-top food-img" alt={food.name} />
      ) : (
        <div className="food-img-placeholder card-img-top"><i className="bi bi-egg-fried" /></div>
      )}
      <div className="card-body d-flex flex-column">
        <span className="badge bg-light text-dark border align-self-start mb-2">{food.category_name}</span>
        <h5 className="card-title mb-1">{food.name}</h5>
        <p className="card-text text-muted small flex-grow-1">{food.description}</p>
        <div className="d-flex justify-content-between align-items-center">
          <strong className="text-brand fs-5">{money(food.price)}</strong>
          <div className="btn-group">
            <Link to={`/menu/${food.id}`} className="btn btn-sm btn-outline-secondary">Details</Link>
            {(!user || user.role === "customer") && (
              <button className="btn btn-sm btn-brand" onClick={handleAdd} disabled={busy}>
                <i className="bi bi-cart-plus" /> Add
              </button>
            )}
          </div>
        </div>
        {msg && <div className="small mt-2 text-success">{msg}</div>}
      </div>
    </div>
  );
}
