import React from 'react';
import { Chip } from '@mui/material';
import { serviceColors } from '../../config/dashboardConfig.js';

export default function ServiceChip({ serviceName, size = 'small' }) {
  const colors = serviceColors[serviceName] || { bg: '#E0F2F1', text: '#004D40' };
  return (
    <Chip
      label={serviceName}
      size={size}
      sx={{
        backgroundColor: colors.bg,
        color: colors.text,
        fontWeight: 600,
        fontSize: '0.72rem',
        height: 24,
        border: 'none',
      }}
    />
  );
}
