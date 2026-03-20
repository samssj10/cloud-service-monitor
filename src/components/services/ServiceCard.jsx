import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Divider,
  Tooltip,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CancelIcon from '@mui/icons-material/Cancel';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import { serviceStatusColors } from '../../config/dashboardConfig.js';
import RelativeTime from '../common/RelativeTime.jsx';

const statusIcons = {
  Healthy: <CheckCircleIcon sx={{ fontSize: 18 }} />,
  Degraded: <WarningAmberIcon sx={{ fontSize: 18 }} />,
  Down: <CancelIcon sx={{ fontSize: 18 }} />,
};

export default function ServiceCard({ service }) {
  const statusColor = serviceStatusColors[service.status] || '#9e9e9e';

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        transition: 'box-shadow 0.2s, transform 0.2s',
        '&:hover': {
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          transform: 'translateY(-2px)',
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1rem', color: 'text.primary' }}>
            {service.name}
          </Typography>
          <Chip
            icon={statusIcons[service.status]}
            label={service.status}
            size="small"
            sx={{
              backgroundColor: `${statusColor}18`,
              color: statusColor,
              fontWeight: 700,
              fontSize: '0.75rem',
              border: `1px solid ${statusColor}40`,
              '& .MuiChip-icon': { color: statusColor },
            }}
          />
        </Box>

        <Divider sx={{ mb: 2 }} />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.82rem' }}>
              Uptime
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 700,
                fontSize: '0.9rem',
                color:
                  service.uptime >= 99
                    ? serviceStatusColors.Healthy
                    : service.uptime >= 90
                    ? serviceStatusColors.Degraded
                    : serviceStatusColors.Down,
              }}
            >
              {service.uptime.toFixed(1)}%
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <AccessTimeIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.82rem' }}>
                Last checked
              </Typography>
            </Box>
            <RelativeTime isoString={service.lastChecked} sx={{ fontSize: '0.82rem' }} />
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <ReportProblemIcon
                sx={{
                  fontSize: 14,
                  color: service.openIncidents > 0 ? '#D32F2F' : 'text.secondary',
                }}
              />
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.82rem' }}>
                Open incidents
              </Typography>
            </Box>
            <Chip
              label={service.openIncidents}
              size="small"
              sx={{
                height: 20,
                minWidth: 28,
                fontSize: '0.75rem',
                fontWeight: 700,
                backgroundColor: service.openIncidents > 0 ? '#FFEBEE' : '#E8F5E9',
                color: service.openIncidents > 0 ? '#C62828' : '#1B5E20',
              }}
            />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
