import axios from 'axios';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// ==================== ADMIN API ====================

export const adminAPI = {
  /**
   * Login with backend persistence
   */
  async login(username: string, password: string) {
    try {
      const response = await api.post('/api/admin/login', { username, password });
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  /**
   * Create new admin (super admin only)
   */
  async createAdmin(adminId: string, username: string, password: string, permissions?: any) {
    try {
      const response = await api.post('/api/admin/create', {
        adminId,
        username,
        password,
        permissions
      });
      return response.data;
    } catch (error) {
      console.error('Create admin error:', error);
      throw error;
    }
  },

  /**
   * Get all admins
   */
  async getAllAdmins() {
    try {
      const response = await api.get('/api/admin/list');
      return response.data;
    } catch (error) {
      console.error('Get admins error:', error);
      throw error;
    }
  }
};

// ==================== VISITOR API ====================

export const visitorAPI = {
  /**
   * Record a visitor
   */
  async recordVisit(visitData: {
    ip?: string;
    country?: string;
    city?: string;
    page?: string;
    userAgent?: string;
    referrer?: string;
    language?: string;
  }) {
    try {
      const response = await api.post('/api/visitor/record', {
        ip: visitData.ip || 'Unknown',
        country: visitData.country || 'Unknown',
        city: visitData.city || 'Unknown',
        page: visitData.page || window.location.pathname,
        userAgent: visitData.userAgent || navigator.userAgent.substring(0, 100),
        referrer: visitData.referrer || document.referrer || 'Direct',
        language: visitData.language || navigator.language
      });
      return response.data;
    } catch (error) {
      console.error('Record visit error:', error);
      // Fail silently - don't break the app if tracking fails
      return null;
    }
  },

  /**
   * Get all visits
   */
  async getAllVisits() {
    try {
      const response = await api.get('/api/visitor/all');
      return response.data;
    } catch (error) {
      console.error('Get visits error:', error);
      return [];
    }
  },

  /**
   * Get today's visitor count
   */
  async getTodayVisitors() {
    try {
      const response = await api.get('/api/visitor/today');
      return response.data;
    } catch (error) {
      console.error('Get today visitors error:', error);
      return { todayVisits: 0 };
    }
  },

  /**
   * Get visitor statistics
   */
  async getStats() {
    try {
      const response = await api.get('/api/visitor/stats');
      return response.data;
    } catch (error) {
      console.error('Get stats error:', error);
      return { totalVisits: 0, uniqueCountries: 0 };
    }
  }
};

/**
 * Health check
 */
export async function checkBackendHealth() {
  try {
    const response = await api.get('/api/health');
    return response.data;
  } catch (error) {
    console.error('Backend health check failed:', error);
    return null;
  }
}

export default api;
