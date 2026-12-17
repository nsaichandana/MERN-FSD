
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getCurrentUser,
  loginUser,
  logoutUser,
} from "../api/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  const refreshUser = async () => {
    try {
      const response = await getCurrentUser();
      const currentUser = response.user || response.data || response;

      setUser(currentUser);
      setStatus("authenticated");

      return currentUser;
    } catch (error) {
      setUser(null);
      setStatus("guest");
      return null;
    }
  };

  const login = async (credentials) => {
    const response = await loginUser(credentials);
    const loggedInUser = response.user || response.data || response;

    setUser(loggedInUser);
    setStatus("authenticated");

    return loggedInUser;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setStatus("guest");
    }
  };

  useEffect(() => {
    refreshUser();

    const handleUnauthorized = () => {
      setUser(null);
      setStatus("guest");
    };

    window.addEventListener("auth-unauthorized", handleUnauthorized);

    return () => {
      window.removeEventListener(
        "auth-unauthorized",
        handleUnauthorized
      );
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
