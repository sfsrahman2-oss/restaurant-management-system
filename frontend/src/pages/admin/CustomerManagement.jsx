import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";

export default function CustomerManagement() {
  const [customers, setCustomers] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = (q = search) =>
    api.get("/customers/", { params: q ? { search: q } : {} })
      .then((r) => setCustomers(r.data))
      .catch((e) => setError(getErrorMessage(e)));

  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const toggleActive = async (c) => {
    try {
      await api.patch(`/customers/${c.id}/`, { is_active: !c.is_active });
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <h2 className="mb-3">Customers</h2>
      <ErrorMessage message={error} onClose={() => setError("")} />
      <input className="form-control mb-3" placeholder="Search by username or email..." value={search}
             onChange={(e) => setSearch(e.target.value)} />
      {!customers ? <Loader /> : (
        <div className="card shadow-sm table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr><th>Username</th><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Joined</th><th>Active</th></tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="fw-semibold">{c.username}</td>
                  <td>{`${c.first_name} ${c.last_name}`.trim() || "-"}</td>
                  <td>{c.email || "-"}</td>
                  <td>{c.phone || "-"}</td>
                  <td>{c.order_count}</td>
                  <td>{new Date(c.date_joined).toLocaleDateString()}</td>
                  <td>
                    <div className="form-check form-switch">
                      <input className="form-check-input" type="checkbox" checked={c.is_active} onChange={() => toggleActive(c)} />
                    </div>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && <tr><td colSpan="7" className="text-center text-muted">No customers found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
