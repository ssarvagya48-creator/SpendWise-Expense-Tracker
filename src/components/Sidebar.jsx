
import { NavLink, Link } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: "▦" },
    { name: "Transactions", path: "/transactions", icon: "⇄" },
    { name: "Budgets", path: "/budgets", icon: "◫" },
    { name: "Reports", path: "/reports", icon: "▥" },
    { name: "Savings Goals", path: "/savings-goals", icon: "◎" },
  ];

  return (
    <aside className="app-sidebar">
      <Link to="/" className="sidebar-brand">
        <span className="sidebar-brand-icon">S</span>
        <span>
          Spend<span className="sidebar-brand-accent">Wise</span>
        </span>
      </Link>

      <p className="sidebar-section-title">MENU</p>

      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-link-icon">{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <span className="sidebar-link-icon">⚙</span>
          <span>Settings</span>
        </NavLink>

        <Link to="/login" className="sidebar-link sidebar-logout">
          <span className="sidebar-link-icon">↪</span>
          <span>Logout</span>
        </Link>
      </div>
    </aside>
  );
}

export default Sidebar;
