import api from './api';

export const diagnosticService = {
  async getStatus() {
    const { data } = await api.get('/diagnostic/status');
    return data.data;
  },

  async startDiagnostic(subjectName: string) {
    const { data } = await api.post('/diagnostic/start', { subjectName });
    return data.data;
  },

  async markDone(subjectName: string) {
    const { data } = await api.post('/diagnostic/mark-done', { subjectName });
    return data.data;
  }
};
