import axios from 'axios';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 10000 });
api.interceptors.response.use((response) => response, (error) => {
  const message = error.response?.data?.message;
  return Promise.reject(new Error(Array.isArray(message) ? message.join(', ') : message || 'Не удалось связаться с сервером'));
});
export type DirectoryType = 'organizations' | 'departments' | 'positions';
export interface DirectoryRecord { id: number; name: string; comment?: string | null; organization_id?: number; parent_id?: number | null; deleted_at?: string | null }
export const directoryApi = {
  list: async (type: DirectoryType, includeDeleted = false) => (await api.get<DirectoryRecord[]>(`/${type}`, { params: includeDeleted ? { includeDeleted: 'true' } : undefined })).data,
  create: async (type: DirectoryType, payload: Partial<DirectoryRecord>) => (await api.post(`/${type}`, payload)).data,
  update: async (type: DirectoryType, id: number, payload: Partial<DirectoryRecord>) => (await api.patch(`/${type}/${id}`, payload)).data,
  remove: async (type: DirectoryType, id: number) => (await api.delete(`/${type}/${id}`)).data,
};
