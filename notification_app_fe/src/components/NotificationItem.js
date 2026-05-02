"use client";

import React from 'react';
import { Card, CardContent, Typography, Chip, Box, IconButton, Tooltip } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EventIcon from '@mui/icons-material/Event';
import WorkIcon from '@mui/icons-material/Work';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { format, parseISO } from 'date-fns';

const getTypeIcon = (type) => {
  switch (type) {
    case 'Placement': return <WorkIcon fontSize="small" />;
    case 'Result': return <AssessmentIcon fontSize="small" />;
    case 'Event': return <EventIcon fontSize="small" />;
    default: return <EventIcon fontSize="small" />;
  }
};

const getTypeColor = (type) => {
  switch (type) {
    case 'Placement': return 'primary';
    case 'Result': return 'secondary';
    case 'Event': return 'info';
    default: return 'default';
  }
};

export default function NotificationItem({ notification, isRead, onMarkRead }) {
  // Safe date parsing in case format is exactly like "2026-04-22 17:51:30"
  let dateObj;
  try {
    const timeString = notification.Timestamp.replace(' ', 'T');
    dateObj = parseISO(timeString);
  } catch (e) {
    dateObj = new Date();
  }
  
  const formattedDate = !isNaN(dateObj) ? format(dateObj, "MMM dd, yyyy 'at' hh:mm a") : notification.Timestamp;

  return (
    <Card 
      variant="outlined" 
      sx={{ 
        mb: 2, 
        position: 'relative',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 3
        },
        borderLeft: isRead ? '4px solid #e0e0e0' : `4px solid ${getTypeColor(notification.Type) === 'primary' ? '#1976d2' : getTypeColor(notification.Type) === 'secondary' ? '#9c27b0' : '#0288d1'}`,
        backgroundColor: isRead ? '#fafafa' : '#ffffff'
      }}
    >
      <CardContent sx={{ pb: '16px !important', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, gap: 1 }}>
            <Chip 
              icon={getTypeIcon(notification.Type)} 
              label={notification.Type} 
              color={getTypeColor(notification.Type)}
              size="small" 
              variant={isRead ? "outlined" : "filled"}
            />
            {!isRead && (
              <Chip 
                label="New" 
                color="error" 
                size="small" 
                sx={{ height: 20, fontSize: '0.7rem', fontWeight: 'bold' }} 
              />
            )}
          </Box>
          <Typography variant="body1" component="div" sx={{ fontWeight: isRead ? 'normal' : 'bold', color: isRead ? 'text.secondary' : 'text.primary' }}>
            {notification.Message}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
            {formattedDate}
          </Typography>
        </Box>
        <Box>
          {!isRead && (
            <Tooltip title="Mark as read">
              <IconButton color="success" onClick={() => onMarkRead(notification.ID)} size="small">
                <CheckCircleIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
