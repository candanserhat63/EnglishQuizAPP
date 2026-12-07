import axios, { AxiosError, AxiosResponse } from 'axios';

import { API_BASE_URL } from '../config';
import type { ApiEnvelope } from './types';

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

let authToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

/** Called when an authenticated request gets 401 (expired / revoked session). */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Authorization: Bearer <token>
api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiEnvelope<unknown>>) => {
    const status = error.response?.status;
    const sentToken = Boolean(error.config?.headers?.Authorization);
    if (status === 401 && sentToken && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(toApiError(error));
  },
);

function toApiError(error: AxiosError<ApiEnvelope<unknown>>): ApiError {
  if (error.response) {
    const message = error.response.data?.message ?? `Sunucu hatası (${error.response.status}).`;
    return new ApiError(message, error.response.status);
  }
  if (error.code === 'ECONNABORTED') {
    return new ApiError('Sunucu zamanında yanıt vermedi. Lütfen tekrar deneyin.');
  }
  return new ApiError(`Sunucuya ulaşılamadı (${API_BASE_URL}). API'nin çalıştığından ve adresin doğru olduğundan emin olun.`);
}

/** Unwraps the { success, data, message } envelope. */
export async function request<T>(call: Promise<AxiosResponse<ApiEnvelope<T>>>): Promise<T> {
  const response = await call;
  const body = response.data;
  if (!body?.success) {
    throw new ApiError(body?.message ?? 'İşlem başarısız oldu.', response.status);
  }
  return body.data as T;
}
