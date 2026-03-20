import React from 'react';
import { Chip } from '@mui/material';
import { statusColors } from '../../config/dashboardConfig.js';

export default function StatusChip({ status, size = 'small' }) {
  const colors = statusColors[status] || { bg: '#f5f5f5', text: '#424242', border: '#e0e0e0' };
  return (
    <Chip
      label={status}
      size={size}
      sx={{
        backgroundColor: colors.bg,
        color: colors.text,
        border: `1px solid ${colors.border}`,
        fontWeight: 600,
        fontSize: '0.72rem',
        height: 24,
      }}
    />
  );
}
