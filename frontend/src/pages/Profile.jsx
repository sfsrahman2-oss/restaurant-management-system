import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/axios";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import SuccessMessage from "../components/SuccessMessage";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { updateUser } = useAuth();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.get("/profile/").then((r) => setForm(r.data)).catch((e) => setError(getErrorMessage(e)));
  }, []);

  if (!form) return error ? <ErrorMessage message={error} /> : <Loader />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const { data } = await api.put("/profile/", {
        email: form.email, first_name: form.first_name, last_name: form.last_name,
        phone: form.phone, address: form.address,
      });
      setForm(data);
      updateUser(data);
      setSuccess("Profile updated.");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-7">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h3 className="mb-1">My Profile</h3>
            <p className="text-muted">
              @{form.username} · <span className="text-capitalize">{form.role}</span> · joined{" "}
              {new Date(form.date_joined).toLocaleDateString()}
            </p>
            <ErrorMessage message={error} />
            <SuccessMessage message={success} />
            <form onSubmit={handleSubmit}>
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
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={form.email} onChange={set("email")} />
                </div>
                <div className="col-sm-6">
                  <label className="form-label">Phone</label>
                  <input className="form-control" value={form.phone} onChange={set("phone")} />
                </div>
                <div className="col-12">
                  <label className="form-label">Address</label>
                  <textarea className="form-control" rows="2" value={form.address} onChange={set("address")} />
                </div>
              </div>
              <button className="btn btn-brand mt-4">Save changes</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
