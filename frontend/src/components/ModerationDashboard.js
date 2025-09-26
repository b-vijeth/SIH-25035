/**
 * Moderation Dashboard - Human-in-the-loop moderation system
 * Features: Review queue, approve/edit/reject actions, confidence-based filtering
 */

import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Badge,
  Alert,
  Tabs,
  Tab,
  LinearProgress,
  Tooltip,
  Switch,
  FormControlLabel,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction
} from '@mui/material';
import {
  Flag,
  CheckCircle,
  Cancel,
  Edit,
  Visibility,
  Warning,
  Schedule,
  Person,
  Analytics,
  FilterList,
  Download,
  Refresh,
  History,
  Psychology,
  Comment,
  ThumbUp,
  ThumbDown,
  QuestionMark
} from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';
import XAIExplainer from './XAIExplainer';

const ModerationDashboard = () => {
  const { user, hasPermission } = useAuth();
  const [moderationQueue, setModerationQueue] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedComment, setSelectedComment] = useState(null);
  const [editDialog, setEditDialog] = useState(false);
  const [xaiDialog, setXaiDialog] = useState(false);
  const [editedText, setEditedText] = useState('');
  const [moderationReason, setModerationReason] = useState('');
  const [currentTab, setCurrentTab] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Statistics
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    edited: 0,
    total_processed_today: 0,
    avg_processing_time: 0
  });

  // Filters
  const [filters, setFilters] = useState({
    confidence_threshold: 0.7,
    sentiment: 'all',
    priority: 'all',
    date_range: 'today',
    show_only_flagged: false
  });

  useEffect(() => {
    loadModerationData();
    loadStats();
  }, [filters, currentTab]);

  const loadModerationData = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        status: getStatusFromTab(currentTab),
        confidence_lt: filters.confidence_threshold.toString(),
        sentiment: filters.sentiment,
        date_range: filters.date_range,
        flagged_only: filters.show_only_flagged.toString()
      });

      const response = await fetch(`/api/moderation/queue?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setModerationQueue(data.comments);
      } else {
        // Generate mock data
        setModerationQueue(generateMockModerationData());
      }
    } catch (error) {
      console.error('Error loading moderation data:', error);
      setModerationQueue(generateMockModerationData());
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await fetch('/api/moderation/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else {
        setStats({
          pending: 23,
          approved: 156,
          rejected: 12,
          edited: 34,
          total_processed_today: 45,
          avg_processing_time: 2.3
        });
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const generateMockModerationData = () => {
    return [
      {
        id: 1,
        text: "This policy is absolutely terrible and will destroy our education system completely!",
        original_text: "This policy is absolutely terrible and will destroy our education system completely!",
        sentiment: 'negative',
        sentiment_score: 0.15,
        confidence: 0.65,
        language: 'en',
        detected_language: 'English',
        flagged_reasons: ['Strong negative language', 'Potentially inflammatory'],
        priority: 'high',
        created_at: '2025-09-24T10:30:00Z',
        flagged_at: '2025-09-24T10:31:00Z',
        status: 'pending',
        source: 'policy_portal',
        user_location: 'Mumbai',
        moderator_notes: '',
        ai_confidence_issues: ['Extreme sentiment detected', 'Multiple negative keywords']
      },
      {
        id: 2,
        text: "Government should focus on improving basic infrastructure before implementing new policies.",
        sentiment: 'neutral',
        sentiment_score: 0.45,
        confidence: 0.58,
        language: 'en',
        detected_language: 'English',
        flagged_reasons: ['Low confidence score'],
        priority: 'medium',
        created_at: '2025-09-24T09:15:00Z',
        flagged_at: '2025-09-24T09:16:00Z',
        status: 'pending',
        source: 'survey',
        user_location: 'Delhi',
        moderator_notes: '',
        ai_confidence_issues: ['Ambiguous sentiment indicators']
      },
      {
        id: 3,
        text: "यह नीति बहुत अच्छी है लेकिन implementation के लिए proper planning चाहिए।",
        sentiment: 'positive',
        sentiment_score: 0.72,
        confidence: 0.69,
        language: 'hi',
        detected_language: 'Hindi',
        flagged_reasons: ['Code-mixing detected', 'Language ambiguity'],
        priority: 'low',
        created_at: '2025-09-24T08:45:00Z',
        flagged_at: '2025-09-24T08:46:00Z',
        status: 'pending',
        source: 'social_media',
        user_location: 'Jaipur',
        moderator_notes: '',
        ai_confidence_issues: ['Mixed language usage', 'Cultural context needed']
      }
    ];
  };

  const getStatusFromTab = (tabIndex) => {
    const statuses = ['pending', 'approved', 'rejected', 'edited'];
    return statuses[tabIndex] || 'pending';
  };

  const handleModeration = async (commentId, action, newText = null, reason = '') => {
    try {
      const response = await fetch('/api/moderation/action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getToken()}`
        },
        body: JSON.stringify({
          comment_id: commentId,
          action,
          new_text: newText,
          reason,
          moderator_id: user.id
        })
      });

      if (response.ok) {
        // Remove from current queue
        setModerationQueue(prev => prev.filter(c => c.id !== commentId));
        loadStats(); // Refresh stats
        
        // Show success message
        console.log(`Comment ${action} successfully`);
      }
    } catch (error) {
      console.error('Error performing moderation action:', error);
    }
  };

  const handleApprove = (comment) => {
    handleModeration(comment.id, 'approve', null, 'Content verified as appropriate');
  };

  const handleReject = (comment) => {
    handleModeration(comment.id, 'reject', null, 'Content flagged as inappropriate');
  };

  const handleEdit = () => {
    if (selectedComment && editedText) {
      handleModeration(
        selectedComment.id, 
        'edit', 
        editedText, 
        moderationReason || 'Content edited for clarity/appropriateness'
      );
      setEditDialog(false);
      setEditedText('');
      setModerationReason('');
      setSelectedComment(null);
    }
  };

  const openEditDialog = (comment) => {
    setSelectedComment(comment);
    setEditedText(comment.text);
    setEditDialog(true);
  };

  const openXAIDialog = (comment) => {
    setSelectedComment(comment);
    setXaiDialog(true);
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: '#f44336',
      medium: '#ff9800',
      low: '#4caf50'
    };
    return colors[priority] || '#9e9e9e';
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return <Warning />;
      case 'medium': return <Schedule />;
      case 'low': return <CheckCircle />;
      default: return <QuestionMark />;
    }
  };

  const paginatedComments = moderationQueue.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6" color="primary" fontWeight={600}>
          🛡️ Content Moderation Dashboard
        </Typography>
        
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={loadModerationData}
            size="small"
          >
            Refresh
          </Button>
          <Button
            variant="outlined"
            startIcon={<Download />}
            size="small"
          >
            Export Report
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Badge badgeContent={stats.pending} color="warning">
                <Schedule fontSize="large" color="action" />
              </Badge>
              <Typography variant="h6" sx={{ mt: 1 }}>
                {stats.pending}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Pending Review
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <CheckCircle fontSize="large" sx={{ color: '#4caf50' }} />
              <Typography variant="h6" sx={{ mt: 1 }}>
                {stats.approved}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Approved
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Cancel fontSize="large" sx={{ color: '#f44336' }} />
              <Typography variant="h6" sx={{ mt: 1 }}>
                {stats.rejected}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Rejected
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Edit fontSize="large" sx={{ color: '#2196f3' }} />
              <Typography variant="h6" sx={{ mt: 1 }}>
                {stats.edited}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Edited
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Analytics fontSize="large" color="primary" />
              <Typography variant="h6" sx={{ mt: 1 }}>
                {stats.avg_processing_time}m
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Avg Process Time
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={2}>
              <Typography variant="subtitle2" gutterBottom>
                Confidence Threshold: {filters.confidence_threshold}
              </Typography>
              <Box sx={{ px: 2 }}>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={filters.confidence_threshold}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    confidence_threshold: parseFloat(e.target.value) 
                  }))}
                  style={{ width: '100%' }}
                />
              </Box>
            </Grid>
            
            <Grid item xs={12} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Sentiment</InputLabel>
                <Select
                  value={filters.sentiment}
                  onChange={(e) => setFilters(prev => ({ ...prev, sentiment: e.target.value }))}
                  label="Sentiment"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="positive">Positive</MenuItem>
                  <MenuItem value="neutral">Neutral</MenuItem>
                  <MenuItem value="negative">Negative</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Priority</InputLabel>
                <Select
                  value={filters.priority}
                  onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
                  label="Priority"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="low">Low</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Date Range</InputLabel>
                <Select
                  value={filters.date_range}
                  onChange={(e) => setFilters(prev => ({ ...prev, date_range: e.target.value }))}
                  label="Date Range"
                >
                  <MenuItem value="today">Today</MenuItem>
                  <MenuItem value="week">This Week</MenuItem>
                  <MenuItem value="month">This Month</MenuItem>
                  <MenuItem value="all">All Time</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={
                  <Switch
                    checked={filters.show_only_flagged}
                    onChange={(e) => setFilters(prev => ({ 
                      ...prev, 
                      show_only_flagged: e.target.checked 
                    }))}
                  />
                }
                label="Show only flagged content"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Content Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={currentTab}
          onChange={(e, newTab) => setCurrentTab(newTab)}
          variant="fullWidth"
        >
          <Tab 
            label={
              <Badge badgeContent={stats.pending} color="warning">
                <Box display="flex" alignItems="center" gap={1}>
                  <Schedule />
                  Pending
                </Box>
              </Badge>
            } 
          />
          <Tab 
            label={
              <Box display="flex" alignItems="center" gap={1}>
                <CheckCircle />
                Approved
              </Box>
            } 
          />
          <Tab 
            label={
              <Box display="flex" alignItems="center" gap={1}>
                <Cancel />
                Rejected
              </Box>
            } 
          />
          <Tab 
            label={
              <Box display="flex" alignItems="center" gap={1}>
                <Edit />
                Edited
              </Box>
            } 
          />
        </Tabs>
      </Paper>

      {/* Content Table */}
      {loading && <LinearProgress sx={{ mb: 2 }} />}
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
              <TableCell>Priority</TableCell>
              <TableCell width="40%">Content</TableCell>
              <TableCell>Sentiment</TableCell>
              <TableCell>Confidence</TableCell>
              <TableCell>Flagged Reasons</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedComments.map((comment) => (
              <TableRow key={comment.id} hover>
                <TableCell>
                  <Tooltip title={`Priority: ${comment.priority}`}>
                    <Chip
                      icon={getPriorityIcon(comment.priority)}
                      label={comment.priority}
                      size="small"
                      sx={{ 
                        bgcolor: getPriorityColor(comment.priority),
                        color: 'white'
                      }}
                    />
                  </Tooltip>
                </TableCell>
                
                <TableCell>
                  <Box>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      {comment.text.length > 100 ? 
                        comment.text.substring(0, 100) + '...' : 
                        comment.text
                      }
                    </Typography>
                    
                    <Box display="flex" gap={1} alignItems="center">
                      <Chip 
                        label={comment.detected_language} 
                        size="small" 
                        variant="outlined"
                      />
                      <Typography variant="caption" color="textSecondary">
                        {new Date(comment.created_at).toLocaleDateString()} • 
                        {comment.user_location}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                
                <TableCell>
                  <Chip
                    label={comment.sentiment}
                    size="small"
                    sx={{
                      bgcolor: comment.sentiment === 'positive' ? '#4caf50' :
                               comment.sentiment === 'negative' ? '#f44336' : '#2196f3',
                      color: 'white'
                    }}
                  />
                </TableCell>
                
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <LinearProgress
                      variant="determinate"
                      value={comment.confidence * 100}
                      sx={{
                        width: 60,
                        height: 6,
                        borderRadius: 3,
                        bgcolor: '#e0e0e0',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: comment.confidence >= 0.8 ? '#4caf50' :
                                   comment.confidence >= 0.6 ? '#ff9800' : '#f44336'
                        }
                      }}
                    />
                    <Typography variant="caption">
                      {(comment.confidence * 100).toFixed(0)}%
                    </Typography>
                  </Box>
                </TableCell>
                
                <TableCell>
                  <Box>
                    {comment.flagged_reasons.slice(0, 2).map((reason, idx) => (
                      <Chip
                        key={idx}
                        label={reason}
                        size="small"
                        variant="outlined"
                        sx={{ mr: 0.5, mb: 0.5, fontSize: '0.7rem' }}
                      />
                    ))}
                    {comment.flagged_reasons.length > 2 && (
                      <Chip
                        label={`+${comment.flagged_reasons.length - 2}`}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.7rem' }}
                      />
                    )}
                  </Box>
                </TableCell>
                
                <TableCell>
                  <Box display="flex" gap={0.5}>
                    {currentTab === 0 && ( // Pending tab
                      <>
                        <Tooltip title="Approve">
                          <IconButton
                            size="small"
                            color="success"
                            onClick={() => handleApprove(comment)}
                          >
                            <CheckCircle />
                          </IconButton>
                        </Tooltip>
                        
                        <Tooltip title="Edit Content">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => openEditDialog(comment)}
                          >
                            <Edit />
                          </IconButton>
                        </Tooltip>
                        
                        <Tooltip title="Reject">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleReject(comment)}
                          >
                            <Cancel />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                    
                    <Tooltip title="View AI Explanation">
                      <IconButton
                        size="small"
                        onClick={() => openXAIDialog(comment)}
                      >
                        <Psychology />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        component="div"
        count={moderationQueue.length}
        page={page}
        onPageChange={(e, newPage) => setPage(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        rowsPerPageOptions={[5, 10, 25]}
      />

      {/* Edit Dialog */}
      <Dialog
        open={editDialog}
        onClose={() => setEditDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Edit Content</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Edited Text"
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Moderation Reason"
            value={moderationReason}
            onChange={(e) => setModerationReason(e.target.value)}
            placeholder="Reason for editing (optional)"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Cancel</Button>
          <Button onClick={handleEdit} variant="contained">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* XAI Explanation Dialog */}
      <XAIExplainer
        comment={selectedComment}
        open={xaiDialog}
        onClose={() => setXaiDialog(false)}
      />
    </Box>
  );
};

export default ModerationDashboard;