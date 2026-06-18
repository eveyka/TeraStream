import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword as fbSignIn,
  createUserWithEmailAndPassword as fbCreateUser,
  signOut as fbSignOut,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth as firebaseAuth, googleProvider, isFirebaseMock } from '../config/firebase';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (_) {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState({
    guestVideoLimit: 5,
    userVideoLimit: 100,
    limitResetDays: 1,
    adsPercentage: 100,
    freeAccessActive: true,
    freeTrialEnabled: true,
    freeTrialDuration: 10
  });

  const fetchSettings = async () => {
    try {
      const res = await api.get('/users/settings');
      if (res.data.status === 'success') {
        setSettings(res.data.data);
      }
    } catch (err) {
      console.warn('[AuthContext] Failed to fetch settings:', err.message);
    }
  };

  // Auto-detect authentication failures (401 triggers logout)
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener('auth-unauthorized', handleUnauthorized);
    
    let unsubscribe = () => {};

    if (isFirebaseMock) {
      // Perform initial profile fetch if token exists to verify validity
      const checkMockLogin = async () => {
        const token = localStorage.getItem('token');
        if (token) {
          try {
            const res = await api.get('/users/profile');
            if (res.data.status === 'success') {
              setUser(res.data.data);
              localStorage.setItem('user', JSON.stringify(res.data.data));
            }
          } catch (err) {
            console.warn('[AuthContext] Token validation check encountered an error:', err.message);
            if (err.response && err.response.status === 401) {
              logout();
            }
          }
        }
        setLoading(false);
      };
      checkMockLogin();
    } else {
      // Listen to Firebase client auth state updates to automatically renew user token
      unsubscribe = firebaseAuth.onAuthStateChanged(async (fbUser) => {
        if (fbUser) {
          try {
            const token = await fbUser.getIdToken();
            localStorage.setItem('token', token);
            
            const res = await api.get('/users/profile');
            if (res.data.status === 'success') {
              setUser(res.data.data);
              localStorage.setItem('user', JSON.stringify(res.data.data));
            }
          } catch (err) {
            console.warn('[AuthContext] Token validation check encountered an error:', err.message);
            if (err.response && err.response.status === 401) {
              logout();
            }
          }
        } else {
          // If no firebase user, check if we have an active guest session to retain
          const savedUser = localStorage.getItem('user');
          let parsedUser = null;
          try {
            parsedUser = savedUser ? JSON.parse(savedUser) : null;
          } catch (_) {}

          if (parsedUser && parsedUser.role === 'guest') {
            setUser(parsedUser);
          } else {
            setUser(null);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        }
        setLoading(false);
      });
    }

    fetchSettings();

    // Periodically refresh the token every 15 minutes to keep the session active in localstorage
    const refreshInterval = setInterval(async () => {
      if (!isFirebaseMock && firebaseAuth.currentUser) {
        try {
          const token = await firebaseAuth.currentUser.getIdToken(true);
          localStorage.setItem('token', token);
          console.log('[AuthContext] Token auto-refreshed successfully.');
        } catch (err) {
          console.warn('[AuthContext] Failed to auto-refresh token:', err.message);
        }
      }
    }, 15 * 60 * 1000);

    return () => {
      window.removeEventListener('auth-unauthorized', handleUnauthorized);
      unsubscribe();
      clearInterval(refreshInterval);
    };
  }, []);

  // Email Register
  const register = async (email, password, username) => {
    setLoading(true);
    try {
      // Register user on backend (which registers them in Firebase Admin/Mock DB)
      const res = await api.post('/auth/register', { email, password, username });
      setLoading(false);
      return res.data;
    } catch (err) {
      setLoading(false);
      throw new Error(err.response?.data?.message || err.message);
    }
  };

  // Email Login
  const login = async (email, password) => {
    setLoading(true);
    try {
      if (isFirebaseMock) {
        const res = await api.post('/auth/login', { email, password });
        const { token, user: profile } = res.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(profile));
        setUser(profile);
        
        setLoading(false);
        return profile;
      }

      // Live Firebase Sign-In on the client side so SDK can auto-refresh session tokens
      const userCredential = await fbSignIn(firebaseAuth, email, password);
      const token = await userCredential.user.getIdToken();

      // Sync and retrieve complete user details from backend
      const res = await api.post('/auth/google', { idToken: token });
      const { token: backendToken, user: profile } = res.data;

      localStorage.setItem('token', backendToken);
      localStorage.setItem('user', JSON.stringify(profile));
      setUser(profile);

      setLoading(false);
      return profile;
    } catch (err) {
      setLoading(false);
      // Clean up Firebase error formats or use backend message
      const errorMsg = err.response?.data?.message || err.message;
      throw new Error(errorMsg);
    }
  };

  // Google Login / Signup
  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      let idToken;
      
      if (isFirebaseMock) {
        idToken = 'mock-google-token';
      } else {
        let result;
        try {
          result = await signInWithPopup(firebaseAuth, googleProvider);
        } catch (popupErr) {
          // Translate Firebase error codes to user-friendly messages
          const code = popupErr?.code || '';
          if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
            setLoading(false);
            throw new Error('Google sign-in was cancelled. Please try again.');
          }
          if (code === 'auth/popup-blocked') {
            setLoading(false);
            throw new Error('Popup was blocked by your browser. Please allow popups for this site and try again.');
          }
          if (code === 'auth/unauthorized-domain') {
            setLoading(false);
            throw new Error('This domain is not authorized in Firebase. Please contact the administrator.');
          }
          if (code === 'auth/network-request-failed') {
            setLoading(false);
            throw new Error('Network error. Please check your internet connection and try again.');
          }
          // Re-throw for other unknown errors
          setLoading(false);
          throw new Error(popupErr?.message || 'Google sign-in failed. Please try again.');
        }
        idToken = await result.user.getIdToken();
      }

      const res = await api.post('/auth/google', { idToken });
      const { token, user: profile } = res.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(profile));
      setUser(profile);
      
      setLoading(false);
      return profile;
    } catch (err) {
      setLoading(false);
      // Extract backend error message if available, otherwise fallback to err.message
      let errorMsg = err.response?.data?.message || err.message || 'Google authentication failed.';
      if (err.response?.data?.debug) {
        errorMsg += ` (Debug: ${err.response.data.debug})`;
      }
      throw new Error(errorMsg);
    }
  };

  // Guest Login mode
  const loginAsGuest = () => {
    const guestUser = {
      uid: 'guest',
      username: 'Guest User',
      email: 'guest@terastream.com',
      role: 'guest',
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=Guest`,
      joinedAt: new Date(),
      status: 'active',
      stats: { streamsCount: 0, downloadsCount: 0 }
    };
    
    // Clear previous login credentials
    localStorage.removeItem('token');
    localStorage.setItem('user', JSON.stringify(guestUser));
    setUser(guestUser);
  };

  // Logout
  const logout = async () => {
    setLoading(true);
    try {
      await api.post('/auth/logout');
    } catch (_) {}
    
    if (!isFirebaseMock && firebaseAuth.currentUser) {
      await fbSignOut(firebaseAuth);
    }

    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setLoading(false);
  };

  // Reset Password Link
  const resetPassword = async (email) => {
    try {
      await api.post('/auth/reset-password', { email });
    } catch (err) {
      throw new Error(err.response?.data?.message || err.message);
    }
  };

  const updateProfileState = (updatedProfile) => {
    localStorage.setItem('user', JSON.stringify(updatedProfile));
    setUser(updatedProfile);
  };

  const isAdmin = user && user.role === 'admin';
  const isGuest = user && user.role === 'guest';
  const isLoggedIn = !!user;

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      register,
      loginWithGoogle,
      loginAsGuest,
      logout,
      resetPassword,
      updateProfileState,
      isAdmin,
      isGuest,
      isLoggedIn,
      settings,
      fetchSettings
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
