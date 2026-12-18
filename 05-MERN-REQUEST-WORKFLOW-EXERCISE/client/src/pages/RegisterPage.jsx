import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { registerUser } from "../api/authApi";
import { useAuth } from "../context/AuthContext";
import { validateRegisterForm, extractApiError } from "../utils/validators";
import Message from "../components/Message";

const RegisterPage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
  });
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [errors, setErrors] = useState([]);
  const { setUser, setSessionMessage } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setErrors([]);

    const validationErrors = validateRegisterForm(form);
    if (validationErrors.length > 0) {
      setErrorMsg("Validation failed");
      setErrors(validationErrors);
      return;
    }

    setStatus("running");
    try {
      const res = await registerUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: Number(form.age),
      });
      setUser(res.data.data);
      setSessionMessage("");
      setStatus("done");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const parsed = extractApiError(err);
      setErrorMsg(parsed.message);
      setErrors(parsed.errors);
      setStatus("failed");
    }
  };

  return (
    <div className="container narrow">
      <div className="card">
        <h1>Create Account</h1>
        <Message type="error" message={errorMsg} errors={errors} />
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
            />
          </div>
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
          <div className="form-group">
            <label htmlFor="age">Age</label>
            <input
              id="age"
              name="age"
              type="number"
              value={form.age}
              onChange={handleChange}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary full-width"
            disabled={status === "running"}
          >
            {status === "running" ? "Registering..." : "Register"}
          </button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
