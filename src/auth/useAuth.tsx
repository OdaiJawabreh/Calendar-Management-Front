import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth, signInWithGoogle, signOutUser } from './firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  demoSignIn: () => void;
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
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    if (demoMode) {
      // Skip Firebase auth in demo mode
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, [demoMode]);

  const signIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error: any) {
      console.error('Sign in error:', error);
      
      // Handle unauthorized domain error specifically
      if (error?.code === 'auth/unauthorized-domain') {
        const currentDomain = window.location.hostname;
        alert(`Firebase Authentication Error: 
        
The current domain "${currentDomain}" is not authorized for this Firebase project.

For demo purposes, you would need to:
1. Use your own Firebase project credentials
2. Add "${window.location.origin}" to the Firebase project's authorized domains
3. Or use a mock authentication system for development

Current error: ${error.message}`);
        return;
      }
      
      // Handle other authentication errors
      alert(`Authentication failed: ${error.message || 'Unknown error occurred'}`);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      if (demoMode) {
        setUser(null);
        setDemoMode(false);
        localStorage.removeItem('demo-mode');
        return;
      }
      await signOutUser();
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  const demoSignIn = () => {
    // Create a mock user for demo purposes
    const mockUser = {
      uid: 'demo-user-123',
      email: 'demo@example.com',
      displayName: 'Demo User',
      photoURL: null,
      emailVerified: true,
      isAnonymous: false,
      metadata: {
        creationTime: new Date().toISOString(),
        lastSignInTime: new Date().toISOString(),
      },
      providerData: [],
      refreshToken: 'demo-refresh-token',
      tenantId: null,
      delete: async () => {},
      getIdToken: async () => 'demo-id-token',
      getIdTokenResult: async () => ({
        token: 'demo-id-token',
        authTime: new Date().toISOString(),
        issuedAtTime: new Date().toISOString(),
        expirationTime: new Date(Date.now() + 3600000).toISOString(),
        signInProvider: 'demo',
        claims: {},
        signInSecondFactor: null,
      }),
      reload: async () => {},
      toJSON: () => ({}),
    } as User;

    setUser(mockUser);
    setDemoMode(true);
    
    // Set demo mode flag for API calls
    localStorage.setItem('demo-mode', 'true');
    
    console.log('Demo authentication successful');
  };

  const value = {
    user,
    loading,
    signIn,
    signOut,
    demoSignIn,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};