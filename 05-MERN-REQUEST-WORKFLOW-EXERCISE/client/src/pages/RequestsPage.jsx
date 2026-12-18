import { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { fetchMyRequests, fetchAllRequests } from "../api/requestApi";
import { extractApiError } from "../utils/validators";
import StatusBadge from "../components/StatusBadge";
import Message from "../components/Message";
import Loading from "../components/Loading";

const USER_STATUSES = ["ALL", "DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];
const ADMIN_STATUSES = ["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];

const RequestsPage = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [flashMessage, setFlashMessage] = useState(
    location.state?.flashMessage || ""
  );

  const isAdmin = user?.role === "ADMIN";
  const filterOptions = isAdmin ? ADMIN_STATUSES : USER_STATUSES;

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = isAdmin
        ? await fetchAllRequests()
        : await fetchMyRequests();
      setRequests(res.data.data || []);
    } catch (err) {
      const parsed = extractApiError(err);
      setError(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    if (location.state?.flashMessage) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const filteredRequests =
    statusFilter === "ALL"
      ? requests
      : requests.filter((req) => req.status === statusFilter);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>{isAdmin ? "All Loan Requests" : "My Loan Requests"}</h1>
          <Link to="/dashboard" className="text-link">
            Back to Dashboard
          </Link>
        </div>
        <div className="header-actions">
          {!isAdmin && (
            <Link to="/requests/new" className="btn btn-primary">
              New request
            </Link>
          )}
          <button type="button" className="btn btn-secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {flashMessage && <Message type="success" message={flashMessage} />}
      {error && <Message type="error" message={error} />}

      <div className="filter-bar">
        <label htmlFor="statusFilter">Filter by status:</label>
        <select
          id="statusFilter"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setFlashMessage("");
          }}
        >
          {filterOptions.map((st) => (
            <option key={st} value={st}>
              {st === "ALL" ? "All" : st}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loading text="Loading requests..." />
      ) : filteredRequests.length === 0 ? (
        <div className="card empty-state">No requests yet.</div>
      ) : (
        <div className="table-wrapper">
          <table className="requests-table">
            <thead>
              <tr>
                {isAdmin && <th>Requester</th>}
                {isAdmin && <th>Email</th>}
                <th>Loan Type</th>
                <th>Amount</th>
                <th>Tenure</th>
                <th>Status</th>
                <th>Created Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((req) => (
                <tr
                  key={req._id}
                  onClick={() => navigate(`/requests/${req._id}`)}
                  className="clickable-row"
                >
                  {isAdmin && <td>{req.user?.name || "—"}</td>}
                  {isAdmin && <td>{req.user?.email || "—"}</td>}
                  <td>{req.loanType}</td>
                  <td>{Number(req.amount).toLocaleString()}</td>
                  <td>{req.tenureMonths} months</td>
                  <td>
                    <StatusBadge status={req.status} />
                  </td>
                  <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RequestsPage;
