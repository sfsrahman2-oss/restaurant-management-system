import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/axios";
import ErrorMessage from "../components/ErrorMessage";
import { useAuth } from "../context/AuthContext";

const EMPTY = { username: "", email: "", first_name: "", last_name: "", phone: "", password: "", confirm: "" };

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) return setError("Username and password are required.");
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    setBusy(true);
    setError("");
    try {
      const { confirm, ...payload } = form;
      await register(payload);
      navigate("/menu");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-6">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h3 className="mb-4 text-center">Create an Account</h3>
            <ErrorMessage message={error} />
            <form onSubmit={handleSubmit} noValidate>
              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label">First name</label>
                  <input className="form-control" value={form.first_name} onChange={set("first_name")} />
                </div>
                <div className="col-sm-6">
                  <label className="form-label">Last name</label>
                  <input className="form-control" value={form.last_name} onChange={set("last_name")} />
                </div>
                <div className="col-sm-6">
                  <label className="form-label">Username *</label>
                  <input className="form-control" value={form.username} onChange={set("username")} />
                </div>
                <div className="col-sm-6">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={form.email} onChange={set("email")} />
                </div>
                <div className="col-12">
                  <label className="form-label">Phone</label>
                  <input className="form-control" value={form.phone} onChange={set("phone")} />
                </div>
                <div className="col-sm-6">
                  <label className="form-label">Password *</label>
                  <input type="password" className="form-control" value={form.password} onChange={set("password")} />
                </div>
                <div className="col-sm-6">
                  <label className="form-label">Confirm password *</label>
                  <input type="password" className="form-control" value={form.confirm} onChange={set("confirm")} />
                </div>
              </div>
              <button className="btn btn-brand w-100 mt-4" disabled={busy}>
                {busy ? "Creating account..." : "Register"}
              </button>
            </form>
            <p className="text-center mt-3 mb-0 small">
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
