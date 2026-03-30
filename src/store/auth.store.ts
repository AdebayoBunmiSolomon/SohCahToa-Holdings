import { AuthService } from "@src/api/services";
import type { User } from "@src/api/types";
import { useTransactionStore } from "@src/store";
import { create } from "zustand";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,

  login: async (email, password) => {
    const user = await AuthService.login(email, password);
    set({ user, isAuthenticated: true });
  },

  logout: async () => {
    await AuthService.logout();
    useTransactionStore.getState().reset();
    set({ user: null, isAuthenticated: false });
  },
}));
