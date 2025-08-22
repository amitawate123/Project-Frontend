import Cookies from 'js-cookie';

const API_BASE_URL = import.meta.env.DEV ? 'http://localhost:3000' : 'https://eazrdaily.eazr.in';
const TOKEN_COOKIE_NAME = 'admin_auth_token';
const REFRESH_TOKEN_COOKIE_NAME = 'admin_refresh_token';
const IS_DEVELOPMENT = import.meta.env.DEV;

const COOKIE_OPTIONS = {
  secure: true,
  sameSite: 'strict',
  path: '/',
};

const simulateTokenValidation = (token) => {
  if (!token) return { isValid: false, error: 'No token found' };
  if (token.startsWith('default-auth-token-')) {
    return { isValid: true, user: { name: 'Admin User', role: 'admin' } };
  }
  return { isValid: false, error: 'Invalid token' };
};

export const storeTokens = (accessToken, refreshToken) => {
  Cookies.set(TOKEN_COOKIE_NAME, accessToken, { ...COOKIE_OPTIONS, expires: 1 });
  if (refreshToken) {
    Cookies.set(REFRESH_TOKEN_COOKIE_NAME, refreshToken, { ...COOKIE_OPTIONS, expires: 7 });
  }
};

export const removeTokens = () => {
  Cookies.remove(TOKEN_COOKIE_NAME, COOKIE_OPTIONS);
  Cookies.remove(REFRESH_TOKEN_COOKIE_NAME, COOKIE_OPTIONS);
};

export const refreshAccessToken = async () => {
  const refreshToken = Cookies.get(REFRESH_TOKEN_COOKIE_NAME);
  if (!refreshToken) throw new Error('No refresh token found');

  if (IS_DEVELOPMENT) {
    const newAccessToken = 'default-auth-token-' + Date.now();
    storeTokens(newAccessToken, refreshToken);
    return newAccessToken;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/admin/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      credentials: 'include',
    });

    if (!response.ok) throw new Error('Failed to refresh token');

    const data = await response.json();
    if (!data.accessToken) throw new Error('No access token received');

    storeTokens(data.accessToken, data.refreshToken || refreshToken);
    return data.accessToken;
  } catch (error) {
    removeTokens();
    throw error;
  }
};

export const validateToken = async () => {
  const token = Cookies.get(TOKEN_COOKIE_NAME);
  if (!token) return { isValid: false, error: 'No token found' };

  if (IS_DEVELOPMENT) return simulateTokenValidation(token);

  try {
    const response = await fetch(`${API_BASE_URL}/auth/admin/validate-token`, {
      headers: { 'Authorization': `Bearer ${token}` },
      credentials: 'include',
    });

    if (response.status === 401) {
      try {
        const newToken = await refreshAccessToken();
        return validateToken();
      } catch {
        removeTokens();
        return { isValid: false, error: 'Token expired and refresh failed' };
      }
    }

    if (!response.ok) {
      removeTokens();
      return { isValid: false, error: 'Invalid token' };
    }

    const data = await response.json();
    return { isValid: true, user: data.user };
  } catch (error) {
    if (IS_DEVELOPMENT) return simulateTokenValidation(token);
    return { isValid: false, error: 'Token validation failed' };
  }
};

export const getStoredToken = () => Cookies.get(TOKEN_COOKIE_NAME);

export const sendAdminOtp = async (contactNumber) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/admin/sendOtp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contactNumber }),
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to send OTP');
    }

    return response.json();
  } catch (error) {
    throw new Error(error.message || 'Failed to send OTP');
  }
};

export const verifyAdminOtp = async (contactNumber, otp) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/admin/verifyOtp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contactNumber, otp }),
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to verify OTP');
    }

    const data = await response.json();
    if (data.accessToken) {
      storeTokens(data.accessToken, data.refreshToken);
    }
    
    return data;
  } catch (error) {
    throw new Error(error.message || 'Failed to verify OTP');
  }
}; 