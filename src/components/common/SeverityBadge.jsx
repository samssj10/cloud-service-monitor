import React from 'react';
import { Box } from '@mui/material';
import { severityColors } from '../../config/dashboardConfig.js';

export default function SeverityBadge({ severity, size = 'small' }) {
  const colors = severityColors[severity] || { bg: '#9e9e9e', text: '#fff' };
  const padding = size === 'small' ? '2px 10px' : '4px 14px';
  const fontSize = size === 'small' ? '0.72rem' : '0.82rem';

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-block',
        backgroundColor: colors.bg,
        color: colors.text,
        borderRadius: '4px',
        padding,
        fontSize,
        fontWeight: 700,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        lineHeight: 1.6,
        whiteSpace: 'nowrap',
      }}
    >
      {severity}
    </Box>
  );
}
