import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

/**
 * Auth context.
 *
 * Phase 0 stub — will be wired to Privy in Phase 1.
 * Provides authentication state and login/logout methods.
 */

interface AuthUser {
  privyUserId: string;
  handle?: string;
  displayName?: string;
  walletAddress?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(false);

  const login = useCallback(async () => {
    // TODO Phase 1: Privy login flow
    setLoading(true);
    try {
      // Stub — will call Privy SDK
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    // TODO Phase 1: Privy logout
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
