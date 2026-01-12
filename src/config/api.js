const BASE_URL = "https://api.recruitedgeai.com/api/v1";

const API_BASE_URL = `${BASE_URL}/api`;
const FRONTEND_BASE_URL = `${BASE_URL}/front-end`;

const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${BASE_URL}/auth/login`,
    FORGOT_PASSWORD: `${API_BASE_URL}/auth/forgot-password`,
    CHANGE_PASSWORD: `${BASE_URL}/auth/change-password`,
    LOGOUT: `${BASE_URL}/auth/logout`,
    HOME: `${FRONTEND_BASE_URL}/home`,
    RESET_PASSWORD: `${API_BASE_URL}/auth/change-password`,
    DASHBOARD: `${API_BASE_URL}/dashboard-stats`,
  },

  RESUME: {
    UPDATE_RESUME: `${BASE_URL}/resume/upload-resume`,
    GET_SUMMARY: `${BASE_URL}/profile/ai-summary`,
  },

  RESUME_HR: {
    FILTER_CANDIDATES: `${BASE_URL}/hr//search/prompt`,
  },
};

export default API_ENDPOINTS;
