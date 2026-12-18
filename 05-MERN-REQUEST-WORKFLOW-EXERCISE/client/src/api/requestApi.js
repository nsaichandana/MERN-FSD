import axiosClient from "./axiosClient";

export const createDraftRequest = (payload) =>
  axiosClient.post("/requests", payload);

export const fetchMyRequests = () =>
  axiosClient.get("/requests/my");

export const fetchAllRequests = () =>
  axiosClient.get("/requests");

export const fetchRequestById = (id) =>
  axiosClient.get(`/requests/${id}`);

export const updateDraftRequest = (id, payload) =>
  axiosClient.patch(`/requests/${id}`, payload);

export const submitDraftRequest = (id) =>
  axiosClient.patch(`/requests/${id}/submit`);

export const discardDraftRequest = (id) =>
  axiosClient.delete(`/requests/${id}`);

export const cancelPendingRequest = (id) =>
  axiosClient.patch(`/requests/${id}/cancel`);

export const decidePendingRequest = (id, payload) =>
  axiosClient.patch(`/requests/${id}/status`, payload);
