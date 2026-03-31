import client from './client'

const ticketApi = {
  create:           (data)           => client.post('/tickets/', data).then((r) => r.data),
  getMine:          ()               => client.get('/tickets/my').then((r) => r.data),
  getAll:           (status)         => client.get('/tickets/', { params: status ? { status } : {} }).then((r) => r.data),
  getById:          (id)             => client.get(`/tickets/${id}`).then((r) => r.data),
  assign:           (id, engineerId) => client.put(`/tickets/${id}/assign`, { engineer_id: engineerId }).then((r) => r.data),
  resolve:          (id, notes)      => client.put(`/tickets/${id}/resolve`, { notes }).then((r) => r.data),
  getEngineerTasks: ()               => client.get('/engineer/tickets').then((r) => r.data),
}

export default ticketApi
