import client from './client';

const networkApi = {
  getAll:   (status)  => client.get('/network/', { params: status ? { status } : {} }).then((r) => r.data),
  getById:  (id)      => client.get(`/network/${id}`).then((r) => r.data),
  create:   (data)    => client.post('/network/', data).then((r) => r.data),
  update:   (id, data)=> client.put(`/network/${id}`, data).then((r) => r.data),
  delete:   (id)      => client.delete(`/network/${id}`).then((r) => r.data),
};

export default networkApi;
