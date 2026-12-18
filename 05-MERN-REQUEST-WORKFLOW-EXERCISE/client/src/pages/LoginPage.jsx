import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { loginUser } from "../api/authApi";
import { useAuth } from "../context/AuthContext";
import { extractApiError } from "../utils/validators";
import Message from "../components/Message";

const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const { setUser, sessionMessage, setSessionMessage } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSessionMessage("");

    if (!form.email.trim() || !form.password) {
      setErrorMsg("Email and password are required");
      return;
    }

    setStatus("running");
    try {
      const res = await loginUser({
        email: form.email.trim(),
        password: form.password,
      });
      setUser(res.data.data);
      setStatus("done");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const parsed = extractApiError(err);
      setErrorMsg(parsed.message);
      setStatus("failed");
    }
  };

  return (
    <div className="container narrow">
      <div className="card">
        <h1>Login</h1>
        {sessionMessage && <Message type="error" message={sessionMessage} />}
        <Message type="error" message={errorMsg} />
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary full-width"
            disabled={status === "running"}
          >
            {status === "running" ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="auth-switch">
          Need an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
