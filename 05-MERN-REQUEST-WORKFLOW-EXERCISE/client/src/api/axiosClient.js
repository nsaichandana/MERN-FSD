import axios from "axios";

const axiosClient = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

export const setupInterceptors = (onUnauthorized) => {
  axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        const requestUrl = error.config?.url || "";
        if (
          !requestUrl.includes("/auth/login") &&
          !requestUrl.includes("/auth/me")
        ) {
          onUnauthorized(
            error.response.data?.message || "Session expired, please login again"
          );
        }
      }
      return Promise.reject(error);
    }
  );
};

export default axiosClient;
