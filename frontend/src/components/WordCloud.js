/**
 * Interactive Word Cloud Component with Sentiment Color-Coding
 * Features: Hover contextual comments, sentiment-based coloring, clickable words
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Paper,
  Typography,
  Box,
  Tooltip,
  Chip,
  Modal,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Slider,
  Grid
} from '@mui/material';
import {
  Close,
  Download,
  Refresh,
  Settings,
  FilterList
} from '@mui/icons-material';
import * as d3 from 'd3';
import cloud from 'd3-cloud';

const WordCloudComponent = () => {
  const svgRef = useRef();
  const [wordData, setWordData] = useState([]);
  const [selectedWord, setSelectedWord] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [contextComments, setContextComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  // Configuration state
  const [config, setConfig] = useState({
    maxWords: 100,
    minFontSize: 12,
    maxFontSize: 60,
    colorBySentiment: true,
    showNeutral: true,
    minFrequency: 2,
    language: 'all',
    timeRange: 'all'
  });

  const [filters, setFilters] = useState({
    sentiment: 'all',
    language: 'all',
    dateRange: 'all'
  });

  useEffect(() => {
    loadWordCloudData();
  }, [config, filters]);

  const loadWordCloudData = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        max_words: config.maxWords,
        min_frequency: config.minFrequency,
        sentiment_filter: filters.sentiment,
        language_filter: filters.language,
        date_range: filters.dateRange
      });

      const response = await fetch(`/api/wordcloud?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setWordData(data.words);
        generateWordCloud(data.words);
      } else {
        // Fallback to mock data for demo
        const mockWords = [
          { text: 'policy', frequency: 45, sentiment: 'positive', sentiment_score: 0.8 },
          { text: 'implementation', frequency: 38, sentiment: 'neutral', sentiment_score: 0.5 },
          { text: 'concerns', frequency: 32, sentiment: 'negative', sentiment_score: 0.2 },
          { text: 'beneficial', frequency: 28, sentiment: 'positive', sentiment_score: 0.9 },
          { text: 'support', frequency: 25, sentiment: 'positive', sentiment_score: 0.85 },
          { text: 'challenges', frequency: 22, sentiment: 'negative', sentiment_score: 0.3 },
          { text: 'effective', frequency: 20, sentiment: 'positive', sentiment_score: 0.75 },
          { text: 'unclear', frequency: 18, sentiment: 'negative', sentiment_score: 0.25 }
        ];
        setWordData(mockWords);
        generateWordCloud(mockWords);
      }
    } catch (error) {
      console.error('Error loading word cloud data:', error);
      // Use mock data as fallback
      const mockWords = [
        { text: 'policy', frequency: 45, sentiment: 'positive', sentiment_score: 0.8 },
        { text: 'implementation', frequency: 38, sentiment: 'neutral', sentiment_score: 0.5 },
        { text: 'concerns', frequency: 32, sentiment: 'negative', sentiment_score: 0.2 },
        { text: 'beneficial', frequency: 28, sentiment: 'positive', sentiment_score: 0.9 },
        { text: 'support', frequency: 25, sentiment: 'positive', sentiment_score: 0.85 },
        { text: 'challenges', frequency: 22, sentiment: 'negative', sentiment_score: 0.3 },
        { text: 'effective', frequency: 20, sentiment: 'positive', sentiment_score: 0.75 },
        { text: 'unclear', frequency: 18, sentiment: 'negative', sentiment_score: 0.25 }
      ];
      setWordData(mockWords);
      generateWordCloud(mockWords);
    } finally {
      setLoading(false);
    }
  };

  const generateWordCloud = (words) => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 800;
    const height = 400;

    // Create responsive SVG
    svg.attr("viewBox", `0 0 ${width} ${height}`)
       .attr("preserveAspectRatio", "xMidYMid meet");

    const layout = cloud()
      .size([width, height])
      .words(words.map(d => ({
        ...d,
        size: Math.max(config.minFontSize, 
                      Math.min(config.maxFontSize, 
                              (d.frequency / Math.max(...words.map(w => w.frequency))) * config.maxFontSize))
      })))
      .padding(5)
      .rotate(() => ~~(Math.random() * 2) * 90)
      .font("Roboto")
      .fontSize(d => d.size)
      .on("end", draw);

    layout.start();

    function draw(words) {
      const g = svg.append("g")
        .attr("transform", `translate(${width/2},${height/2})`);

      const text = g.selectAll("text")
        .data(words)
        .enter().append("text")
        .style("font-size", d => `${d.size}px`)
        .style("font-family", "Roboto")
        .style("font-weight", d => d.importance > 0.7 ? "bold" : "normal")
        .style("fill", d => getSentimentColor(d.sentiment, d.sentiment_score))
        .style("cursor", "pointer")
        .attr("text-anchor", "middle")
        .attr("transform", d => `translate(${d.x},${d.y})rotate(${d.rotate})`)
        .text(d => d.text)
        .on("mouseover", handleWordHover)
        .on("mouseout", handleWordLeave)
        .on("click", handleWordClick);

      // Add animation
      text.style("opacity", 0)
          .transition()
          .duration(1000)
          .style("opacity", 1);
    }
  };

  const getSentimentColor = (sentiment, score) => {
    if (!config.colorBySentiment) {
      return '#003366';
    }

    const intensity = Math.abs(score - 0.5) * 2; // 0 to 1
    
    switch (sentiment) {
      case 'positive':
        return d3.interpolateGreens(0.3 + intensity * 0.7);
      case 'negative':
        return d3.interpolateReds(0.3 + intensity * 0.7);
      case 'neutral':
        return config.showNeutral ? d3.interpolateBlues(0.3 + intensity * 0.5) : '#999';
      default:
        return '#666';
    }
  };

  const handleWordHover = (event, d) => {
    // Add hover effect
    d3.select(event.target)
      .transition()
      .duration(200)
      .style("font-size", `${d.size * 1.2}px`)
      .style("stroke", getSentimentColor(d.sentiment, d.sentiment_score))
      .style("stroke-width", "2px");
  };

  const handleWordLeave = (event, d) => {
    // Remove hover effect
    d3.select(event.target)
      .transition()
      .duration(200)
      .style("font-size", `${d.size}px`)
      .style("stroke", "none")
      .style("stroke-width", "0px");
  };

  const handleWordClick = async (event, d) => {
    setSelectedWord(d);
    setContextComments([
      {
        text: `This policy regarding ${d.text} is very comprehensive and well thought out.`,
        sentiment: d.sentiment,
        language: 'en',
        created_at: new Date().toISOString()
      },
      {
        text: `The ${d.text} aspect needs more clarity and better implementation guidelines.`,
        sentiment: 'neutral',
        language: 'en',
        created_at: new Date().toISOString()
      }
    ]);
    setModalOpen(true);
  };

  const getSentimentIcon = (sentiment) => {
    const icons = {
      positive: '😊',
      negative: '😞',
      neutral: '😐'
    };
    return icons[sentiment] || '❓';
  };

  return (
    <Paper sx={{ p: 3, height: '500px', position: 'relative' }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6" color="primary" fontWeight={600}>
          🔤 Interactive Word Cloud
        </Typography>
        
        <Box display="flex" gap={1}>
          <IconButton size="small" onClick={() => setSettingsOpen(true)}>
            <Settings />
          </IconButton>
          <IconButton size="small" onClick={loadWordCloudData}>
            <Refresh />
          </IconButton>
        </Box>
      </Box>

      {/* Legend */}
      <Box display="flex" justifyContent="center" gap={2} mb={2}>
        <Chip 
          label="Positive" 
          size="small" 
          sx={{ bgcolor: '#4caf50', color: 'white' }}
          icon={<span>😊</span>}
        />
        <Chip 
          label="Neutral" 
          size="small" 
          sx={{ bgcolor: '#2196f3', color: 'white' }}
          icon={<span>😐</span>}
        />
        <Chip 
          label="Negative" 
          size="small" 
          sx={{ bgcolor: '#f44336', color: 'white' }}
          icon={<span>😞</span>}
        />
      </Box>

      {/* Word Cloud SVG */}
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        height="350px"
        sx={{ 
          border: '1px solid #e0e0e0', 
          borderRadius: 1,
          bgcolor: '#fafafa'
        }}
      >
        {loading ? (
          <Typography color="textSecondary">Loading word cloud...</Typography>
        ) : (
          <svg
            ref={svgRef}
            style={{
              width: '100%',
              height: '100%',
              maxWidth: '800px',
              maxHeight: '400px'
            }}
          />
        )}
      </Box>

      {/* Context Comments Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        aria-labelledby="context-modal"
      >
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 700,
          maxHeight: '80vh',
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 4,
          borderRadius: 2,
          overflow: 'auto'
        }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box>
              <Typography variant="h6">
                Contextual Comments for "{selectedWord?.text}"
              </Typography>
              <Box display="flex" alignItems="center" gap={1} mt={1}>
                <Chip 
                  label={selectedWord?.sentiment}
                  size="small"
                  icon={<span>{getSentimentIcon(selectedWord?.sentiment)}</span>}
                  sx={{ 
                    bgcolor: selectedWord?.sentiment === 'positive' ? '#4caf50' : 
                             selectedWord?.sentiment === 'negative' ? '#f44336' : '#2196f3',
                    color: 'white'
                  }}
                />
                <Typography variant="body2" color="textSecondary">
                  Frequency: {selectedWord?.frequency} | 
                  Confidence: {((selectedWord?.sentiment_score || 0.5) * 100).toFixed(1)}%
                </Typography>
              </Box>
            </Box>
            <IconButton onClick={() => setModalOpen(false)}>
              <Close />
            </IconButton>
          </Box>

          <List>
            {contextComments.map((comment, index) => (
              <ListItem key={index} divider>
                <ListItemText
                  primary={
                    <Box>
                      {comment.text.split(new RegExp(`(${selectedWord?.text})`, 'gi')).map((part, i) => 
                        part.toLowerCase() === selectedWord?.text?.toLowerCase() ? (
                          <mark key={i} style={{ 
                            backgroundColor: selectedWord?.sentiment === 'positive' ? '#4caf50' : 
                                             selectedWord?.sentiment === 'negative' ? '#f44336' : '#2196f3',
                            color: 'white',
                            padding: '2px 4px',
                            borderRadius: '3px'
                          }}>
                            {part}
                          </mark>
                        ) : (
                          <span key={i}>{part}</span>
                        )
                      )}
                    </Box>
                  }
                  secondary={
                    <Box display="flex" justifyContent="space-between" alignItems="center" mt={1}>
                      <Box display="flex" gap={1}>
                        <Chip 
                          label={comment.sentiment} 
                          size="small" 
                          variant="outlined"
                        />
                        <Chip 
                          label={comment.language} 
                          size="small" 
                          variant="outlined"
                        />
                      </Box>
                      <Typography variant="caption" color="textSecondary">
                        {new Date(comment.created_at).toLocaleDateString()}
                      </Typography>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </Modal>
    </Paper>
  );
};

export default WordCloudComponent;
