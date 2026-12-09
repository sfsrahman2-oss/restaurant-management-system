import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage, imageUrl, money } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import SuccessMessage from "../../components/SuccessMessage";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

export default function FoodDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [food, setFood] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.get(`/foods/${id}/`).then((r) => setFood(r.data)).catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  if (!food) return error ? <ErrorMessage message={error} /> : <Loader />;

  const handleAdd = async () => {
    if (!user) return navigate("/login", { state: { from: `/menu/${id}` } });
    setError("");
    try {
      await addToCart(food.id, qty);
      setSuccess(`${qty} x ${food.name} added to your cart.`);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <div className="card shadow-sm">
      <div className="row g-0">
        <div className="col-md-5">
          {food.image ? (
            <img src={imageUrl(food.image)} alt={food.name} className="img-fluid rounded-start w-100 h-100"
                 style={{ objectFit: "cover", minHeight: 300 }} />
          ) : (
            <div className="food-img-placeholder h-100" style={{ minHeight: 300 }}><i className="bi bi-egg-fried" /></div>
          )}
        </div>
        <div className="col-md-7">
          <div className="card-body p-4">
            <Link to="/menu" className="small">&larr; Back to menu</Link>
            <span className="badge bg-light text-dark border d-block mt-3 mb-2" style={{ width: "fit-content" }}>
              {food.category_name}
            </span>
            <h2>{food.name}</h2>
            <p className="text-muted">{food.description || "No description."}</p>
            <h3 className="text-brand mb-4">{money(food.price)}</h3>
            <ErrorMessage message={error} />
            <SuccessMessage message={success} />
            {food.is_available ? (
              (!user || user.role === "customer") && (
                <div className="d-flex gap-2 align-items-center">
                  <input type="number" min="1" className="form-control" style={{ width: 100 }} value={qty}
                         onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))} />
                  <button className="btn btn-brand" onClick={handleAdd}><i className="bi bi-cart-plus" /> Add to cart</button>
                  {success && <Link to="/cart" className="btn btn-outline-dark">Go to cart</Link>}
                </div>
              )
            ) : (
              <div className="alert alert-warning">This item is currently unavailable.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
