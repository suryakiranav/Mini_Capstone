import client from './client';

const adminApi = {
  getReports:   () => client.get('/admin/reports').then((r) => r.data),
  getEngineers: () => client.get('/admin/engineers').then((r) => r.data),
};

export default adminApi;
