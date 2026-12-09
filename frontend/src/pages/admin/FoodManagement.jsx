import { useEffect, useState } from "react";
import api, { getErrorMessage, imageUrl, money } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import SuccessMessage from "../../components/SuccessMessage";

const EMPTY = { name: "", description: "", price: "", category: "", is_available: true, image: null };

export default function FoodManagement() {
  const [foods, setFoods] = useState(null);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = () => api.get("/foods/").then((r) => setFoods(r.data)).catch((e) => setError(getErrorMessage(e)));
  useEffect(() => {
    load();
    api.get("/categories/").then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  const reset = () => { setForm(EMPTY); setEditId(null); setShowForm(false); };

  const startEdit = (f) => {
    setEditId(f.id);
    setForm({ name: f.name, description: f.description, price: f.price, category: f.category,
              is_available: f.is_available, image: null });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!form.name.trim() || !form.category) return setError("Name and category are required.");
    if (!(Number(form.price) > 0)) return setError("Price must be greater than zero.");
    const data = new FormData();
    data.append("name", form.name);
    data.append("description", form.description);
    data.append("price", form.price);
    data.append("category", form.category);
    data.append("is_available", form.is_available);
    if (form.image) data.append("image", form.image);
    try {
      if (editId) await api.patch(`/foods/${editId}/`, data);
      else await api.post("/foods/", data);
      setSuccess(editId ? "Food item updated." : "Food item added.");
      reset();
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const toggle = async (f) => {
    try {
      await api.patch(`/foods/${f.id}/availability/`, { is_available: !f.is_available });
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (f) => {
    if (!window.confirm(`Delete "${f.name}"?`)) return;
    try {
      await api.delete(`/foods/${f.id}/`);
      setSuccess("Food item deleted.");
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Food Items</h2>
        {!showForm && <button className="btn btn-brand" onClick={() => setShowForm(true)}><i className="bi bi-plus-lg" /> Add food</button>}
      </div>
      <ErrorMessage message={error} onClose={() => setError("")} />
      <SuccessMessage message={success} onClose={() => setSuccess("")} />

      {showForm && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h5>{editId ? "Edit food item" : "Add food item"}</h5>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Name</label>
                  <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Price (৳)</label>
                  <input type="number" step="0.01" min="0.01" className="form-control" value={form.price}
                         onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    <option value="">Choose...</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows="2" value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Image</label>
                  <input type="file" accept="image/*" className="form-control"
                         onChange={(e) => setForm({ ...form, image: e.target.files[0] || null })} />
                </div>
                <div className="col-md-6 d-flex align-items-end">
                  <div className="form-check form-switch">
                    <input className="form-check-input" type="checkbox" id="avail" checked={form.is_available}
                           onChange={(e) => setForm({ ...form, is_available: e.target.checked })} />
                    <label className="form-check-label" htmlFor="avail">Available</label>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <button className="btn btn-brand">{editId ? "Update" : "Add"}</button>
                <button type="button" className="btn btn-link" onClick={reset}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {!foods ? <Loader /> : (
        <div className="card shadow-sm table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Available</th><th className="text-end">Actions</th></tr>
            </thead>
            <tbody>
              {foods.map((f) => (
                <tr key={f.id}>
                  <td>
                    {f.image ? <img src={imageUrl(f.image)} alt="" width="48" height="48" className="rounded" style={{ objectFit: "cover" }} />
                      : <i className="bi bi-image text-muted fs-4" />}
                  </td>
                  <td className="fw-semibold">{f.name}</td>
                  <td>{f.category_name}</td>
                  <td>{money(f.price)}</td>
                  <td>
                    <div className="form-check form-switch">
                      <input className="form-check-input" type="checkbox" checked={f.is_available} onChange={() => toggle(f)} />
                    </div>
                  </td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-primary me-1" onClick={() => startEdit(f)}><i className="bi bi-pencil" /></button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(f)}><i className="bi bi-trash" /></button>
                  </td>
                </tr>
              ))}
              {foods.length === 0 && <tr><td colSpan="6" className="text-center text-muted">No food items yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
