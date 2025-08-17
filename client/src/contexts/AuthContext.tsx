import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthStatus } from '../types';
import { authAPI } from '../services/api';

interface AuthContextType {
  authStatus: AuthStatus | null;
  loading: boolean;
  refreshAuth: () => Promise<void>;
  loginSpotify: () => void;
  loginGoogle: () => void;
  logoutSpotify: () => Promise<void>;
  logoutGoogle: () => Promise<void>;
  logout: () => Promise<void>;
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
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshAuth = async () => {
    try {
      setLoading(true);
      const status = await authAPI.getStatus();
      setAuthStatus(status);
    } catch (error) {
      console.error('Failed to fetch auth status:', error);
      setAuthStatus({
        spotify: { authenticated: false, user: null },
        google: { authenticated: false, user: null }
      });
    } finally {
      setLoading(false);
    }
  };

  const loginSpotify = () => {
    authAPI.loginSpotify();
  };

  const loginGoogle = () => {
    authAPI.loginGoogle();
  };

  const logoutSpotify = async () => {
    try {
      await authAPI.logoutSpotify();
      await refreshAuth();
    } catch (error) {
      console.error('Failed to logout from Spotify:', error);
    }
  };

  const logoutGoogle = async () => {
    try {
      await authAPI.logoutGoogle();
      await refreshAuth();
    } catch (error) {
      console.error('Failed to logout from Google:', error);
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
      await refreshAuth();
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  useEffect(() => {
    refreshAuth();
  }, []);

  // Check for authentication callback parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const spotifyConnected = urlParams.get('spotify') === 'connected';
    const youtubeConnected = urlParams.get('youtube') === 'connected';
    
    if (spotifyConnected || youtubeConnected) {
      // Clear URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
      // Refresh auth status
      refreshAuth();
    }
  }, []);

  const value: AuthContextType = {
    authStatus,
    loading,
    refreshAuth,
    loginSpotify,
    loginGoogle,
    logoutSpotify,
    logoutGoogle,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};