import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { createDraftRequest } from "../api/requestApi";
import { validateRequestForm, extractApiError } from "../utils/validators";
import Message from "../components/Message";

const RequestNewPage = () => {
  const [form, setForm] = useState({
    loanType: "HOME",
    amount: "",
    tenureMonths: "",
    purpose: "",
  });
  const [actionState, setActionState] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [errors, setErrors] = useState([]);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setErrors([]);

    const validationErrors = validateRequestForm(form);
    if (validationErrors.length > 0) {
      setErrorMsg("Validation failed");
      setErrors(validationErrors);
      return;
    }

    setActionState("running");
    try {
      const res = await createDraftRequest({
        loanType: form.loanType,
        amount: Number(form.amount),
        tenureMonths: Number(form.tenureMonths),
        purpose: form.purpose.trim(),
      });
      setActionState("done");
      const created = res.data.data;
      navigate(`/requests/${created._id}`, {
        replace: true,
        state: {
          flashMessage: "Draft saved. Submit it when you are ready.",
        },
      });
    } catch (err) {
      const parsed = extractApiError(err);
      setErrorMsg(parsed.message);
      setErrors(parsed.errors);
      setActionState("failed");
    }
  };

  return (
    <div className="container narrow">
      <div className="page-header">
        <h1>New Loan Request</h1>
        <Link to="/requests" className="text-link">
          Back to Requests
        </Link>
      </div>
      <div className="card">
        <Message type="error" message={errorMsg} errors={errors} />
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="loanType">Loan Type</label>
            <select
              id="loanType"
              name="loanType"
              value={form.loanType}
              onChange={handleChange}
            >
              <option value="HOME">HOME</option>
              <option value="PERSONAL">PERSONAL</option>
              <option value="EDUCATION">EDUCATION</option>
              <option value="VEHICLE">VEHICLE</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="amount">Amount (10,000 – 10,000,000)</label>
            <input
              id="amount"
              name="amount"
              type="number"
              value={form.amount}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="tenureMonths">Tenure in Months (6 – 360)</label>
            <input
              id="tenureMonths"
              name="tenureMonths"
              type="number"
              value={form.tenureMonths}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="purpose">Purpose (10 – 200 characters)</label>
            <textarea
              id="purpose"
              name="purpose"
              rows={3}
              value={form.purpose}
              onChange={handleChange}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary full-width"
            disabled={actionState === "running"}
          >
            {actionState === "running" ? "Saving..." : "Save as draft"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RequestNewPage;
