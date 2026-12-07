import { api, request } from './client';
import type {
  AuthResponse,
  FinishQuizResponse,
  Level,
  Mistake,
  OptionKey,
  StartQuizRequest,
  StartQuizResponse,
  SubmitAnswerResponse,
  Topic,
  UserProfile,
  UserStats,
} from './types';

export const authApi = {
  register: (body: { username: string; email: string; password: string }) =>
    request<AuthResponse>(api.post('/auth/register', body)),
  login: (body: { emailOrUsername: string; password: string }) =>
    request<AuthResponse>(api.post('/auth/login', body)),
  logout: () => request<null>(api.post('/auth/logout')),
  me: () => request<UserProfile>(api.get('/auth/me')),
};

export const levelsApi = {
  topics: (level: Level) => request<Topic[]>(api.get(`/levels/${level}/topics`)),
};

export const quizApi = {
  start: (body: StartQuizRequest) => request<StartQuizResponse>(api.post('/quiz/start', body)),
  submitAnswer: (attemptId: string, body: { questionId: string; selectedOption: OptionKey }) =>
    request<SubmitAnswerResponse>(api.post(`/quiz/${attemptId}/submit-answer`, body)),
  finish: (attemptId: string) => request<FinishQuizResponse>(api.post(`/quiz/${attemptId}/finish`)),
  mistakes: (level?: Level) =>
    request<Mistake[]>(api.get('/quiz/mistakes', { params: level ? { level } : undefined })),
};

export const userApi = {
  stats: () => request<UserStats>(api.get('/user/stats')),
  updatePreferredLevel: (level: Level) =>
    request<UserProfile>(api.put('/user/preferred-level', { level })),
};
