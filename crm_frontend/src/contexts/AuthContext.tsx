import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../services/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const normalizeUser = (value: unknown): User | null => {
    if (!value || typeof value !== 'object') return null;

    const candidate = value as Partial<User>;
    if (typeof candidate.id !== 'number' || typeof candidate.username !== 'string') {
      return null;
    }

    return {
      id: candidate.id,
      username: candidate.username,
      roles: Array.isArray(candidate.roles)
        ? candidate.roles.filter((role): role is string => typeof role === 'string')
        : [],
    };
  };

  useEffect(() => {
    const initializeAuth = () => {
      const savedUser = normalizeUser(authService.getCurrentUser());
      if (savedUser && authService.isAuthenticated() && savedUser.roles.length > 0) {
        setUser(savedUser);
      } else if (authService.isAuthenticated()) {
        // Remove stale or incomplete browser auth state instead of crashing the app.
        authService.logout();
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = (token: string, userData: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const hasRole = (role: string): boolean => {
    return !!user && Array.isArray(user.roles) && user.roles.indexOf(role) >= 0;
  };

  const hasAnyRole = (roles: string[]): boolean => {
    return roles.some((role) => hasRole(role));
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    hasRole,
    hasAnyRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
