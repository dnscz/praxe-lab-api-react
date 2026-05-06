import client from './client';

export interface RegisterPayload {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const authApi = {
  register: (data: RegisterPayload) =>
    client.post('/v1/register', data),

  login: (data: LoginPayload) =>
    client.post('/v1/login', data),

  logout: () =>
    client.post('/v1/logout'),

  me: () =>
    client.get('/v1/me'),

  verifyEmail: (id: string, hash: string) =>
    client.post(`/v1/email/verify/${id}/${hash}`),

  resendVerification: (email: string) =>
    client.post('/v1/email/resend', { email }),

  forgotPassword: (email: string) =>
    client.post('/v1/forgot-password', { email }),

  resetPassword: (data: {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) => client.post('/v1/reset-password', data),
};
