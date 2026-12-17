import {
  createContext,
  useContext,
  useEffect,
  useRef,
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
  const [sessionMessage, setSessionMessage] = useState("");
  const statusRef = useRef("loading");

  const updateStatus = (nextStatus) => {
    statusRef.current = nextStatus;
    setStatus(nextStatus);
  };

  const refreshUser = async () => {
    const wasAuthenticated = statusRef.current === "authenticated";
    try {
      const response = await getCurrentUser();
      const currentUser = response.user || response.data || response;

      setUser(currentUser);
      updateStatus("authenticated");
      setSessionMessage("");

      return currentUser;
    } catch {
      if (wasAuthenticated) {
        setSessionMessage("Session expired, please login again");
      }
      setUser(null);
      updateStatus("guest");
      return null;
    }
  };

  const login = async (credentials) => {
    const response = await loginUser(credentials);
    const loggedInUser = response.user || response.data || response;

    setUser(loggedInUser);
    updateStatus("authenticated");
    setSessionMessage("");

    return loggedInUser;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      updateStatus("guest");
      setSessionMessage("");
    }
  };

  const clearSessionMessage = () => {
    setSessionMessage("");
  };

  useEffect(() => {
    refreshUser();

    const handleUnauthorized = () => {
      if (statusRef.current === "authenticated") {
        setSessionMessage("Session expired, please login again");
      }
      setUser(null);
      updateStatus("guest");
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
        sessionMessage,
        clearSessionMessage,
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
