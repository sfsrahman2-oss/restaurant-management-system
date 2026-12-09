import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import SuccessMessage from "../../components/SuccessMessage";

const EMPTY = { name: "", description: "" };

export default function CategoryManagement() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = () => api.get("/categories/").then((r) => setItems(r.data)).catch((e) => setError(getErrorMessage(e)));
  useEffect(() => { load(); }, []);

  const reset = () => { setForm(EMPTY); setEditId(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!form.name.trim()) return setError("Category name is required.");
    try {
      if (editId) await api.put(`/categories/${editId}/`, form);
      else await api.post("/categories/", form);
      setSuccess(editId ? "Category updated." : "Category added.");
      reset();
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    setError(""); setSuccess("");
    try {
      await api.delete(`/categories/${c.id}/`);
      setSuccess("Category deleted.");
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <h2 className="mb-3">Categories</h2>
      <ErrorMessage message={error} onClose={() => setError("")} />
      <SuccessMessage message={success} onClose={() => setSuccess("")} />
      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>{editId ? "Edit category" : "Add category"}</h5>
              <form onSubmit={handleSubmit}>
                <input className="form-control mb-2" placeholder="Name" value={form.name}
                       onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <textarea className="form-control mb-2" placeholder="Description" rows="3" value={form.description}
                          onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <button className="btn btn-brand">{editId ? "Update" : "Add"}</button>
                {editId && <button type="button" className="btn btn-link" onClick={reset}>Cancel</button>}
              </form>
            </div>
          </div>
        </div>
        <div className="col-12 col-lg-8">
          {!items ? <Loader /> : (
            <div className="card shadow-sm table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light"><tr><th>Name</th><th>Description</th><th>Foods</th><th className="text-end">Actions</th></tr></thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c.id}>
                      <td className="fw-semibold">{c.name}</td>
                      <td className="small text-muted">{c.description}</td>
                      <td>{c.food_count}</td>
                      <td className="text-end text-nowrap">
                        <button className="btn btn-sm btn-outline-primary me-1"
                                onClick={() => { setEditId(c.id); setForm({ name: c.name, description: c.description }); }}>
                          <i className="bi bi-pencil" />
                        </button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c)}>
                          <i className="bi bi-trash" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && <tr><td colSpan="4" className="text-center text-muted">No categories yet.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
