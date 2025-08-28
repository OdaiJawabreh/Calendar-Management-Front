import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

interface GoogleAuthState {
  isAuthenticated: boolean;
  accessToken: string | null;
  error: string | null;
  tokenExpiredAt: number | null;
}

export const useGoogleAuth = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [authState, setAuthState] = useState<GoogleAuthState>({
    isAuthenticated: false,
    accessToken: null,
    error: null,
    tokenExpiredAt: null,
  });

  useEffect(() => {
    // Check for OAuth callback parameters
    const googleAuth = searchParams.get('google_auth');
    const accessToken = searchParams.get('access_token');
    const error = searchParams.get('error');

    if (googleAuth === 'success' && accessToken) {
      // Store access token in localStorage with expiration (1 hour from now)
      const expiresAt = Date.now() + (60 * 60 * 1000); // 1 hour
      localStorage.setItem('google_access_token', accessToken);
      localStorage.setItem('google_token_expires_at', expiresAt.toString());
      setAuthState({
        isAuthenticated: true,
        accessToken,
        error: null,
        tokenExpiredAt: expiresAt,
      });
      
      // Clean up URL parameters
      searchParams.delete('google_auth');
      searchParams.delete('access_token');
      setSearchParams(searchParams);
    } else if (error) {
      setAuthState({
        isAuthenticated: false,
        accessToken: null,
        error: error === 'no_code' ? 'Authorization code not received' : 'Authentication failed',
        tokenExpiredAt: null,
      });
      
      // Clean up URL parameters
      searchParams.delete('error');
      setSearchParams(searchParams);
    } else {
      // Check if we have a stored token and if it's still valid
      const storedToken = localStorage.getItem('google_access_token');
      const storedExpiry = localStorage.getItem('google_token_expires_at');
      
      if (storedToken && storedExpiry) {
        const expiresAt = parseInt(storedExpiry);
        const now = Date.now();
        
        if (now < expiresAt) {
          // Token is still valid
          setAuthState({
            isAuthenticated: true,
            accessToken: storedToken,
            error: null,
            tokenExpiredAt: expiresAt,
          });
        } else {
          // Token has expired, clear it
          localStorage.removeItem('google_access_token');
          localStorage.removeItem('google_token_expires_at');
          setAuthState({
            isAuthenticated: false,
            accessToken: null,
            error: 'Google access token has expired. Please reconnect.',
            tokenExpiredAt: null,
          });
        }
      }
    }
  }, [searchParams, setSearchParams]);

  const logout = () => {
    localStorage.removeItem('google_access_token');
    localStorage.removeItem('google_token_expires_at');
    setAuthState({
      isAuthenticated: false,
      accessToken: null,
      error: null,
      tokenExpiredAt: null,
    });
  };

  // Function to handle token expiration from API errors
  const handleTokenExpired = () => {
    localStorage.removeItem('google_access_token');
    localStorage.removeItem('google_token_expires_at');
    setAuthState({
      isAuthenticated: false,
      accessToken: null,
      error: 'Google access token has expired. Please reconnect.',
      tokenExpiredAt: null,
    });
  };

  return {
    ...authState,
    logout,
    handleTokenExpired,
  };
};
