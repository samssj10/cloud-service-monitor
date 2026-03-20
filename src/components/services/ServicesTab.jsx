import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Grid,
  Typography,
  Box,
  Alert,
  Button,
  LinearProgress,
  Fade,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { mockGraphQL } from '../../mock/mockApi.js';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { useAutoRefresh } from '../../hooks/useAutoRefresh.js';
import ServiceCard from './ServiceCard.jsx';
import SkeletonCard from '../common/SkeletonCard.jsx';

export default function ServicesTab() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backgroundLoading, setBackgroundLoading] = useState(false);
  const [error, setError] = useState(null);
  const { autoRefreshEnabled } = useDashboard();

  const fetchServices = useCallback(async ({ isBackground = false } = {}) => {
    if (isBackground) {
      setBackgroundLoading(true);
    } else {
      setLoading(true);
      setError(null);
    }
    try {
      const data = await mockGraphQL.query.getServices();
      setServices(data);
    } catch (err) {
      setError(err.message || 'Failed to load services');
    } finally {
      setLoading(false);
      setBackgroundLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices({ isBackground: false });
  }, [fetchServices]);

  // Background refresh callback — stable via useCallback
  const backgroundRefresh = useCallback(() => {
    fetchServices({ isBackground: true });
  }, [fetchServices]);

  useAutoRefresh(backgroundRefresh, autoRefreshEnabled);

  if (loading) {
    return (
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2.5, color: 'text.primary' }}>
          Services
        </Typography>
        <Grid container spacing={2}>
          {[1, 2, 3, 4].map((i) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
              <SkeletonCard />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2.5 }}>
          Services
        </Typography>
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={() => fetchServices({ isBackground: false })}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2.5, gap: 1.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
          Services
        </Typography>
        <Typography variant="body2" color="text.secondary">
          ({services.length} monitored)
        </Typography>
      </Box>

      {/* Background loading indicator */}
      <Fade in={backgroundLoading}>
        <LinearProgress sx={{ mb: 1.5, borderRadius: 1, height: 3 }} />
      </Fade>

      <Grid container spacing={2}>
        {services.map((service) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={service.id}>
            <ServiceCard service={service} />
          </Grid>
        ))}
      </Grid>

      {services.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography color="text.secondary">No services found.</Typography>
        </Box>
      )}
    </Box>
  );
}
