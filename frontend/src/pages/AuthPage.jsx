import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, MapPin, Sparkles } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../components/common/Button.jsx";
import { authApi } from "../api/authApi.js";

function AuthField({ id, label, type, autoComplete, minLength }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        minLength={minLength}
        required
        className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none"
      />
    </div>
  );
}

export default function AuthPage({ mode, onLogin }) {
  const isRegister = mode === "register";
  const location = useLocation();
  const [feedback, setFeedback] = useState(() => (
    location.state?.authMessage ? { type: "error", message: location.state.authMessage } : null
  ));
  const [demoAccounts, setDemoAccounts] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    authApi.fetchDemoAccounts().then((accounts) => {
      if (active) setDemoAccounts(accounts);
    }).catch((error) => {
      if (active) setFeedback({ type: "error", message: error.message || "Unable to load demo accounts." });
    });
    return () => { active = false; };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");

    if (isRegister && password !== formData.get("confirmPassword")) {
      setFeedback({ type: "error", message: "Your passwords do not match." });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    try {
      if (isRegister) {
        await authApi.register({
          name: String(formData.get("name") || "").trim(),
          email,
          password,
        });
        setFeedback({ type: "status", message: "Account created. You can now log in." });
      } else {
        const session = await authApi.login({ email, password });
        onLogin(session);
        navigate("/dashboard");
      }
    } catch (error) {
      setFeedback({ type: "error", message: error.message || "Authentication failed. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-alt">
      <header className="border-b border-line bg-bg">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-5">
          <Link to="/" aria-label="EventHub home" className="flex items-center gap-2.5 text-xl font-extrabold">
            <span className="grid h-[34px] w-[34px] place-items-center rounded-[9px] bg-brand text-white"><CalendarDays size={18} /></span>
            EventHub
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
            <ArrowLeft size={16} /> Browse events
          </Link>
        </div>
      </header>

      <main className="mx-auto grid min-h-[calc(100vh-72px)] max-w-[1200px] items-center gap-8 px-5 py-8 lg:grid-cols-[1.05fr_.95fr]">
        <aside className="relative hidden min-h-[580px] overflow-hidden rounded-[26px] bg-[#102c3c] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand/25 blur-3xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#9ce8f6]">
              <Sparkles size={15} /> Your next plan starts here
            </span>
            <h1 className="mt-6 max-w-[480px] text-5xl font-bold leading-[1.05] tracking-[-0.05em]">Make room for a great night out.</h1>
            <p className="mt-5 max-w-[420px] leading-7 text-white/75">Find the shows, ideas, and moments you’ll be talking about long after they’re over.</p>
          </div>

          <div className="relative rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-white/65">A little inspiration</span>
              <Sparkles size={17} className="text-[#9ce8f6]" />
            </div>
            <p className="text-2xl font-bold">Find your people.</p>
            <p className="mt-1 text-white/70">Pick your night. We’ll save you a seat.</p>
            <div className="mt-6 flex items-center gap-2 text-sm text-white/75">
              <MapPin size={15} /> Concerts · Theatre · Sports · More
            </div>
          </div>
        </aside>

        <section aria-labelledby="auth-title" className="mx-auto w-full max-w-[480px] rounded-2xl border border-line bg-surface p-6 shadow-[0_16px_50px_rgba(16,44,60,0.07)] sm:p-9">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-softink">
            {isRegister ? "Join EventHub" : "Welcome back"}
          </span>
          <h2 id="auth-title" className="mt-3 text-3xl font-bold tracking-[-0.04em]">
            {isRegister ? "Create your account" : "Log in to EventHub"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            {isRegister ? "Save the events you love and make your next plan." : "Your next great event is just around the corner."}
          </p>
          {!isRegister && <p className="mt-2 text-xs text-muted">Your session stays active while you browse in this tab.</p>}

          {!isRegister && demoAccounts.length > 0 && (
            <div role="note" className="mt-5 rounded-xl border border-line bg-alt p-4 text-sm">
              <p className="font-bold">Demo access only</p>
              <p className="mt-1 text-muted">Use either account to preview its role-specific dashboard through the mock API.</p>
              <div className="mt-3 space-y-2 text-muted">
                {demoAccounts.map((account) => (
                  <p key={account.email}>
                    <span className="font-semibold text-ink">{account.role === "admin" ? "Admin" : "User"}:</span>{" "}
                    <code>{account.email}</code> / <code>{account.password}</code>
                  </p>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {isRegister && <AuthField id="name" label="Full name" type="text" autoComplete="name" />}
            <AuthField id="email" label="Email address" type="email" autoComplete="email" />
            <AuthField id="password" label="Password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} minLength={8} />
            {isRegister && <AuthField id="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" minLength={8} />}

            {feedback && (
              <p role={feedback.type === "error" ? "alert" : "status"} className={`rounded-lg px-3.5 py-3 text-sm ${feedback.type === "error" ? "bg-red-50 text-red-700" : "bg-soft text-softink"}`}>
                {feedback.message}
              </p>
            )}

            <Button disabled={isSubmitting} className="w-full justify-center py-3">
              {isSubmitting ? "Please wait…" : isRegister ? "Create account" : "Log in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            {isRegister ? "Already have an account?" : "New to EventHub?"}{" "}
            <Link to={isRegister ? "/login" : "/register"} className="font-bold text-softink hover:underline">
              {isRegister ? "Log in" : "Create an account"}
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
