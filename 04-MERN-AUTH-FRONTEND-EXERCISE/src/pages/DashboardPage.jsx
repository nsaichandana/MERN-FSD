import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function DashboardPage() {
  const { user, logout, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleRefresh = async () => {
    try {
      setLoading(true);
      setMessage("");
      await refreshUser();
      setMessage("Profile refreshed successfully.");
    } catch {
      setMessage("Unable to refresh profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      await logout();
    } catch {
      setMessage("Logout failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <p>Loading profile...</p>;
  }

  const role = user.role || "USER";

  return (
    <main className="dashboard-container">
      <section className="dashboard-card">
        <h1>
          {role === "ADMIN" ? "Admin Dashboard" : "Customer Dashboard"}
        </h1>

        <h2>Welcome, {user.name}!</h2>

        <div className="profile-details">
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Age:</strong> {user.age}</p>
          <p><strong>Role:</strong> {role}</p>
        </div>

        {message && <p>{message}</p>}

        <button onClick={handleRefresh} disabled={loading}>
          {loading ? "Please wait..." : "Reload Profile"}
        </button>

        <button onClick={handleLogout} disabled={loading}>
          Logout
        </button>
      </section>
    </main>
  );
}

export default DashboardPage;
