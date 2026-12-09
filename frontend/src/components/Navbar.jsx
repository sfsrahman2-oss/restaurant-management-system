import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top no-print">
      <div className="container">
        <Link className="navbar-brand" to="/"><i className="bi bi-shop me-2" />Restaurant MS</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav">
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="nav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><NavLink className="nav-link" to="/menu">Menu</NavLink></li>
            {user?.role === "customer" && (
              <li className="nav-item"><NavLink className="nav-link" to="/my-orders">My Orders</NavLink></li>
            )}
            {user?.role === "admin" && (
              <li className="nav-item"><NavLink className="nav-link" to="/admin">Admin Dashboard</NavLink></li>
            )}
            {user?.role === "staff" && (
              <li className="nav-item"><NavLink className="nav-link" to="/admin/orders">Manage Orders</NavLink></li>
            )}
          </ul>
          <ul className="navbar-nav align-items-lg-center">
            {user?.role === "customer" && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/cart">
                  <i className="bi bi-cart3" /> Cart{" "}
                  <span className="badge bg-danger">{cart.item_count || 0}</span>
                </NavLink>
              </li>
            )}
            {user ? (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/profile">
                    <i className="bi bi-person-circle" /> {user.username}{" "}
                    <small className="text-white-50">({user.role})</small>
                  </NavLink>
                </li>
                <li className="nav-item">
                  <button className="btn btn-outline-light btn-sm ms-lg-2" onClick={handleLogout}>Logout</button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item"><NavLink className="nav-link" to="/login">Login</NavLink></li>
                <li className="nav-item">
                  <Link className="btn btn-brand btn-sm ms-lg-2" to="/register">Register</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
