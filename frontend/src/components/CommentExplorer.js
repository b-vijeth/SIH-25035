/**
 * Comment Explorer Component - Advanced feedback analysis with search, filtering, and explanations
 * Features: Real-time search, sentiment filtering, language detection, confidence scoring, XAI highlights
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Paper,
  Typography,
  Box,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Card,
  CardContent,
  Collapse,
  LinearProgress,
  Tooltip,
  Badge,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Fab
} from '@mui/material';
import {
  Search,
  FilterList,
  ExpandMore,
  ExpandLess,
  Psychology,
  Translate,
  Timeline,
  Download,
  Visibility,
  Edit,
  Flag,
  CheckCircle,
  Cancel,
  Lightbulb,
  Analytics
} from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';

const CommentExplorer = () => {
  const { user, hasPermission } = useAuth();
  const [comments, setComments] = useState([]);
  const [filteredComments, setFilteredComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [selectedComment, setSelectedComment] = useState(null);
  const [explanationDialog, setExplanationDialog] = useState(false);

  // Filter states
  const [filters, setFilters] = useState({
    search: '',
    sentiment: 'all',
    language: 'all',
    confidence: 'all',
    dateRange: 'all',
    category: 'all',
    needsModeration: false
  });

  // Load comments data
  useEffect(() => {
    loadComments();
  }, []);

  // Apply filters
  useEffect(() => {
    applyFilters();
  }, [comments, filters]);

  const loadComments = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/comments/analyze', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setComments(data.comments);
      } else {
        // Mock data for demonstration
        const mockComments = generateMockComments();
        setComments(mockComments);
      }
    } catch (error) {
      console.error('Error loading comments:', error);
      const mockComments = generateMockComments();
      setComments(mockComments);
    } finally {
      setLoading(false);
    }
  };

  const generateMockComments = () => {
    const sampleComments = [
      {
        id: 1,
        text: "This new education policy is revolutionary and will transform India's future. The focus on critical thinking and creativity is exactly what we need.",
        original_text: "यह नई शिक्षा नीति क्रांतिकारी है और भारत के भविष्य को बदल देगी।",
        language: 'hi',
        detected_language: 'Hindi',
        sentiment: 'positive',
        sentiment_score: 0.92,
        confidence: 0.95,
        aspects: [
          { aspect: 'education_policy', sentiment: 'positive', score: 0.91 },
          { aspect: 'future_impact', sentiment: 'positive', score: 0.88 },
          { aspect: 'critical_thinking', sentiment: 'positive', score: 0.85 }
        ],
        explanations: {
          key_phrases: ['revolutionary', 'transform', 'exactly what we need'],
          sentiment_reasons: ['Positive language indicating approval', 'Future-focused optimism', 'Strong endorsement']
        },
        metadata: {
          created_at: '2025-09-20T10:30:00Z',
          source: 'policy_portal',
          user_id: 'citizen_001',
          location: 'Delhi',
          needs_moderation: false
        }
      },
      {
        id: 2,
        text: "While the policy has good intentions, the implementation challenges are concerning. Rural areas might struggle with digital infrastructure requirements.",
        language: 'en',
        detected_language: 'English',
        sentiment: 'neutral',
        sentiment_score: 0.45,
        confidence: 0.78,
        aspects: [
          { aspect: 'policy_intentions', sentiment: 'positive', score: 0.75 },
          { aspect: 'implementation', sentiment: 'negative', score: 0.70 },
          { aspect: 'rural_areas', sentiment: 'negative', score: 0.68 }
        ],
        explanations: {
          key_phrases: ['good intentions', 'concerning', 'might struggle'],
          sentiment_reasons: ['Mixed sentiment with both positive and negative aspects', 'Specific concerns about implementation']
        },
        metadata: {
          created_at: '2025-09-21T14:15:00Z',
          source: 'survey',
          user_id: 'educator_045',
          location: 'Rajasthan',
          needs_moderation: false
        }
      },
      {
        id: 3,
        text: "Complete waste of taxpayer money! This policy will destroy traditional education values. Government should focus on basic facilities first.",
        language: 'en',
        detected_language: 'English',
        sentiment: 'negative',
        sentiment_score: 0.15,
        confidence: 0.89,
        aspects: [
          { aspect: 'budget_allocation', sentiment: 'negative', score: 0.85 },
          { aspect: 'traditional_values', sentiment: 'negative', score: 0.82 },
          { aspect: 'basic_facilities', sentiment: 'negative', score: 0.78 }
        ],
        explanations: {
          key_phrases: ['waste', 'destroy', 'should focus'],
          sentiment_reasons: ['Strong negative language', 'Criticism of resource allocation', 'Demands alternative priorities']
        },
        metadata: {
          created_at: '2025-09-22T09:45:00Z',
          source: 'social_media',
          user_id: 'parent_123',
          location: 'Mumbai',
          needs_moderation: true
        }
      }
    ];

    // Generate more mock comments
    const additionalComments = [];
    for (let i = 4; i <= 50; i++) {
      const sentiments = ['positive', 'negative', 'neutral'];
      const languages = ['en', 'hi', 'ta', 'te', 'bn'];
      const sentiment = sentiments[Math.floor(Math.random() * sentiments.length)];
      const lang = languages[Math.floor(Math.random() * languages.length)];
      const locationNames = ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad'];
      
      additionalComments.push({
        id: i,
        text: `Sample comment ${i} expressing ${sentiment} views about the policy implementation and its impact on citizens.`,
        language: lang,
        detected_language: lang === 'en' ? 'English' : lang === 'hi' ? 'Hindi' : 'Regional',
        sentiment,
        sentiment_score: sentiment === 'positive' ? 0.7 + Math.random() * 0.3 :
                        sentiment === 'negative' ? Math.random() * 0.4 :
                        0.4 + Math.random() * 0.2,
        confidence: 0.6 + Math.random() * 0.4,
        aspects: [
          { aspect: 'policy_implementation', sentiment, score: 0.7 + Math.random() * 0.3 },
          { aspect: 'citizen_impact', sentiment, score: 0.6 + Math.random() * 0.3 }
        ],
        explanations: {
          key_phrases: [sentiment === 'positive' ? 'beneficial' : sentiment === 'negative' ? 'problematic' : 'unclear', 'policy'],
          sentiment_reasons: [`${sentiment.charAt(0).toUpperCase() + sentiment.slice(1)} sentiment detected in comment analysis`]
        },
        metadata: {
          created_at: new Date(2025, 8, 20 + Math.floor(Math.random() * 4)).toISOString(),
          source: Math.random() > 0.5 ? 'portal' : 'survey',
          user_id: `user_${i}`,
          location: locationNames[Math.floor(Math.random() * locationNames.length)],
          needs_moderation: Math.random() > 0.8
        }
      });
    }

    return [...sampleComments, ...additionalComments];
  };

  const applyFilters = () => {
    let filtered = [...comments];

    // Search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(comment =>
        comment.text.toLowerCase().includes(searchTerm) ||
        comment.original_text?.toLowerCase().includes(searchTerm)
      );
    }

    // Sentiment filter
    if (filters.sentiment !== 'all') {
      filtered = filtered.filter(comment => comment.sentiment === filters.sentiment);
    }

    // Language filter
    if (filters.language !== 'all') {
      filtered = filtered.filter(comment => comment.language === filters.language);
    }

    // Confidence filter
    if (filters.confidence !== 'all') {
      const [min, max] = filters.confidence.split('-').map(Number);
      filtered = filtered.filter(comment => 
        comment.confidence >= min/100 && comment.confidence <= max/100
      );
    }

    // Moderation filter
    if (filters.needsModeration) {
      filtered = filtered.filter(comment => comment.metadata.needs_moderation);
    }

    setFilteredComments(filtered);
    setPage(0);
  };

  const handleRowExpand = (commentId) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(commentId)) {
      newExpanded.delete(commentId);
    } else {
      newExpanded.add(commentId);
    }
    setExpandedRows(newExpanded);
  };

  const handleExplanationView = (comment) => {
    setSelectedComment(comment);
    setExplanationDialog(true);
  };

  const getSentimentColor = (sentiment, score) => {
    const colors = {
      positive: score > 0.8 ? '#2e7d32' : '#4caf50',
      negative: score < 0.3 ? '#c62828' : '#f44336',
      neutral: '#2196f3'
    };
    return colors[sentiment] || '#757575';
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return '#4caf50';
    if (confidence >= 0.6) return '#ff9800';
    return '#f44336';
  };

  const highlightKeyPhrases = (text, phrases) => {
    if (!phrases || phrases.length === 0) return text;
    
    let highlightedText = text;
    phrases.forEach(phrase => {
      const regex = new RegExp(`(${phrase})`, 'gi');
      highlightedText = highlightedText.replace(regex, 
        `<mark style="background-color: #ffeb3b; padding: 1px 3px; border-radius: 2px;">$1</mark>`
      );
    });
    
    return <span dangerouslySetInnerHTML={{ __html: highlightedText }} />;
  };

  const paginatedComments = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredComments.slice(start, start + rowsPerPage);
  }, [filteredComments, page, rowsPerPage]);

  return (
    <Paper sx={{ p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6" color="primary" fontWeight={600}>
          💬 Comment Explorer & Analysis
        </Typography>
        
        <Box display="flex" gap={1}>
          <Badge badgeContent={filteredComments.filter(c => c.metadata.needs_moderation).length} color="error">
            <Button
              variant="outlined"
              startIcon={<Flag />}
              size="small"
              onClick={() => setFilters(prev => ({ ...prev, needsModeration: !prev.needsModeration }))}
              color={filters.needsModeration ? "primary" : "inherit"}
            >
              Needs Moderation
            </Button>
          </Badge>
          
          <Button
            variant="outlined"
            startIcon={<Download />}
            size="small"
            disabled={!hasPermission('export')}
          >
            Export
          </Button>
        </Box>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                placeholder="Search comments..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  )
                }}
                size="small"
              />
            </Grid>
            
            <Grid item xs={6} md={2}>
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
            
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Language</InputLabel>
                <Select
                  value={filters.language}
                  onChange={(e) => setFilters(prev => ({ ...prev, language: e.target.value }))}
                  label="Language"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="en">English</MenuItem>
                  <MenuItem value="hi">Hindi</MenuItem>
                  <MenuItem value="ta">Tamil</MenuItem>
                  <MenuItem value="te">Telugu</MenuItem>
                  <MenuItem value="bn">Bengali</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Confidence</InputLabel>
                <Select
                  value={filters.confidence}
                  onChange={(e) => setFilters(prev => ({ ...prev, confidence: e.target.value }))}
                  label="Confidence"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="80-100">High (80-100%)</MenuItem>
                  <MenuItem value="60-79">Medium (60-79%)</MenuItem>
                  <MenuItem value="0-59">Low (0-59%)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={6} md={3}>
              <Typography variant="body2" color="textSecondary">
                Showing {filteredComments.length} of {comments.length} comments
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Comments Table */}
      {loading && <LinearProgress sx={{ mb: 2 }} />}
      
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
              <TableCell width="40"></TableCell>
              <TableCell width="45%">Comment</TableCell>
              <TableCell width="15%">Sentiment</TableCell>
              <TableCell width="12%">Language</TableCell>
              <TableCell width="12%">Confidence</TableCell>
              <TableCell width="15%">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedComments.map((comment) => (
              <React.Fragment key={comment.id}>
                {/* Main Row */}
                <TableRow hover>
                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={() => handleRowExpand(comment.id)}
                    >
                      {expandedRows.has(comment.id) ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  </TableCell>
                  
                  <TableCell>
                    <Box>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        {highlightKeyPhrases(comment.text.length > 150 ? 
                          comment.text.substring(0, 150) + '...' : comment.text,
                          comment.explanations.key_phrases
                        )}
                      </Typography>
                      
                      {comment.metadata.needs_moderation && (
                        <Chip
                          label="Needs Review"
                          size="small"
                          color="warning"
                          icon={<Flag />}
                          sx={{ mr: 1 }}
                        />
                      )}
                      
                      <Typography variant="caption" color="textSecondary">
                        {new Date(comment.metadata.created_at).toLocaleDateString()} • 
                        {comment.metadata.location}
                      </Typography>
                    </Box>
                  </TableCell>
                  
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Chip
                        label={comment.sentiment}
                        size="small"
                        sx={{
                          bgcolor: getSentimentColor(comment.sentiment, comment.sentiment_score),
                          color: 'white',
                          fontWeight: 'bold'
                        }}
                      />
                      <Typography variant="caption">
                        {(comment.sentiment_score * 100).toFixed(0)}%
                      </Typography>
                    </Box>
                  </TableCell>
                  
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Translate fontSize="small" />
                      <Typography variant="body2">
                        {comment.detected_language}
                      </Typography>
                    </Box>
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
                            bgcolor: getConfidenceColor(comment.confidence)
                          }
                        }}
                      />
                      <Typography variant="caption">
                        {(comment.confidence * 100).toFixed(0)}%
                      </Typography>
                    </Box>
                  </TableCell>
                  
                  <TableCell>
                    <Box display="flex" gap={0.5}>
                      <Tooltip title="View AI Explanation">
                        <IconButton
                          size="small"
                          onClick={() => handleExplanationView(comment)}
                        >
                          <Psychology />
                        </IconButton>
                      </Tooltip>
                      
                      {hasPermission && hasPermission('moderate') && comment.metadata.needs_moderation && (
                        <>
                          <Tooltip title="Approve">
                            <IconButton size="small" color="success">
                              <CheckCircle />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Edit">
                            <IconButton size="small" color="primary">
                              <Edit />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
                
                {/* Expanded Row */}
                <TableRow>
                  <TableCell colSpan={6} sx={{ py: 0 }}>
                    <Collapse in={expandedRows.has(comment.id)}>
                      <Box py={2}>
                        <Grid container spacing={2}>
                          <Grid item xs={12} md={6}>
                            <Typography variant="subtitle2" gutterBottom>
                              📊 Aspect Analysis
                            </Typography>
                            {comment.aspects.map((aspect, idx) => (
                              <Box key={idx} display="flex" alignItems="center" gap={2} mb={1}>
                                <Typography variant="body2" sx={{ minWidth: 120 }}>
                                  {aspect.aspect.replace('_', ' ')}:
                                </Typography>
                                <Chip
                                  label={aspect.sentiment}
                                  size="small"
                                  sx={{
                                    bgcolor: getSentimentColor(aspect.sentiment, aspect.score),
                                    color: 'white'
                                  }}
                                />
                                <LinearProgress
                                  variant="determinate"
                                  value={aspect.score * 100}
                                  sx={{ width: 60, height: 4 }}
                                />
                              </Box>
                            ))}
                          </Grid>
                          
                          <Grid item xs={12} md={6}>
                            <Typography variant="subtitle2" gutterBottom>
                              🔍 AI Reasoning
                            </Typography>
                            {comment.explanations.sentiment_reasons.map((reason, idx) => (
                              <Typography key={idx} variant="body2" sx={{ mb: 0.5 }}>
                                • {reason}
                              </Typography>
                            ))}
                          </Grid>
                        </Grid>
                      </Box>
                    </Collapse>
                  </TableCell>
                </TableRow>
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        component="div"
        count={filteredComments.length}
        page={page}
        onPageChange={(e, newPage) => setPage(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        rowsPerPageOptions={[5, 10, 25, 50]}
      />

      {/* AI Explanation Dialog */}
      <Dialog
        open={explanationDialog}
        onClose={() => setExplanationDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <Lightbulb color="primary" />
            AI Analysis Explanation
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedComment && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Comment Analysis
              </Typography>
              <Paper sx={{ p: 2, mb: 2, bgcolor: '#f9f9f9' }}>
                <Typography variant="body1">
                  {highlightKeyPhrases(selectedComment.text, selectedComment.explanations.key_phrases)}
                </Typography>
              </Paper>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom>
                    🎯 Key Phrases Detected
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={1}>
                    {selectedComment.explanations.key_phrases.map((phrase, idx) => (
                      <Chip key={idx} label={phrase} variant="outlined" size="small" />
                    ))}
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom>
                    🧠 AI Reasoning
                  </Typography>
                  {selectedComment.explanations.sentiment_reasons.map((reason, idx) => (
                    <Typography key={idx} variant="body2" sx={{ mb: 1 }}>
                      {idx + 1}. {reason}
                    </Typography>
                  ))}
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExplanationDialog(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default CommentExplorer;
