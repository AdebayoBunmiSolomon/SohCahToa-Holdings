import api from "@src/api/client";
import { AuthResponse } from "../types";
import { SecureStorage } from "@src/storage/secureStorage";

export const AuthService = {
  login: async (email: string, password: string) => {
    const res = await api.post<AuthResponse>(
      "/login",
      {
        email,
        password,
      },
      { skipAuth: true },
    );

    const data = res.data;

    await SecureStorage.setTokens(data.accessToken, data.refreshToken);

    return data.user;
  },

  logout: async () => {
    await SecureStorage.clear();
  },
};
