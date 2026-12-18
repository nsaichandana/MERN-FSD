import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

const DashboardPage = () => {
  const { user, loadUser, logout } = useAuth();
  const [reloadState, setReloadState] = useState("idle");
  const [banner, setBanner] = useState("");

  const handleReloadProfile = async () => {
    setReloadState("running");
    setBanner("");
    await loadUser();
    setReloadState("done");
    setBanner("Profile reloaded.");
  };

  return (
    <div className="container">
      <div className="card">
        <h1>
          {user.role === "ADMIN"
            ? "Bank Staff Admin Dashboard"
            : "Customer Loan Portal Dashboard"}
        </h1>
        {banner && <Message type="success" message={banner} />}
        <div className="detail-grid">
          <div className="detail-item">
            <span className="detail-label">Name</span>
            <span className="detail-value">{user.name}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Email</span>
            <span className="detail-value">{user.email}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Age</span>
            <span className="detail-value">{user.age}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Role</span>
            <span className="detail-value">{user.role}</span>
          </div>
        </div>
        <div className="action-bar">
          <Link to="/requests" className="btn btn-primary">
            Requests
          </Link>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReloadProfile}
            disabled={reloadState === "running"}
          >
            {reloadState === "running" ? "Reloading..." : "Reload profile"}
          </button>
          <button type="button" className="btn btn-danger" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
