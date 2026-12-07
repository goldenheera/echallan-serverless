import api from './api';

export const paymentService = {
  simulatePayment: async ({ challanId, paymentMethod }) => {
    const { data } = await api.post('/payments/simulate', {
      challanId,
      paymentMethod,
    });
    return data;
  },

  getPayments: async (params = {}) => {
    const { data } = await api.get('/payments', { params });
    return data.data;
  },

  getPaymentById: async (id) => {
    const { data } = await api.get(`/payments/${encodeURIComponent(id)}`);
    return data.data;
  },

  getReceipt: async (id) => {
    const { data } = await api.get(`/payments/receipt/${encodeURIComponent(id)}`);
    return data.data;
  },
};
