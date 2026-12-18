import { useState, useEffect, useCallback } from "react";
import { Link, useParams, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import {
  fetchRequestById,
  updateDraftRequest,
  submitDraftRequest,
  discardDraftRequest,
  cancelPendingRequest,
  decidePendingRequest,
} from "../api/requestApi";
import { validateRequestForm, extractApiError } from "../utils/validators";
import StatusBadge from "../components/StatusBadge";
import ConfirmInline from "../components/ConfirmInline";
import Message from "../components/Message";
import Loading from "../components/Loading";

const RequestDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [loadErrorStatus, setLoadErrorStatus] = useState(null);

  const [mode, setMode] = useState("view");
  const [confirmAction, setConfirmAction] = useState(null);
  const [actionState, setActionState] = useState("idle");

  const [bannerType, setBannerType] = useState("success");
  const [bannerMsg, setBannerMsg] = useState(
    location.state?.flashMessage || ""
  );
  const [bannerErrors, setBannerErrors] = useState([]);

  const [editForm, setEditForm] = useState({
    loanType: "HOME",
    amount: "",
    tenureMonths: "",
    purpose: "",
  });
  const [remarks, setRemarks] = useState("");

  const fetchRequest = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    setLoadErrorStatus(null);
    try {
      const res = await fetchRequestById(id);
      const data = res.data.data;
      setRequest(data);
      setEditForm({
        loanType: data.loanType,
        amount: data.amount,
        tenureMonths: data.tenureMonths,
        purpose: data.purpose,
      });
    } catch (err) {
      const parsed = extractApiError(err);
      setLoadError(parsed.message);
      setLoadErrorStatus(parsed.status);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRequest();
  }, [fetchRequest]);

  useEffect(() => {
    if (location.state?.flashMessage) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);
  const handleActionError = async (err) => {
    const parsed = extractApiError(err);
    setBannerType("error");
    setBannerMsg(parsed.message);
    setBannerErrors(parsed.errors);
    setActionState("failed");
    setConfirmAction(null);

    if (parsed.status === 409) {
      setMode("view");
      await fetchRequest();
    } else if (parsed.status === 404) {
      setLoadError("Request not found");
      setLoadErrorStatus(404);
      setRequest(null);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setBannerMsg("");
    setBannerErrors([]);

    const validationErrors = validateRequestForm(editForm);
    if (validationErrors.length > 0) {
      setBannerType("error");
      setBannerMsg("Validation failed");
      setBannerErrors(validationErrors);
      return;
    }

    setActionState("running");
    try {
      const res = await updateDraftRequest(id, {
        loanType: editForm.loanType,
        amount: Number(editForm.amount),
        tenureMonths: Number(editForm.tenureMonths),
        purpose: editForm.purpose.trim(),
      });
      setBannerType("success");
      setBannerMsg(res.data.message);
      setActionState("done");
      setMode("view");
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleConfirmSubmit = async () => {
    setBannerMsg("");
    setBannerErrors([]);
    setActionState("running");
    try {
      const res = await submitDraftRequest(id);
      setBannerType("success");
      setBannerMsg(res.data.message);
      setActionState("done");
      setConfirmAction(null);
      setMode("view");
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleConfirmDiscard = async () => {
    setBannerMsg("");
    setBannerErrors([]);
    setActionState("running");
    try {
      await discardDraftRequest(id);
      setActionState("done");
      navigate("/requests", {
        replace: true,
        state: { flashMessage: "Draft discarded." },
      });
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleConfirmCancel = async () => {
    setBannerMsg("");
    setBannerErrors([]);
    setActionState("running");
    try {
      const res = await cancelPendingRequest(id);
      setBannerType("success");
      setBannerMsg(res.data.message);
      setActionState("done");
      setConfirmAction(null);
      setMode("view");
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  const startDecisionConfirm = (decisionType) => {
    setBannerMsg("");
    setBannerErrors([]);
    if (decisionType === "REJECTED" && !remarks.trim()) {
      setBannerType("error");
      setBannerMsg("Remarks are required when rejecting a request");
      return;
    }
    if (remarks.trim().length > 300) {
      setBannerType("error");
      setBannerMsg("Remarks cannot exceed 300 characters");
      return;
    }
    setConfirmAction(decisionType);
    setMode("confirming");
  };

  const handleConfirmDecision = async () => {
    setBannerMsg("");
    setBannerErrors([]);
    setActionState("running");
    try {
      const payload = { status: confirmAction };
      if (remarks.trim()) {
        payload.remarks = remarks.trim();
      }
      const res = await decidePendingRequest(id, payload);
      setBannerType("success");
      setBannerMsg(res.data.message);
      setActionState("done");
      setConfirmAction(null);
      setMode("view");
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };
  if (loading) {
    return (
      <div className="container">
        <Loading text="Loading request details..." />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="container narrow">
        <Message type="error" message={loadError} />
        {(loadErrorStatus === 404 ||
          loadErrorStatus === 400 ||
          loadErrorStatus === 403) && (
          <Link to="/requests" className="btn btn-primary">
            Back to Requests
          </Link>
        )}
      </div>
    );
  }

  if (!request) return null;

  const ownerId = request.user?._id || request.user;
  const isOwner = user && String(ownerId) === String(user._id);
  const isAdmin = user?.role === "ADMIN";
  const isRunning = actionState === "running";

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Loan Request Details</h1>
          <Link to="/requests" className="text-link">
            Back to Requests
          </Link>
        </div>
        <StatusBadge status={request.status} />
      </div>

      <Message type={bannerType} message={bannerMsg} errors={bannerErrors} />

      <div className="card">
        {mode === "edit" ? (
          <form onSubmit={handleSaveEdit} noValidate>
            <h2>Edit Draft</h2>
            <div className="form-group">
              <label htmlFor="editLoanType">Loan Type</label>
              <select
                id="editLoanType"
                value={editForm.loanType}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, loanType: e.target.value }))
                }
              >
                <option value="HOME">HOME</option>
                <option value="PERSONAL">PERSONAL</option>
                <option value="EDUCATION">EDUCATION</option>
                <option value="VEHICLE">VEHICLE</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="editAmount">Amount</label>
              <input
                id="editAmount"
                type="number"
                value={editForm.amount}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, amount: e.target.value }))
                }
              />
            </div>
            <div className="form-group">
              <label htmlFor="editTenure">Tenure in Months</label>
              <input
                id="editTenure"
                type="number"
                value={editForm.tenureMonths}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, tenureMonths: e.target.value }))
                }
              />
            </div>
            <div className="form-group">
              <label htmlFor="editPurpose">Purpose</label>
              <textarea
                id="editPurpose"
                rows={3}
                value={editForm.purpose}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, purpose: e.target.value }))
                }
              />
            </div>
            <div className="action-bar">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isRunning}
              >
                {isRunning ? "Saving..." : "Save changes"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={isRunning}
                onClick={() => {
                  setMode("view");
                  setBannerMsg("");
                  setBannerErrors([]);
                }}
              >
                Cancel edit
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="detail-grid">
              {request.user?.name && (
                <div className="detail-item">
                  <span className="detail-label">Requester</span>
                  <span className="detail-value">
                    {request.user.name} ({request.user.email})
                  </span>
                </div>
              )}
              <div className="detail-item">
                <span className="detail-label">Loan Type</span>
                <span className="detail-value">{request.loanType}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Amount</span>
                <span className="detail-value">
                  {Number(request.amount).toLocaleString()}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Tenure</span>
                <span className="detail-value">
                  {request.tenureMonths} months
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Status</span>
                <span className="detail-value">
                  <StatusBadge status={request.status} />
                </span>
              </div>
              <div className="detail-item full-span">
                <span className="detail-label">Purpose</span>
                <span className="detail-value">{request.purpose}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Created At</span>
                <span className="detail-value">
                  {new Date(request.createdAt).toLocaleString()}
                </span>
              </div>
              {request.submittedAt && (
                <div className="detail-item">
                  <span className="detail-label">Submitted At</span>
                  <span className="detail-value">
                    {new Date(request.submittedAt).toLocaleString()}
                  </span>
                </div>
              )}
              {request.reviewedBy && (
                <div className="detail-item">
                  <span className="detail-label">Reviewed By</span>
                  <span className="detail-value">
                    {request.reviewedBy.name || request.reviewedBy}
                  </span>
                </div>
              )}
              {request.reviewedAt && (
                <div className="detail-item">
                  <span className="detail-label">Reviewed At</span>
                  <span className="detail-value">
                    {new Date(request.reviewedAt).toLocaleString()}
                  </span>
                </div>
              )}
              {request.remarks && (
                <div className="detail-item full-span">
                  <span className="detail-label">Remarks</span>
                  <span className="detail-value">{request.remarks}</span>
                </div>
              )}
            </div>
            {isOwner && request.status === "DRAFT" && (
              <div className="action-section">
                {mode === "confirming" && confirmAction === "SUBMIT" ? (
                  <ConfirmInline
                    prompt="After submitting you cannot edit. Are you sure?"
                    onConfirm={handleConfirmSubmit}
                    onCancel={() => {
                      setMode("view");
                      setConfirmAction(null);
                    }}
                    disabled={isRunning}
                  />
                ) : mode === "confirming" && confirmAction === "DISCARD" ? (
                  <ConfirmInline
                    prompt="Discard this draft permanently? Are you sure?"
                    onConfirm={handleConfirmDiscard}
                    onCancel={() => {
                      setMode("view");
                      setConfirmAction(null);
                    }}
                    disabled={isRunning}
                    danger
                  />
                ) : (
                  <div className="action-bar">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={isRunning}
                      onClick={() => {
                        setBannerMsg("");
                        setBannerErrors([]);
                        setEditForm({
                          loanType: request.loanType,
                          amount: request.amount,
                          tenureMonths: request.tenureMonths,
                          purpose: request.purpose,
                        });
                        setMode("edit");
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={isRunning}
                      onClick={() => {
                        setBannerMsg("");
                        setConfirmAction("SUBMIT");
                        setMode("confirming");
                      }}
                    >
                      Submit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={isRunning}
                      onClick={() => {
                        setBannerMsg("");
                        setConfirmAction("DISCARD");
                        setMode("confirming");
                      }}
                    >
                      Discard
                    </button>
                  </div>
                )}
              </div>
            )}

            {isOwner && request.status === "PENDING" && (
              <div className="action-section">
                {mode === "confirming" && confirmAction === "CANCEL" ? (
                  <ConfirmInline
                    prompt="Cancel this submitted request? Are you sure?"
                    onConfirm={handleConfirmCancel}
                    onCancel={() => {
                      setMode("view");
                      setConfirmAction(null);
                    }}
                    disabled={isRunning}
                    danger
                  />
                ) : (
                  <div className="action-bar">
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={isRunning}
                      onClick={() => {
                        setBannerMsg("");
                        setConfirmAction("CANCEL");
                        setMode("confirming");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}

            {isAdmin && request.status === "PENDING" && (
              <div className="action-section">
                <div className="form-group">
                  <label htmlFor="remarks">
                    Remarks (optional for Approve, required for Reject — max 300 chars)
                  </label>
                  <textarea
                    id="remarks"
                    rows={3}
                    maxLength={300}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    disabled={isRunning || mode === "confirming"}
                  />
                </div>
                {mode === "confirming" &&
                (confirmAction === "APPROVED" || confirmAction === "REJECTED") ? (
                  <ConfirmInline
                    prompt={
                      confirmAction === "APPROVED"
                        ? "Approve this loan request? Are you sure?"
                        : "Reject this loan request? Are you sure?"
                    }
                    onConfirm={handleConfirmDecision}
                    onCancel={() => {
                      setMode("view");
                      setConfirmAction(null);
                    }}
                    disabled={isRunning}
                    danger={confirmAction === "REJECTED"}
                  />
                ) : (
                  <div className="action-bar">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={isRunning}
                      onClick={() => startDecisionConfirm("APPROVED")}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={isRunning}
                      onClick={() => startDecisionConfirm("REJECTED")}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default RequestDetailPage;
