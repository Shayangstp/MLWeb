import { api } from './api';
import type { AuthResponse, AuthUser } from '../types/auth';

export async function register(payload: { username: string; password: string }) {
  const { data } = await api.post<AuthResponse>('/auth/register', payload);
  return data;
}

export async function login(payload: { username: string; password: string }) {
  const { data } = await api.post<AuthResponse>('/auth/login', payload);
  return data;
}

export async function getMe() {
  const { data } = await api.get<AuthUser>('/auth/me');
  return data;
}
