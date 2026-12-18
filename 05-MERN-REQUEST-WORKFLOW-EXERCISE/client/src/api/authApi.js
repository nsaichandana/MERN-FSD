import axiosClient from "./axiosClient";

export const registerUser = (payload) =>
  axiosClient.post("/auth/register", payload);

export const loginUser = (payload) =>
  axiosClient.post("/auth/login", payload);

export const logoutUser = () =>
  axiosClient.post("/auth/logout");

export const getProfile = () =>
  axiosClient.get("/auth/me");
