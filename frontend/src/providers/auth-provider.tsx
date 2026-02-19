import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode
} from 'react';
import { clearAuthCookies, getAuthToken, getAuthUsername, setAuthCookies } from '../lib/cookies';

interface AuthContextValue {
  token: string | null;
  username: string | null;
  isAuthenticated: boolean;
  setSession: (token: string, username: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Central auth state provider.
 * Mirrors cookie state into React context for routing and UI decisions.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(getAuthToken());
  const [username, setUsername] = useState<string | null>(getAuthUsername());

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      username,
      isAuthenticated: Boolean(token),
      setSession: (nextToken: string, nextUsername: string) => {
        setAuthCookies(nextToken, nextUsername);
        setToken(nextToken);
        setUsername(nextUsername);
      },
      logout: () => {
        clearAuthCookies();
        setToken(null);
        setUsername(null);
      }
    }),
    [token, username]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Access auth context from pages/layouts/hooks. */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
