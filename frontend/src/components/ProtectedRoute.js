/**
 * Protected Route Component for Role-Based Access Control
 * Checks user permissions before rendering components
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ children, permission, role }) => {
  const { user, loading, hasPermission, hasRole } = useAuth();

  if (loading) {
    return (
      <Box 
        display="flex" 
        flexDirection="column"
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
        bgcolor="#f5f7fa"
      >
        <CircularProgress size={60} thickness={4} />
        <Typography variant="h6" sx={{ mt: 2, color: '#003366' }}>
          Loading...
        </Typography>
      </Box>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Check role-based access
  if (role && !hasRole(role)) {
    return (
      <Box 
        display="flex" 
        flexDirection="column"
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
        bgcolor="#f5f7fa"
        p={3}
      >
        <Typography variant="h4" color="error" gutterBottom>
          Access Denied
        </Typography>
        <Typography variant="body1" color="textSecondary" textAlign="center">
          You do not have the required role ({role}) to access this page.
        </Typography>
      </Box>
    );
  }

  // Check permission-based access
  if (permission && !hasPermission(permission)) {
    return (
      <Box 
        display="flex" 
        flexDirection="column"
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
        bgcolor="#f5f7fa"
        p={3}
      >
        <Typography variant="h4" color="error" gutterBottom>
          Insufficient Permissions
        </Typography>
        <Typography variant="body1" color="textSecondary" textAlign="center">
          You do not have the required permission ({permission}) to access this page.
        </Typography>
      </Box>
    );
  }

  return children;
};

export default ProtectedRoute;