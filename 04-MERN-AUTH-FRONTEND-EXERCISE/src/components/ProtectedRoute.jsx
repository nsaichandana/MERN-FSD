
import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { status } = useAuth();

  if (status === "loading") {
    return <p>Checking authentication...</p>;
  }

  if (status === "guest") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
