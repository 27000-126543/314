import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import { mockUsers } from '@/data/mockData';
import { useInteractionStore } from '@/stores/interactionStore';

interface RegisterData {
  username: string;
  email: string;
  phone: string;
  password: string;
}

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  logout: () => void;
  becomeCreator: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, _password: string) => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 500));
        const user = mockUsers.find((u) => u.email === email);
        if (user) {
          useInteractionStore.getState().setCurrentUser(user.id);
          set({ currentUser: user, isAuthenticated: true, isLoading: false });
          return true;
        }
        set({ isLoading: false });
        return false;
      },

      register: async (data: RegisterData) => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 500));
        const exists = mockUsers.find((u) => u.email === data.email);
        if (exists) {
          set({ isLoading: false });
          return false;
        }
        const newUser: User = {
          id: `u${Date.now()}`,
          username: data.username,
          email: data.email,
          phone: data.phone,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.username}`,
          role: 'user',
          bio: '',
          isCreator: false,
          creatorLevel: 0,
          followers: 0,
          following: 0,
          createdAt: new Date().toISOString(),
        };
        mockUsers.push(newUser);
        useInteractionStore.getState().setCurrentUser(newUser.id);
        set({ currentUser: newUser, isAuthenticated: true, isLoading: false });
        return true;
      },

      logout: () => {
        useInteractionStore.getState().setCurrentUser(null);
        set({ currentUser: null, isAuthenticated: false });
      },

      becomeCreator: () => {
        set((state) => {
          if (!state.currentUser) return state;
          const updated = {
            ...state.currentUser,
            isCreator: true,
            role: 'creator' as const,
          };
          const idx = mockUsers.findIndex((u) => u.id === updated.id);
          if (idx !== -1) mockUsers[idx] = updated;
          return { currentUser: updated };
        });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
