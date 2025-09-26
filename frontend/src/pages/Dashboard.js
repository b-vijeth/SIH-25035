import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  AppBar,
  Toolbar,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Badge,
  Alert,
  Snackbar,
  Chip,
  Paper,
  Button
} from '@mui/material';
import {
  AccountCircle,
  Notifications,
  ExitToApp,
  Dashboard as DashboardIcon,
  Assessment,
  People,
  Security
} from '@mui/icons-material';
import SummaryStats from '../components/SummaryStats';
import SentimentChart from '../components/SentimentChart';
import TimelineChart from '../components/TimelineChart';
import WordCloudComponent from '../components/WordCloud';
import AspectChart from '../components/AspectChart';
import CommentExplorer from '../components/CommentExplorer';
import LanguageMonitor from '../components/LanguageMonitor';
import { useAuth } from '../hooks/useAuth';

function Dashboard() {
  const { user, logout, hasPermission } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [dashboardData, setDashboardData] = useState({
    totalComments: 0,
    sentimentDistribution: { positive: 0, neutral: 0, negative: 0 },
    languageDistribution: {},
    moderationQueue: 0
  });

  useEffect(() => {
    // Check if user has required permissions
    if (!hasPermission('dashboard.view')) {
      setAlertMessage('You do not have permission to view this dashboard');
      setShowAlert(true);
      return;
    }

    loadDashboardData();
    loadNotifications();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setAlertMessage('Error loading dashboard data');
      setShowAlert(true);
    }
  };

  const loadNotifications = async () => {
    try {
      const response = await fetch('/api/notifications', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: '#d32f2f',
      analyst: '#1976d2',
      moderator: '#388e3c'
    };
    return colors[role] || '#666';
  };

  const getRoleIcon = (role) => {
    const icons = {
      admin: <Security />,
      analyst: <Assessment />,
      moderator: <People />
    };
    return icons[role] || <AccountCircle />;
  };

  return (
    <Box sx={{ flexGrow: 1, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', minHeight: '100vh' }}>
      {/* Government Header */}
      <AppBar position="static" sx={{ 
        background: 'linear-gradient(135deg, #003366 0%, #004080 100%)',
        boxShadow: '0 4px 20px rgba(0,51,102,0.3)'
      }}>
        <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box
              component="img"
              src="/government-emblem.png"
              alt="Government Emblem"
              sx={{ height: 40, width: 40, mr: 2 }}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#fff' }}>
                🏛️ Government Policy Feedback Analysis
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                Smart India Hackathon 2024 - Secure Multilingual Platform
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* User Role Badge */}
            <Chip
              icon={getRoleIcon(user?.role)}
              label={user?.role?.toUpperCase()}
              size="small"
              sx={{
                backgroundColor: getRoleColor(user?.role),
                color: 'white',
                fontWeight: 600,
                '& .MuiChip-icon': { color: 'white' }
              }}
            />

            {/* Notifications */}
            <IconButton color="inherit">
              <Badge badgeContent={notifications.length} color="error">
                <Notifications />
              </Badge>
            </IconButton>

            {/* User Menu */}
            <IconButton color="inherit" onClick={handleMenuOpen}>
              <Avatar sx={{ bgcolor: getRoleColor(user?.role), width: 32, height: 32 }}>
                {user?.full_name?.charAt(0)}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              PaperProps={{
                sx: { mt: 1, minWidth: 200 }
              }}
            >
              <MenuItem disabled>
                <Box>
                  <Typography variant="subtitle2">{user?.full_name}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    {user?.email}
                  </Typography>
                </Box>
              </MenuItem>
              <MenuItem onClick={handleLogout}>
                <ExitToApp sx={{ mr: 1 }} />
                Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Dashboard Content */}
      <Box sx={{ p: 3 }}>
        {/* Quick Stats Banner */}
        <Paper sx={{ 
          p: 3, 
          mb: 3, 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          borderRadius: 2
        }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={3}>
              <Box textAlign="center">
                <Typography variant="h3" fontWeight={700}>
                  {dashboardData.totalComments.toLocaleString()}
                </Typography>
                <Typography variant="subtitle1">Total Comments Analyzed</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box textAlign="center">
                <Typography variant="h4" fontWeight={600} color="#4caf50">
                  {Math.round((dashboardData.sentimentDistribution.positive / dashboardData.totalComments) * 100) || 0}%
                </Typography>
                <Typography variant="subtitle1">Positive Sentiment</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box textAlign="center">
                <Typography variant="h4" fontWeight={600} color="#ff9800">
                  {Math.round((dashboardData.sentimentDistribution.neutral / dashboardData.totalComments) * 100) || 0}%
                </Typography>
                <Typography variant="subtitle1">Neutral Sentiment</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box textAlign="center">
                <Typography variant="h4" fontWeight={600} color="#f44336">
                  {Math.round((dashboardData.sentimentDistribution.negative / dashboardData.totalComments) * 100) || 0}%
                </Typography>
                <Typography variant="subtitle1">Negative Sentiment</Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* Main Dashboard Grid */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <SummaryStats />
          </Grid>
          <Grid item xs={12} md={4}>
            <SentimentChart />
          </Grid>
          <Grid item xs={12} md={4}>
            <TimelineChart />
          </Grid>
          <Grid item xs={12} md={6}>
            <WordCloudComponent />
          </Grid>
          <Grid item xs={12} md={6}>
            <AspectChart />
          </Grid>
          <Grid item xs={12} md={8}>
            <CommentExplorer />
          </Grid>
          <Grid item xs={12} md={4}>
            <LanguageMonitor />
          </Grid>
        </Grid>

        {/* Moderation Alert */}
        {dashboardData.moderationQueue > 0 && hasPermission('comments.moderate') && (
          <Paper sx={{ 
            position: 'fixed', 
            bottom: 20, 
            right: 20, 
            p: 2, 
            background: '#ff5722',
            color: 'white',
            borderRadius: 2,
            zIndex: 1000
          }}>
            <Typography variant="body2">
              {dashboardData.moderationQueue} comments pending moderation
            </Typography>
            <Button 
              size="small" 
              variant="contained" 
              sx={{ mt: 1, bgcolor: 'rgba(255,255,255,0.2)' }}
              onClick={() => window.location.href = '/moderation'}
            >
              Review Now
            </Button>
          </Paper>
        )}
      </Box>

      {/* Alert Snackbar */}
      <Snackbar
        open={showAlert}
        autoHideDuration={6000}
        onClose={() => setShowAlert(false)}
      >
        <Alert severity="error" onClose={() => setShowAlert(false)}>
          {alertMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default Dashboard;
