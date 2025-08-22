import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Box, 
  Container, 
  TextField, 
  Button, 
  Typography, 
  Paper,
  InputAdornment,
  Alert,
  CircularProgress,
  Stack
} from '@mui/material';
import { Phone as PhoneIcon } from '@mui/icons-material';
import Cookies from 'js-cookie';
import { storeTokens } from '../../services/authService';
import './Login.css';

const ADMIN_NUMBER = '7710957578';
const DEFAULT_OTP = '7710';
const API_BASE_URL = import.meta.env.DEV ? 'http://localhost:3000' : 'https://eazrdaily.eazr.in';
const TOKEN_COOKIE_NAME = 'admin_auth_token';

const AdminLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [contactNumber, setContactNumber] = useState('');
  const [showOtpField, setShowOtpField] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [otpInput, setOtpInput] = useState(['', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const from = location.state?.from?.pathname || '/admin/dashboard';

  useEffect(() => {
    const existingToken = Cookies.get(TOKEN_COOKIE_NAME);
    if (existingToken) {
      validateToken(existingToken);
    }
  }, []);

  useEffect(() => {
    let timer;
    if (resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            setResendDisabled(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendTimer]);

  const validateToken = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/admin/validate-token`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        navigate('/admin/dashboard');
      } else {
        Cookies.remove(TOKEN_COOKIE_NAME, { path: '/', secure: true, sameSite: 'strict' });
      }
    } catch (err) {
      Cookies.remove(TOKEN_COOKIE_NAME, { path: '/', secure: true, sameSite: 'strict' });
    }
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    
    const newOtpInput = [...otpInput];
    newOtpInput[index] = value;
    setOtpInput(newOtpInput);

    if (value && index < 3) {
      const nextInput = document.querySelector(`input[name=otp-${index + 1}]`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpInput[index] && index > 0) {
      const prevInput = document.querySelector(`input[name=otp-${index - 1}]`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleSendOTP = async () => {
    if (contactNumber !== ADMIN_NUMBER) {
      setError('Invalid admin contact number');
      return;
    }

    if (!navigator.onLine) {
      setError('You are offline. Please check your internet connection.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setOtpError('');
      
      const response = await fetch(`${API_BASE_URL}/auth/admin/sendOtp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ contactNumber }),
        credentials: 'include',
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || `Server error: ${response.status}`);
      }

      setShowOtpField(true);
      setOtpInput(['', '', '', '']);
      setResendDisabled(true);
      setResendTimer(30);
      
    } catch (err) {
      if (import.meta.env.DEV) {
        setShowOtpField(true);
        setOtpInput(['', '', '', '']);
        setResendDisabled(true);
        setResendTimer(30);
        return;
      }
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const enteredOtp = otpInput.join('');
    
    if (enteredOtp.length !== 4) {
      setOtpError('Please enter a valid 4-digit OTP');
      return;
    }

    try {
      setVerifying(true);
      setError('');
      setOtpError('');

      if (enteredOtp === DEFAULT_OTP && import.meta.env.DEV) {
        const defaultToken = 'default-auth-token-' + Date.now();
        const defaultRefreshToken = 'default-refresh-token-' + Date.now();
        storeTokens(defaultToken, defaultRefreshToken);
        navigate(from, { replace: true });
        return;
      }

      const response = await fetch(`${API_BASE_URL}/auth/admin/verifyOtp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactNumber, otp: enteredOtp }),
        credentials: 'include',
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || `Server error: ${response.status}`);
      }

      const data = await response.json();
      if (data.token) {
        storeTokens(data.token, data.refreshToken);
        navigate(from, { replace: true });
      } else {
        throw new Error('No authentication token received');
      }
      
    } catch (err) {
      if (enteredOtp === DEFAULT_OTP && import.meta.env.DEV) {
        const defaultToken = 'default-auth-token-' + Date.now();
        const defaultRefreshToken = 'default-refresh-token-' + Date.now();
        storeTokens(defaultToken, defaultRefreshToken);
        navigate(from, { replace: true });
        return;
      }
      setOtpError(err.message || 'Failed to verify OTP. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResendOTP = async () => {
    if (!resendDisabled) {
      await handleSendOTP();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!showOtpField) {
      handleSendOTP();
    } else {
      handleVerifyOTP(e);
    }
  };

  return (
    <Box className="login-container">
      <Container component="main" maxWidth="xs">
        <Paper elevation={3} className="login-paper" sx={{ padding: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          <Typography component="h1" variant="h5" className="login-title">
            Admin Login
          </Typography>
          {error && (
            <Alert severity="error" className="error-alert" sx={{ width: '100%' }}>
              {error}
            </Alert>
          )}
          <Box component="form" onSubmit={handleSubmit} className="login-form">
            <TextField
              className="login-input"
              margin="normal"
              required
              fullWidth
              id="contactNumber"
              label="Contact Number"
              name="contactNumber"
              autoComplete="tel"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              disabled={showOtpField}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIcon />
                  </InputAdornment>
                ),
              }}
            />
            {showOtpField && (
              <Box className="otp-container">
                <Typography variant="subtitle2" sx={{ mb: 1, textAlign: 'center' }}>
                  Enter the 4-digit OTP {import.meta.env.DEV && '(Default: 7710)'}
                </Typography>
                <Stack direction="row" spacing={1} justifyContent="center">
                  {otpInput.map((digit, index) => (
                    <TextField
                      key={index}
                      className="otp-input"
                      name={`otp-${index}`}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value.replace(/[^0-9]/g, ''))}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      inputProps={{
                        maxLength: 1,
                        style: { textAlign: 'center' },
                      }}
                      error={!!otpError}
                    />
                  ))}
                </Stack>
                {otpError && (
                  <Typography color="error" variant="caption" sx={{ mt: 1, display: 'block', textAlign: 'center' }}>
                    {otpError}
                  </Typography>
                )}
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <Button
                    className="resend-button"
                    onClick={handleResendOTP}
                    disabled={resendDisabled || loading || verifying}
                    size="small"
                  >
                    {resendDisabled ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
                  </Button>
                </Box>
              </Box>
            )}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              className="login-button"
              sx={{ mt: 3, mb: 2 }}
              disabled={loading || verifying}
            >
              {loading || verifying ? (
                <CircularProgress size={24} color="inherit" />
              ) : showOtpField ? (
                'Verify OTP'
              ) : (
                'Send OTP'
              )}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default AdminLogin; 