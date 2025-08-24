import axios from "axios";

const API_BASE = "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE,
});

// Add token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const fetchCampaigns = async (filters = {}) => {
  const params = {};
  if (filters.category) params.category = filters.category;
  if (filters.status) params.status = filters.status;
  const response = await api.get(`/campaigns`, { params });
  return response.data;
};

export const fetchCampaignById = async (id) => {
  const response = await api.get(`/campaigns/${id}`);
  return response.data;
};

export const createCampaign = async (campaignData) => {
  const response = await api.post(`/campaigns`, campaignData);
  return response.data;
};

export const fetchDonations = async (campaignId) => {
  const response = await api.get(`/campaigns/${campaignId}/donations`);
  return response.data;
};

export const makeDonation = async (campaignId, donationData) => {
  const response = await api.post(`/campaigns/${campaignId}/donations`, donationData);
  return response.data;
};

export const fetchAllDonations = async () => {
  const response = await api.get(`/donations`);
  return response.data;
};

export const updateCampaign = async (id, newAmount, creatorId, password) => {
  const response = await api.put(
    `/campaigns/${id}?creatorId=${creatorId}&password=${password}`,
    { currentAmount: newAmount }
  );
  return response.data;
};

export const deleteCampaign = async (id, creatorId, password) => {
  const response = await api.delete(
    `/campaigns/${id}?creatorId=${creatorId}&password=${password}`
  );
  return response.data;
};

export const authAPI = {
  getUserInfo: () => api.get('/auth/user'),
};