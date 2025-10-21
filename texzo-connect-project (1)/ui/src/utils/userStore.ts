import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  email: string;
  name: string;
  ranking: string;
}

interface UserStore {
  user: User | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  setUser: (user: User, isAdmin: boolean) => void;
  logout: () => void;
}

export const useUserStore = create<UserStore>()(persist(
  (set) => ({
    user: null,
    isAdmin: false,
    isAuthenticated: false,
    setUser: (user, isAdmin) => set({ user, isAdmin, isAuthenticated: true }),
    logout: () => set({ user: null, isAdmin: false, isAuthenticated: false }),
  }),
  {
    name: 'texzo-user-storage',
  }
));
