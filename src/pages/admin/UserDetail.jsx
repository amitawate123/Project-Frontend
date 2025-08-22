import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Typography,
  CircularProgress,
  Alert,
  Avatar,
  Grid,
  Button,
  Divider,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { fetchUserById } from '../../services/userService';
import './UserDetail.css';

const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadUserDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        const userData = await fetchUserById(id);
        setUser(userData);
      } catch (error) {
        console.error('Error loading user details:', error);
        setError(error.message || 'Failed to load user details');
      } finally {
        setLoading(false);
      }
    };

    loadUserDetails();
  }, [id]);

  const handleBack = () => {
    navigate('/admin/dashboard');
  };

  if (loading) {
    return (
      <Box className="user-detail-loading">
        <CircularProgress size={60} thickness={4} />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error" className="user-detail-alert">
          {error}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
          variant="contained"
          className="user-detail-back-button"
        >
          Back to Dashboard
        </Button>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="warning" className="user-detail-alert">
          User not found
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
          variant="contained"
          className="user-detail-back-button"
        >
          Back to Dashboard
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" className="user-detail-container">
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={handleBack}
        variant="contained"
        className="user-detail-back-button"
      >
        Back to Dashboard
      </Button>

      <Paper elevation={3} className="user-detail-card">
        <Box className="user-detail-header">
          <Avatar className="user-detail-avatar">
            {user.name[0]}
          </Avatar>
          <Box>
            <Typography variant="h4" component="h1" className="user-detail-name">
              {user.name}
            </Typography>
            <Typography variant="subtitle1" className="user-detail-id">
              ID: {user.id}
            </Typography>
          </Box>
        </Box>

        <Divider className="user-detail-divider" />

        <Grid container spacing={4} className="user-detail-grid">
          <Grid item xs={12} md={6}>
            <Paper elevation={0} className="user-detail-info-card contact">
              <Typography variant="subtitle2" className="user-detail-section-title">
                Contact Information
              </Typography>
              <Typography variant="body1" sx={{ mb: 1.5 }}>
                <strong>Email:</strong> {user.email}
              </Typography>
              <Typography variant="body1">
                <strong>Phone:</strong> {user.phone}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper elevation={0} className="user-detail-info-card department">
              <Typography variant="subtitle2" className="user-detail-section-title department">
                Department
              </Typography>
              <Typography variant="body1">
                {user.department}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper elevation={0} className="user-detail-info-card location">
              <Typography variant="subtitle2" className="user-detail-section-title location">
                Job Location
              </Typography>
              <Typography variant="body1">
                {user.jobLocation}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper elevation={0} className="user-detail-info-card salary">
              <Typography variant="subtitle2" className="user-detail-section-title salary">
                Salary
              </Typography>
              <Typography variant="body1" className="user-detail-salary">
                ${user.salary.toLocaleString()}
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default UserDetail; 