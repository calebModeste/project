import { apiClient, ApiResponse } from "../../infrastructure/api/apiClient.js";

export interface User {
  _id: string;
  username: string;
  email: string;
  role: "user" | "admin";
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: User;
  error?: string;
}

export const authService = {
  async register(
    username: string,
    email: string,
    password: string
  ): Promise<AuthResponse> {
    try {
      // Simple registration request
      const response = await apiClient.post<AuthResponse>("/auth/register", {
        username,
        email,
        password,
      });

      if (response.data.success && response.data.token) {
        localStorage.setItem("token", response.data.token);
        return response.data;
      }

      return {
        success: false,
        error: response.data.error || "Registration failed",
      };
    } catch (error: any) {
      return {
        success: false,
        error:
          error.response?.data?.error || error.message || "Registration failed",
      };
    }
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>("/auth/login", {
        email,
        password,
      });

      if (response.data.success && response.data.token) {
        localStorage.setItem("token", response.data.token);
        return response.data;
      }

      return {
        success: false,
        error: response.data.error || "Login failed",
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "Login failed",
      };
    }
  },

  logout(): void {
    localStorage.removeItem("token");
  },

  getToken(): string | null {
    return localStorage.getItem("token");
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },

  async getUsers(): Promise<User[]> {
    try {
      const response = await apiClient.get<{ success: boolean; data: User[] }>(
        "/users"
      );
      return response.data.data || [];
    } catch (error) {
      console.error("Error fetching users:", error);
      return [];
    }
  },
};
