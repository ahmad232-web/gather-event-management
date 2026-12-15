import { useState } from "react";
import { useLocation } from "react-router-dom";
import AppRoute from "../../router/AppRoute";
import useAuth from "../../hooks/useAuth";
import AuthPage from "../../pages/AuthPage";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppLayout() {
  const auth = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState("");

  async function handleLogout() {
    try {
      await auth.logout();
    } catch {
      setToast("Could not sign out. Please try again.");
    }
  }

  if (auth.isLoading) {
    return (
      <main className="min-h-screen grid place-items-center">
        Checking your session...
      </main>
    );
  }

  if (!auth.user) {
    return (
      <AuthPage
        initialError={auth.error?.message ?? ""}
        onLogin={auth.login}
      />
    );
  }

  return (
    <div className="app-shell min-h-screen bg-canvas text-slate-800">
      <Sidebar
        mobileOpen={mobileOpen}
        user={auth.user}
        onClose={() => setMobileOpen(false)}
      />
      <main className="main-shell">
        <Topbar
          onMenuOpen={() => setMobileOpen(true)}
          onNotify={() => setToast("You’re all caught up")}
          onLogout={handleLogout}
        />
        <div className="content-wrap">
          <AppRoute
            key={location.pathname}
            role={auth.user.role}
            user={auth.user}
          />
        </div>
      </main>
      {toast && (
        <div className="toast-note" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
