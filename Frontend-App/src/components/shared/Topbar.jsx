// Shows the current route title and header actions for menu, notifications, and sign out.
import { useState } from "react";
import { Bell, LogOut, Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

const titleFor = (path) =>
  path === "/"
    ? "Dashboard"
    : path.startsWith("/events/")
      ? "Event details"
      : path.startsWith("/bookings/")
        ? "Booking details"
        : path.startsWith("/clients/")
          ? "Client profile"
          : path.startsWith("/workers/")
            ? "Worker profile"
            : path.slice(1, 2).toUpperCase() + path.slice(2);

export default function Topbar({ onMenuOpen, onNotify, onLogout }) {
  const location = useLocation();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await onLogout();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="topbar">
      <button
        className="mobile-menu icon-btn"
        aria-label="Open navigation"
        onClick={onMenuOpen}
      >
        <Menu size={20} />
      </button>
      <div className="breadcrumb">
        Studio North <span>/</span> <b>{titleFor(location.pathname)}</b>
      </div>
      <div className="top-actions">
        <button
          className="icon-btn notification-btn"
          aria-label="Notifications"
          onClick={onNotify}
        >
          <Bell size={18} />
          <i />
        </button>
        <button
          type="button"
          className="btnx btnx-secondary header-signout"
          disabled={signingOut}
          onClick={handleLogout}
        >
          <LogOut size={15} />
          <span>{signingOut ? "Signing out..." : "Sign out"}</span>
        </button>
      </div>
    </header>
  );
}
