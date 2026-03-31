import { create } from 'zustand';

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('skate_user')) || null,
  token: localStorage.getItem('skate_token') || null,

  isAuthenticated: () => !!get().user && !!get().token,

  login: (user, token) => {
    localStorage.setItem('skate_user', JSON.stringify(user));
    localStorage.setItem('skate_token', token);
    set({ user, token });
  },

  logout: () => {
    localStorage.removeItem('skate_user');
    localStorage.removeItem('skate_token');
    set({ user: null, token: null });
  }
}));

export default useAuthStore;
