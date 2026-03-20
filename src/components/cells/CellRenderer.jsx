import React from 'react';
import { Typography, Link } from '@mui/material';
import StatusChip from '../common/StatusChip.jsx';
import SeverityBadge from '../common/SeverityBadge.jsx';
import ServiceChip from '../common/ServiceChip.jsx';
import RelativeTime from '../common/RelativeTime.jsx';

/**
 * Config-driven cell renderer.
 * `column` comes from dashboardConfig.incidentTable.columns
 * `value`  is the raw cell value
 * `row`    is the full incident object (needed for link click)
 * `onLinkClick` is called when a 'link' type cell is clicked
 */
export default function CellRenderer({ column, value, row, onLinkClick }) {
  switch (column.type) {
    case 'text':
      return (
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: column.id === 'id' ? 600 : 400 }}>
          {value ?? '—'}
        </Typography>
      );

    case 'link':
      return (
        <Link
          component="button"
          variant="body2"
          onClick={() => onLinkClick && onLinkClick(row)}
          sx={{
            textDecoration: 'none',
            fontWeight: 600,
            color: 'primary.main',
            cursor: 'pointer',
            textAlign: 'left',
            '&:hover': { textDecoration: 'underline' },
          }}
        >
          {value ?? '—'}
        </Link>
      );

    case 'chip':
      return <ServiceChip serviceName={value} />;

    case 'badge':
      return <SeverityBadge severity={value} />;

    case 'statusChip':
      return <StatusChip status={value} />;

    case 'relativeTime':
      return value ? <RelativeTime isoString={value} /> : <Typography variant="body2">—</Typography>;

    default:
      return (
        <Typography variant="body2">{value ?? '—'}</Typography>
      );
  }
}
