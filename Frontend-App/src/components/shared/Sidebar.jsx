// Main navigation and account info used inside the shared AppLayout.
import { Activity, ArrowRight, CalendarDays, CheckSquare, ChevronDown, ClipboardList, LayoutDashboard, Users, X } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/events", label: "Events", icon: CalendarDays },
  { to: "/bookings", label: "Bookings", icon: ClipboardList },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/clients", label: "Clients", icon: Users },
  { to: "/workers", label: "Workers", icon: Users },
  { to: "/tasks", label: "Tasks", icon: CheckSquare },
];
const workerNavOrder = ["/", "/events", "/tasks", "/calendar"];

export default function Sidebar({ mobileOpen, user, onClose }) {
  const navigate = useNavigate();
  const visibleNavItems = user.role === "worker"
    ? workerNavOrder
      .map((path) => navItems.find(({ to }) => to === path))
      .map((item) => item.to === "/" ? { ...item, label: "Dashboard" } : item)
    : navItems;
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <>
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">g</div>
          <span>
            gather<span className="brand-dot">.</span>
          </span>
          <button className="mobile-close icon-btn" aria-label="Close navigation" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="workspace-switch">
          <div className="workspace-avatar">N</div>
          <div>
            <b>Northstar Live</b>
            <small>Multi-event operations</small>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav">
          {visibleNavItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} onClick={onClose} className={({ isActive }) => `side-link ${isActive ? "active" : ""} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600`}>
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {user.role === "admin" && (
            <div className="upgrade-card">
              <div className="upgrade-icon">
                <Activity size={16} />
              </div>
              <b>Every show, in sync</b>
              <p>Keep production details aligned across your programs.</p>
              <button onClick={() => navigate("/tasks")}>
                Review open tasks <ArrowRight size={14} />
              </button>
            </div>
          )}
          <div className="profile-mini">
            <div className="avatar avatar-teal">{initials}</div>
            <div>
              <b>{user.name}</b>
              <small>{user.role === "admin" ? "Administrator" : "Worker"}</small>
            </div>
          </div>
        </div>
      </aside>
      {mobileOpen && (<button className="mobile-scrim" aria-label="Close navigation" onClick={onClose} />)}
    </>
  );
}
