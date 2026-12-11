
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Package, ShoppingCart, Wallet,
  Receipt, LogOut, Store
} from "lucide-react";
import { useStore } from "../context/StoreContext";

const links = [
  { path: "/admin", label: "Overview", icon: LayoutDashboard },
  { path: "/admin/products", label: "Products", icon: Package },
  { path: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { path: "/admin/sales", label: "Sales", icon: Wallet },
  { path: "/admin/expenses", label: "Expenses", icon: Receipt }
];

export default function AdminLayout() {
  const { owner, logout } = useStore();
  const navigate = useNavigate();

  const signOut = () => {
    logout();
    navigate("/owner-login");
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-logo">SUPPLE<span>DESK</span></div>
        <p className="sidebar-label">WORKSPACE</p>

        <nav>
          {links.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/admin"}
              className={({ isActive }) => isActive ? "admin-link active" : "admin-link"}
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="owner-profile">
            <div className="owner-avatar">SO</div>
            <div>
              <strong>{owner?.name}</strong>
              <small>Administrator</small>
            </div>
          </div>
          <button className="admin-link logout-button" onClick={signOut}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <small>STORE MANAGEMENT</small>
            <strong>SuppleDesk Owner Console</strong>
          </div>
          <a href="/" className="storefront-link">
            <Store size={16} /> View storefront
          </a>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </section>
    </div>
  );
}
