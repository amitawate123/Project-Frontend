import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material';
import CssBaseline from '@mui/material/CssBaseline';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import UserDetail from './pages/admin/UserDetail';
import ProtectedRoute from './components/auth/ProtectedRoute';

const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    secondary: { main: '#dc004e' },
  },
});

const routes = [
  { path: '/admin/login', element: <AdminLogin /> },
  { path: '/admin/dashboard', element: <ProtectedRoute><AdminDashboard /></ProtectedRoute> },
  { path: '/admin/users/:id', element: <ProtectedRoute><UserDetail /></ProtectedRoute> },
  { path: '/admin/users', element: <ProtectedRoute><Navigate to="/admin/dashboard" replace /></ProtectedRoute> },
  { path: '/admin/settings', element: <ProtectedRoute><Navigate to="/admin/dashboard" replace /></ProtectedRoute> },
  { path: '/admin', element: <Navigate to="/admin/dashboard" replace /> },
  { path: '/', element: <Navigate to="/admin/dashboard" replace /> },
  { path: '*', element: <Navigate to="/admin/dashboard" replace /> },
];

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          {routes.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
