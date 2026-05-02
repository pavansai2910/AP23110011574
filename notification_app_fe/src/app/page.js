"use client";

import React, { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, Tabs, Tab, CircularProgress, 
  Select, MenuItem, FormControl, InputLabel, Paper, AppBar, Toolbar, TextField 
} from '@mui/material';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import { fetchNotifications, processPriorityInbox } from '@/utils/api';
import NotificationItem from '@/components/NotificationItem';

export default function Home() {
  const [tabValue, setTabValue] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');
  const [readState, setReadState] = useState({});
  const [priorityLimit, setPriorityLimit] = useState(10);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load read state from local storage
    const storedReadState = localStorage.getItem('notificationsReadState');
    if (storedReadState) {
      try {
        setReadState(JSON.parse(storedReadState));
      } catch (e) {
        console.error("Failed to parse read state", e);
      }
    }

    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    // Fetch a good amount to have enough for priority
    const data = await fetchNotifications(50, 1, filterType === 'All' ? null : filterType);
    setNotifications(data);
    setLoading(false);
  };

  useEffect(() => {
    if (mounted) {
      loadData();
    }
  }, [filterType, mounted]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleFilterChange = (event) => {
    setFilterType(event.target.value);
  };

  const markAsRead = (id) => {
    const newState = { ...readState, [id]: true };
    setReadState(newState);
    localStorage.setItem('notificationsReadState', JSON.stringify(newState));
  };

  const displayedNotifications = tabValue === 0 
    ? notifications 
    : processPriorityInbox(notifications.filter(n => !readState[n.ID]), priorityLimit || 10);

  if (!mounted) return null;

  return (
    <Box sx={{ flexGrow: 1, minHeight: '100vh', bgcolor: '#f5f5f5' }}>
      <AppBar position="static" elevation={0} sx={{ bgcolor: '#1976d2' }}>
        <Toolbar>
          <NotificationsActiveIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            Campus Notifications Platform
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={2} sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'white' }}>
            <Tabs value={tabValue} onChange={handleTabChange} variant="fullWidth">
              <Tab label="All Notifications" />
              <Tab label="Priority Inbox" sx={{ fontWeight: 'bold' }} />
            </Tabs>
          </Box>
          
          <Box sx={{ p: 3, bgcolor: 'white' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5" component="h2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                {tabValue === 0 ? 'Recent Updates' : 'Top Priority (Unread)'}
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2 }}>
                {tabValue === 1 && (
                  <TextField
                    label="Limit"
                    type="number"
                    size="small"
                    value={priorityLimit}
                    onChange={(e) => setPriorityLimit(e.target.value === '' ? '' : Math.max(1, parseInt(e.target.value)))}
                    sx={{ 
                      width: 120,
                      '& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button': {
                        WebkitAppearance: 'none',
                        margin: 0,
                      },
                      '& input[type=number]': {
                        MozAppearance: 'textfield',
                      },
                    }}
                  />
                )}
                
                <FormControl size="small" sx={{ minWidth: 150 }}>
                  <InputLabel>Filter Type</InputLabel>
                  <Select
                    value={filterType}
                    label="Filter Type"
                    onChange={handleFilterChange}
                  >
                    <MenuItem value="All">All Types</MenuItem>
                    <MenuItem value="Placement">Placements</MenuItem>
                    <MenuItem value="Result">Results</MenuItem>
                    <MenuItem value="Event">Events</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
                <CircularProgress />
              </Box>
            ) : displayedNotifications.length > 0 ? (
              <Box>
                {displayedNotifications.map((notification) => (
                  <NotificationItem 
                    key={notification.ID} 
                    notification={notification} 
                    isRead={!!readState[notification.ID]}
                    onMarkRead={markAsRead}
                  />
                ))}
              </Box>
            ) : (
              <Box sx={{ p: 5, textAlign: 'center' }}>
                <Typography variant="body1" color="text.secondary">
                  {tabValue === 1 ? 'You are all caught up on priority notifications!' : 'No notifications found.'}
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
