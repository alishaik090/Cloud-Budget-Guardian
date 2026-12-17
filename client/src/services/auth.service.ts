import { api } from "./api";
import type { AuthSession, AuthUser, Credentials, RegistrationInput } from "../types/auth";

type ApiResponse<T> = { data: T };

export const authService = {
  async login(credentials: Credentials): Promise<AuthSession> {
    const response = await api.post<ApiResponse<AuthSession>>("/auth/login", credentials);
    return response.data.data;
  },
  async register(input: RegistrationInput): Promise<AuthSession> {
    const response = await api.post<ApiResponse<AuthSession>>("/auth/register", input);
    return response.data.data;
  },
  async getProfile(): Promise<AuthUser> {
    const response = await api.get<ApiResponse<{ user: AuthUser }>>("/auth/profile");
    return response.data.data.user;
  },
};
