// Shared sign-in screen for admin and worker accounts.
import { CalendarDays } from "lucide-react";
import { useAuthForm } from "../hooks/useAuth";

export default function AuthPage({ onLogin, initialError = "" }) {
  const {
    email,
    setEmail,
    password,
    setPassword,
    error,
    submitting,
    handleSubmit,
  } = useAuthForm({ onLogin, initialError });

  return (
    <main className="auth-page min-h-screen grid place-items-center p-5">
      <section className="auth-card panel w-full max-w-md p-7 sm:p-9">
        <div className="auth-brand">
          <span className="auth-brand-mark"><CalendarDays size={20} /></span>
          <span>gather<span className="brand-dot">.</span></span>
        </div>
        <p className="eyebrow">WORKSPACE ACCESS</p>
        <h1>Welcome back</h1>
        <p className="auth-description">Sign in to continue to your Gather workspace.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              autoComplete="email"
              maxLength={254}
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              maxLength={72}
              minLength={6}
              required
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button
            className="btnx btnx-primary auth-submit"
            disabled={submitting}
            type="submit"
          >
            {submitting ? "Please wait..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
