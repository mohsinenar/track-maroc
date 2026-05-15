import {Preferences} from '@capacitor/preferences';
import {apiClient} from './apiClient';
import { th } from 'date-fns/locale';

const AUTH_TOKEN_KEY = 'auth_token';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user_api_hash?: string;
}

export const authService = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      //await this.saveToken('$2y$10$BkGxgCUYqFTt.gBKZxcxcONJINFceu5R.bePpoTH9hrXMxhtI3azO');
      const data = await apiClient.post('/login', credentials);
      if (data.user_api_hash) {
        await this.saveToken(data.user_api_hash);
        await this.setEmail(credentials.email);
        return { token: data.user_api_hash };
      } else if (data.token) {
        await this.saveToken(data.token);
        await this.setEmail(credentials.email);
        return { token: data.token };
      } else {
        throw new Error(data.message || 'No authentication token in response');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  },

  async getEmail(): Promise<string | null> {
    const { value } = await Preferences.get({ key: 'user_email' });
    return value || null;
  },
  async setEmail(email: string): Promise<void> {
    await Preferences.set({
      key: 'user_email',
      value: email,
    });
  },

  async saveToken(token: string): Promise<void> {
    await Preferences.set({
      key: AUTH_TOKEN_KEY,
      value: token,
    });
  },

  async getToken(): Promise<string | null> {
    const { value } = await Preferences.get({ key: AUTH_TOKEN_KEY });
    return value || null;
  },

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return !!token;
  },

  async logout(): Promise<void> {
    await Preferences.remove({ key: AUTH_TOKEN_KEY });
  },

  async getServerUrl(): Promise<string | null> {
    const { value } = await Preferences.get({ key: 'server_url' });
    return value || null;
  },

  async setServerUrl(url: string): Promise<void> {
    await Preferences.set({
      key: 'server_url',
      value: url,
    });
  }
};