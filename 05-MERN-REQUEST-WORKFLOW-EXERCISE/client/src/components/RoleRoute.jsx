import { useAuth } from "../context/AuthContext";
import NotAllowedPage from "../pages/NotAllowedPage";

const RoleRoute = ({ allowedRoles, children }) => {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <NotAllowedPage />;
  }

  return children;
};

export default RoleRoute;
