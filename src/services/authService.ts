import { Preferences } from '@capacitor/preferences';
import axiosClient from './axiosClient';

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
      const response = await axiosClient.post('/login', credentials);
      const data = response.data;
      if (data.user_api_hash) {
        await this.saveToken(data.user_api_hash);
        return { token: data.user_api_hash };
      } else if (data.token) {
        await this.saveToken(data.token);
        return { token: data.token };
      } else {
        throw new Error('No authentication token in response');
      }
    } catch (error: any) {
        console.error('Login error:', error);
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  },

  async saveToken(token: string): Promise<void> {
    await Preferences.set({
      key: AUTH_TOKEN_KEY,
      value: token,
    });
  },

  async getToken(): Promise<string | null> {
    const { value } = await Preferences.get({ key: AUTH_TOKEN_KEY });
    return value;
  },

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return !!token;
  },

  async logout(): Promise<void> {
    await Preferences.remove({ key: AUTH_TOKEN_KEY });
  }
};