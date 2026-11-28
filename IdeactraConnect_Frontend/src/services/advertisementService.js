import api from "./api";

// Get all advertisements
export const getAdvertisements = async () => {
  const response = await api.get("/ads");
  return response.data;
};

// Get advertisement by ID
export const getAdvertisementById = async (id) => {
  const response = await api.get(`/ads/${id}`);
  return response.data;
};

// Create advertisement
export const createAdvertisement = async (data) => {
  const response = await api.post("/ads", data);
  return response.data;
};

// Update advertisement
export const updateAdvertisement = async (id, data) => {
  const response = await api.put(`/ads/${id}`, data);
  return response.data;
};

// Delete advertisement
export const deleteAdvertisement = async (id) => {
  await api.delete(`/ads/${id}`);
};