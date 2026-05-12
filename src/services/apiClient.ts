import {CapacitorHttp} from '@capacitor/core';
import {Preferences} from '@capacitor/preferences';

async function getBaseUrl(): Promise<string> {
  const { value } = await Preferences.get({ key: 'server_url' });
  const server = value || 'trackmaroc.com';
  return `http://${server}/api`;
}

export const apiClient = {
  async get(path: string, options: { params?: any } = {}) {
    const baseUrl = await getBaseUrl();
    const url = `${baseUrl}${path}`;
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
    const baseUrl = await getBaseUrl();
    const url = `${baseUrl}${path}`;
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
