import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { clearAccessToken } from '../../lib/storage.js';
import { getCurrentUser, loginUser, logoutUser, registerUser } from '../../services/auth.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const bootstrap = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!ignore) {
          setUser(currentUser);
        }
      } catch (_error) {
        clearAccessToken();
        if (!ignore) {
          setUser(null);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    bootstrap();

    return () => {
      ignore = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      login: async (payload) => {
        const loggedInUser = await loginUser(payload);
        setUser(loggedInUser);
        return loggedInUser;
      },
      register: async (payload) => registerUser(payload),
      refreshMe: async () => {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
        return currentUser;
      },
      logout: async () => {
        await logoutUser();
        setUser(null);
      }
    }),
    [isLoading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
