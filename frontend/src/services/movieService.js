import api from '../services/api';

export const getShows = async () => {
  const resp = await api.get('/shows');
  return resp.data;
};

