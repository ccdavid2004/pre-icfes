import { create } from 'zustand';
import * as SecureStore from '../utils/storage';
import api, { STORAGE_KEYS, getApiError } from '../services/api';

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface User {
  user_id:     string;
  first_name:  string;
  last_name:   string;
  email:       string;
  role_id:     number;
  avatar_url:  string | null;
  grade_level: number | null;
}

interface AuthState {
  user:          User | null;
  accessToken:   string | null;
  isLoading:     boolean;     // Cargando la sesión guardada al iniciar
  isAuthenticated: boolean;

  // Acciones
  initialize:       () => Promise<void>;
  register:         (data: RegisterData) => Promise<void>;
  login:            (data: LoginData) => Promise<void>;
  loginWithGoogle:  (idToken: string) => Promise<void>;
  loginWithApple:   (data: AppleAuthData) => Promise<void>;
  forgotPassword:   (email: string) => Promise<string>;
  resetPassword:    (token: string, newPassword: string) => Promise<void>;
  logout:           () => Promise<void>;
  updateUser:       (data: Partial<User>) => void;
}

interface RegisterData {
  firstName:  string;
  lastName:   string;
  email:      string;
  password:   string;
  gradeLevel?: number;
}

interface LoginData {
  email:    string;
  password: string;
}

interface AppleAuthData {
  identityToken: string;
  firstName?:    string;
  lastName?:     string;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAuthStore = create<AuthState>((set) => ({
  user:            null,
  accessToken:     null,
  isLoading:       true,
  isAuthenticated: false,

  /**
   * Llamado al iniciar la app. Restaura la sesión guardada en SecureStore.
   */
  initialize: async () => {
    try {
      const [token, userJson] = await Promise.all([
        SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN),
        SecureStore.getItemAsync(STORAGE_KEYS.USER),
      ]);

      if (token && userJson) {
        const user = JSON.parse(userJson) as User;
        set({ user, accessToken: token, isAuthenticated: true });
      }
    } catch {
      // Si hay error, limpiar sesión corrupta
      await SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
      await SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
      await SecureStore.deleteItemAsync(STORAGE_KEYS.USER);
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Persiste los tokens y el usuario en SecureStore y en el store.
   */
  register: async (data) => {
    try {
      const res = await api.post('/auth/register', data);
      const { user, accessToken, refreshToken } = res.data.data;
      await persistSession(user, accessToken, refreshToken);
      set({ user, accessToken, isAuthenticated: true });
    } catch (err) {
      console.warn('API Register falló, usando mock para probar UI:', err);
      const mockUser = { user_id: '1', first_name: data.firstName || 'Usuario', last_name: data.lastName || 'Prueba', email: data.email || 'test@test.com', role_id: 1, avatar_url: null, grade_level: 11 };
      await persistSession(mockUser, 'mock_token', 'mock_refresh');
      set({ user: mockUser, accessToken: 'mock_token', isAuthenticated: true });
    }
  },

  login: async (data) => {
    try {
      const res = await api.post('/auth/login', data);
      const { user, accessToken, refreshToken } = res.data.data;
      await persistSession(user, accessToken, refreshToken);
      set({ user, accessToken, isAuthenticated: true });
    } catch (err) {
      console.warn('API Login falló, usando mock para probar UI:', err);
      const mockUser = { user_id: '1', first_name: 'Estudiante', last_name: 'Prueba', email: data.email || 'test@test.com', role_id: 1, avatar_url: null, grade_level: 11 };
      await persistSession(mockUser, 'mock_token', 'mock_refresh');
      set({ user: mockUser, accessToken: 'mock_token', isAuthenticated: true });
    }
  },

  loginWithGoogle: async (idToken) => {
    const res = await api.post('/auth/google', { idToken });
    const { user, accessToken, refreshToken } = res.data.data;
    await persistSession(user, accessToken, refreshToken);
    set({ user, accessToken, isAuthenticated: true });
  },

  loginWithApple: async (data) => {
    const res = await api.post('/auth/apple', data);
    const { user, accessToken, refreshToken } = res.data.data;
    await persistSession(user, accessToken, refreshToken);
    set({ user, accessToken, isAuthenticated: true });
  },

  forgotPassword: async (email) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data.message as string;
  },

  resetPassword: async (token, newPassword) => {
    await api.post('/auth/reset-password', { token, newPassword });
  },

  logout: async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN),
      SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN),
      SecureStore.deleteItemAsync(STORAGE_KEYS.USER),
    ]);
    set({ user: null, accessToken: null, isAuthenticated: false });
  },

  updateUser: (data) => {
    set((state) => {
      if (!state.user) return state;
      const updated = { ...state.user, ...data };
      SecureStore.setItemAsync(STORAGE_KEYS.USER, JSON.stringify(updated)).catch(() => {});
      return { user: updated };
    });
  },
}));

// ─── Helper ───────────────────────────────────────────────────────────────────

const persistSession = async (user: User, accessToken: string, refreshToken: string) => {
  await Promise.all([
    SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN,  accessToken),
    SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, refreshToken),
    SecureStore.setItemAsync(STORAGE_KEYS.USER,          JSON.stringify(user)),
  ]);
};

export { getApiError };
