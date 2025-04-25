import { CapacitorHttp } from '@capacitor/core';

const BASE_URL = 'http://trackmaroc.com/api';

export const apiClient = {
  async get(path: string, options: { params?: any } = {}) {
    const url = `${BASE_URL}${path}`;
    const response = await CapacitorHttp.get({
      url,
      params: options.params || {},
      headers: {
        'Accept': 'application/json',
      },
    });
    return response.data;
  },

  async post(path: string, data: any) {
    const url = `${BASE_URL}${path}`;
    const response = await CapacitorHttp.post({
      url,
      data,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  }
};
