import api from './api';

export const challanService = {
  getCatalog: async () => {
    const { data } = await api.get('/challans/catalog');
    return data;
  },

  searchByVehicle: async (vehicleNumber) => {
    const { data } = await api.get(
      `/challans/vehicle/${encodeURIComponent(vehicleNumber.trim())}`
    );
    return data.data;
  },

  getChallans: async (params = {}) => {
    const { data } = await api.get('/challans', { params });
    return data.data;
  },

  getChallanById: async (id) => {
    const { data } = await api.get(`/challans/${encodeURIComponent(id)}`);
    return data.data;
  },

  createChallan: async (payload) => {
    const { data } = await api.post('/challans', payload);
    return data;
  },

  updateChallan: async (id, payload) => {
    const { data } = await api.put(`/challans/${encodeURIComponent(id)}`, payload);
    return data;
  },

  updateChallanStatus: async (id, payload) => {
    const { data } = await api.patch(`/challans/${encodeURIComponent(id)}/status`, payload);
    return data;
  },

  getCitizenDashboard: async () => {
    const { data } = await api.get('/dashboard/citizen');
    return data.data;
  },

  getPoliceDashboard: async () => {
    const { data } = await api.get('/dashboard/police');
    return data.data;
  },

  getAdminDashboard: async () => {
    const { data } = await api.get('/dashboard/admin');
    return data.data;
  },

  searchCitizens: async (query = '') => {
    const { data } = await api.get('/users/search/citizens', {
      params: { q: query },
    });
    return data.data;
  },

  getUsers: async (params = {}) => {
    const { data } = await api.get('/users', { params });
    return data.data;
  },

  createPrivilegedUser: async (payload) => {
    const { data } = await api.post('/users', payload);
    return data;
  },

  updateUserStatus: async (id, isActive) => {
    const { data } = await api.patch(`/users/${id}/status`, { isActive });
    return data;
  },

  getAuditLogs: async (params = {}) => {
    const { data } = await api.get('/audit-logs', { params });
    return data.data;
  },
};
