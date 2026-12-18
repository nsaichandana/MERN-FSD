import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { getProfile, logoutUser } from "../api/authApi";
import { setupInterceptors } from "../api/axiosClient";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionMessage, setSessionMessage] = useState("");
  const navigate = useNavigate();

  const handleUnauthorized = useCallback(
    (msg) => {
      setUser(null);
      setSessionMessage(msg || "Session expired, please login again");
      navigate("/login", { replace: true });
    },
    [navigate]
  );

  useEffect(() => {
    setupInterceptors(handleUnauthorized);
  }, [handleUnauthorized]);

  const loadUser = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getProfile();
      setUser(res.data.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Ignore logout network errors
    } finally {
      setUser(null);
      setSessionMessage("");
      navigate("/login", { replace: true });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        loadUser,
        logout,
        sessionMessage,
        setSessionMessage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
