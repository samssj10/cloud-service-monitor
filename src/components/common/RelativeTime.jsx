import React, { useState, useEffect } from 'react';
import { Tooltip, Typography } from '@mui/material';

function getRelativeTime(isoString) {
  const date = new Date(isoString);
  const now = Date.now();
  const diffMs = now - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) {
    const m = Math.floor(diffSec / 60);
    return `${m} minute${m !== 1 ? 's' : ''} ago`;
  }
  if (diffSec < 86400) {
    const h = Math.floor(diffSec / 3600);
    return `${h} hour${h !== 1 ? 's' : ''} ago`;
  }
  const d = Math.floor(diffSec / 86400);
  return `${d} day${d !== 1 ? 's' : ''} ago`;
}

export default function RelativeTime({ isoString, variant = 'body2', sx = {} }) {
  const [label, setLabel] = useState(() => getRelativeTime(isoString));

  useEffect(() => {
    setLabel(getRelativeTime(isoString));
    const id = setInterval(() => {
      setLabel(getRelativeTime(isoString));
    }, 30000);
    return () => clearInterval(id);
  }, [isoString]);

  const fullDate = isoString ? new Date(isoString).toLocaleString() : '';

  return (
    <Tooltip title={fullDate} arrow>
      <Typography
        variant={variant}
        component="span"
        sx={{ cursor: 'default', color: 'text.secondary', ...sx }}
      >
        {label}
      </Typography>
    </Tooltip>
  );
}
