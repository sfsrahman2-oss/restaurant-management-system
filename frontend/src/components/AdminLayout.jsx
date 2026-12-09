import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LINKS = [
  { to: "/admin", label: "Dashboard", icon: "speedometer2", end: true, roles: ["admin"] },
  { to: "/admin/orders", label: "Orders", icon: "receipt", roles: ["admin", "staff"] },
  { to: "/admin/categories", label: "Categories", icon: "tags", roles: ["admin"] },
  { to: "/admin/foods", label: "Food Items", icon: "egg-fried", roles: ["admin"] },
  { to: "/admin/tables", label: "Tables", icon: "grid-3x3", roles: ["admin"] },
  { to: "/admin/customers", label: "Customers", icon: "people", roles: ["admin"] },
  { to: "/admin/payments", label: "Payments", icon: "credit-card", roles: ["admin"] },
  { to: "/admin/reports", label: "Sales Report", icon: "bar-chart", roles: ["admin"] },
];

export default function AdminLayout() {
  const { user } = useAuth();
  return (
    <div className="row g-4">
      <div className="col-12 col-md-3 col-lg-2 no-print">
        <div className="card shadow-sm">
          <div className="card-body p-2">
            <nav className="nav flex-md-column admin-sidebar flex-row flex-wrap">
              {LINKS.filter((l) => l.roles.includes(user.role)).map((l) => (
                <NavLink key={l.to} to={l.to} end={l.end} className="nav-link py-2">
                  <i className={`bi bi-${l.icon} me-2`} />{l.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </div>
      <div className="col-12 col-md-9 col-lg-10">
        <Outlet />
      </div>
    </div>
  );
}
