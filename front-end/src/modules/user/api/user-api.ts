import axios from 'axios';

const USER_API = import.meta.env.VITE_API_BASE_URL?.replace(/[%#]$/, '') || 'http://localhost:5500/api/v1/user';

const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
  },
});

export const doRegister = (userData: unknown) => {
  return axios.post(`${USER_API}/register`, userData);
};

export const doLogin = (userData: unknown) => {
  return axios.post(`${USER_API}/login`, userData);
};

export const getProfile = () => {
  return axios.get(`${USER_API}/profile`, getAuthHeaders());
};

export const getUserStats = () => {
  return axios.get(`${USER_API}/stats`, getAuthHeaders());
};

export const getUserAttempts = () => {
  return axios.get(`${USER_API}/attempts`, getAuthHeaders());
};

export const getLeaderboard = (limit = 10) => {
  return axios.get(`${USER_API}/leaderboard?limit=${limit}`, getAuthHeaders());
};

export const toggleBookmark = (quizId: string) => {
  return axios.post(`${USER_API}/bookmark/${quizId}`, {}, getAuthHeaders());
};

export const getBookmarks = () => {
  return axios.get(`${USER_API}/bookmarks`, getAuthHeaders());
};