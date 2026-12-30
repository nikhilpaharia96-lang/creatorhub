import { api } from "./client";
import type { User } from "@/types/api";

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const authApi = {
  register: (input: RegisterInput) => api.post<User>("/api/auth/register", input),
  login: (input: LoginInput) => api.post<User>("/api/auth/login", input),
  logout: () => api.post<{ success: boolean }>("/api/auth/logout"),
  me: () => api.get<User>("/api/auth/me"),
  updateProfile: (input: { name: string }) => api.patch<User>("/api/auth/me", input),
  changePassword: (input: { currentPassword: string; newPassword: string }) =>
    api.post<{ success: boolean }>("/api/auth/change-password", input),
};
