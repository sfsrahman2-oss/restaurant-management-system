import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import StatusBadge from "../../components/StatusBadge";

const EMPTY = { table_number: "", capacity: "" };

export default function TableManagement() {
  const [tables, setTables] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const load = () => api.get("/tables/").then((r) => setTables(r.data)).catch((e) => setError(getErrorMessage(e)));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!(Number(form.table_number) > 0) || !(Number(form.capacity) > 0))
      return setError("Table number and capacity must be positive numbers.");
    try {
      if (editId) await api.patch(`/tables/${editId}/`, form);
      else await api.post("/tables/", form);
      setForm(EMPTY); setEditId(null);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const changeStatus = async (t, status) => {
    try {
      await api.patch(`/tables/${t.id}/status/`, { status });
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (t) => {
    if (!window.confirm(`Delete table ${t.table_number}?`)) return;
    try {
      await api.delete(`/tables/${t.id}/`);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <h2 className="mb-3">Tables</h2>
      <ErrorMessage message={error} onClose={() => setError("")} />
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form className="row g-2 align-items-end" onSubmit={handleSubmit}>
            <div className="col-6 col-md-3">
              <label className="form-label">Table number</label>
              <input type="number" min="1" className="form-control" value={form.table_number}
                     onChange={(e) => setForm({ ...form, table_number: e.target.value })} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label">Capacity</label>
              <input type="number" min="1" className="form-control" value={form.capacity}
                     onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
            </div>
            <div className="col-12 col-md-6">
              <button className="btn btn-brand">{editId ? "Update table" : "Add table"}</button>
              {editId && <button type="button" className="btn btn-link" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancel</button>}
            </div>
          </form>
        </div>
      </div>
      {!tables ? <Loader /> : (
        <div className="row g-3">
          {tables.map((t) => (
            <div className="col-6 col-md-4 col-xl-3" key={t.id}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between">
                    <h5>Table {t.table_number}</h5>
                    <StatusBadge status={t.status} />
                  </div>
                  <p className="text-muted small"><i className="bi bi-people" /> Seats {t.capacity}</p>
                  <select className="form-select form-select-sm mb-2" value={t.status} onChange={(e) => changeStatus(t, e.target.value)}>
                    <option value="available">Available</option>
                    <option value="reserved">Reserved</option>
                    <option value="occupied">Occupied</option>
                  </select>
                  <button className="btn btn-sm btn-outline-primary me-1"
                          onClick={() => { setEditId(t.id); setForm({ table_number: t.table_number, capacity: t.capacity }); }}>
                    <i className="bi bi-pencil" />
                  </button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(t)}><i className="bi bi-trash" /></button>
                </div>
              </div>
            </div>
          ))}
          {tables.length === 0 && <p className="text-muted">No tables yet.</p>}
        </div>
      )}
    </>
  );
}
