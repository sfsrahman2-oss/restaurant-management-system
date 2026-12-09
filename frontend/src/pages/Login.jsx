import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/axios";
import ErrorMessage from "../components/ErrorMessage";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) return setError("Please enter username and password.");
    setBusy(true);
    setError("");
    try {
      const u = await login(form.username, form.password);
      const from = location.state?.from;
      if (from) navigate(from);
      else if (u.role === "admin") navigate("/admin");
      else if (u.role === "staff") navigate("/admin/orders");
      else navigate("/menu");
    } catch (err) {
      setError(err.response?.status === 401 ? "Invalid username or password." : getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-sm-10 col-md-6 col-lg-4">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h3 className="mb-4 text-center">Login</h3>
            <ErrorMessage message={error} />
            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label">Username</label>
                <input className="form-control" value={form.username} autoFocus
                       onChange={(e) => setForm({ ...form, username: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label">Password</label>
                <input type="password" className="form-control" value={form.password}
                       onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <button className="btn btn-brand w-100" disabled={busy}>{busy ? "Logging in..." : "Login"}</button>
            </form>
            <p className="text-center mt-3 mb-0 small">
              New here? <Link to="/register">Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
