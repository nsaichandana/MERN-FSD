
import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";

function PublicOnlyRoute({ children }) {
  const { user, status } = useAuth();

  if (status === "loading") {
    return <p>Checking authentication...</p>;
  }

  if (status === "authenticated" && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default PublicOnlyRoute;
