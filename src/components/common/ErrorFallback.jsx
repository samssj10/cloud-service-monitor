import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export default function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#F4F6F8',
        p: 3,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          p: 5,
          maxWidth: 480,
          textAlign: 'center',
        }}
      >
        <ErrorOutlineIcon sx={{ fontSize: 48, color: '#D32F2F', mb: 2 }} />
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
          Something went wrong
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          An unexpected error occurred. The details are shown below.
        </Typography>
        <Box
          component="pre"
          sx={{
            backgroundColor: '#F8FAFC',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            p: 1.5,
            fontSize: '0.75rem',
            color: '#C62828',
            textAlign: 'left',
            overflowX: 'auto',
            mb: 3,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {error.message}
        </Box>
        <Button variant="contained" onClick={resetErrorBoundary} sx={{ textTransform: 'none', fontWeight: 600 }}>
          Reload Application
        </Button>
      </Paper>
    </Box>
  );
}
