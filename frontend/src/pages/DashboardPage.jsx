import AdminDashboard from "../components/admin/AdminDashboard.jsx";
import UserDashboard from "../components/user/UserDashboard.jsx";

export default function DashboardPage({ user, onSignOut }) {
  if (user?.role === "admin") return <AdminDashboard user={user} onSignOut={onSignOut} />;
  if (user?.role === "user") return <UserDashboard user={user} onSignOut={onSignOut} />;

  return (
    <main className="grid min-h-screen place-items-center bg-alt px-5 py-12">
      <section className="w-full max-w-lg rounded-2xl border border-line bg-surface p-8 text-center shadow-[0_16px_50px_rgba(16,44,60,0.07)]">
        <h1 className="text-2xl font-bold">Dashboard access is not available</h1>
        <p className="mt-3 leading-6 text-muted">
          This page will show the user or admin dashboard after authentication provides your account role.
        </p>
      </section>
    </main>
  );
}
