import axios from "axios";

const axiosClient = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject({
        ...error,
        response: { data: { message: "Cannot reach the server" } },
      });
    }

    if (error.response.status === 401) {
      window.dispatchEvent(new Event("auth-unauthorized"));
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
