import React, { useEffect, useCallback } from 'react';
import { IncidentStatus } from '../../constants/enums.js';
import {
  Box,
  Typography,
  Button,
  Alert,
  LinearProgress,
  Fade,
  Snackbar,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import SyncIcon from '@mui/icons-material/Sync';
import { useRole } from '../../context/RoleContext.jsx';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { useAutoRefresh } from '../../hooks/useAutoRefresh.js';
import { useIncidents } from '../../hooks/useIncidents.js';
import { mockGraphQL } from '../../mock/mockApi.js';
import FilterBar from './FilterBar.jsx';
import IncidentTable from './IncidentTable.jsx';
import IncidentSidePanel from './IncidentSidePanel.jsx';
import NewIncidentDialog from './NewIncidentDialog.jsx';
import { useState } from 'react';

export default function IncidentsTab() {
  const { role } = useRole();
  const { autoRefreshEnabled, showSnackbar } = useDashboard();

  const {
    incidents,
    total,
    page,
    setPage,
    filters,
    updateFilters,
    loading,
    backgroundLoading,
    error,
    manualRefresh,
    backgroundRefresh,
    updateIncidentLocally,
    addIncidentLocally,
  } = useIncidents();

  const [selectedIncident, setSelectedIncident] = useState(null);
  const [sidePanelOpen, setSidePanelOpen] = useState(false);
  const [newIncidentOpen, setNewIncidentOpen] = useState(false);

  useAutoRefresh(backgroundRefresh, autoRefreshEnabled);

  const handleRowClick = useCallback((incident) => {
    setSelectedIncident(incident);
    setSidePanelOpen(true);
  }, []);

  const handleSidePanelClose = useCallback(() => {
    setSidePanelOpen(false);
  }, []);

  const handleAcknowledge = useCallback(async (id) => {
    // Optimistic update
    updateIncidentLocally(id, { status: IncidentStatus.ACKNOWLEDGED });
    if (selectedIncident?.id === id) {
      setSelectedIncident((prev) => prev ? { ...prev, status: IncidentStatus.ACKNOWLEDGED, updatedAt: new Date().toISOString() } : prev);
    }
    try {
      const updated = await mockGraphQL.mutation.acknowledgeIncident(id);
      updateIncidentLocally(id, updated);
      if (selectedIncident?.id === id) {
        setSelectedIncident((prev) => prev ? { ...prev, ...updated } : prev);
      }
      showSnackbar(`Incident ${id} acknowledged`, 'success');
    } catch (err) {
      // Rollback optimistic update
      updateIncidentLocally(id, { status: IncidentStatus.OPEN });
      if (selectedIncident?.id === id) {
        setSelectedIncident((prev) => prev ? { ...prev, status: IncidentStatus.OPEN } : prev);
      }
      showSnackbar(`Failed to acknowledge: ${err.message}`, 'error');
    }
  }, [updateIncidentLocally, selectedIncident, showSnackbar]);

  const handleResolve = useCallback(async (id) => {
    const prevStatus = incidents.find((i) => i.id === id)?.status || 'Open';
    // Optimistic update
    updateIncidentLocally(id, { status: IncidentStatus.RESOLVED });
    if (selectedIncident?.id === id) {
      setSelectedIncident((prev) => prev ? { ...prev, status: IncidentStatus.RESOLVED, updatedAt: new Date().toISOString() } : prev);
    }
    try {
      const updated = await mockGraphQL.mutation.resolveIncident(id);
      updateIncidentLocally(id, updated);
      if (selectedIncident?.id === id) {
        setSelectedIncident((prev) => prev ? { ...prev, ...updated } : prev);
      }
      showSnackbar(`Incident ${id} resolved`, 'success');
    } catch (err) {
      // Rollback
      updateIncidentLocally(id, { status: prevStatus });
      if (selectedIncident?.id === id) {
        setSelectedIncident((prev) => prev ? { ...prev, status: prevStatus } : prev);
      }
      showSnackbar(`Failed to resolve: ${err.message}`, 'error');
    }
  }, [incidents, updateIncidentLocally, selectedIncident, showSnackbar]);

  const handleIncidentCreated = useCallback((newIncident) => {
    addIncidentLocally(newIncident);
    showSnackbar(`Incident ${newIncident.id} created`, 'success');
  }, [addIncidentLocally, showSnackbar]);

  const isAdmin = role === 'Admin';

  const hasActiveFilters =
    (filters.severity && filters.severity.length > 0) ||
    (filters.status && filters.status.length > 0) ||
    (filters.service && filters.service !== '');

  return (
    <Box>
      {/* Tab header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
            Incidents
          </Typography>
          {!loading && (
            <Chip
              label={`${total} total`}
              size="small"
              sx={{ height: 20, fontSize: '0.75rem', fontWeight: 600, backgroundColor: '#E3F2FD', color: '#0D47A1' }}
            />
          )}
          {backgroundLoading && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <SyncIcon sx={{ fontSize: 14, color: 'text.secondary', animation: 'spin 1s linear infinite', '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } } }} />
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>
                Updating...
              </Typography>
            </Box>
          )}
        </Box>
        {isAdmin && (
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={() => setNewIncidentOpen(true)}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5 }}
          >
            New Incident
          </Button>
        )}
      </Box>

      {/* Background loading bar */}
      <Fade in={backgroundLoading}>
        <LinearProgress sx={{ mb: 1.5, borderRadius: 1, height: 3 }} />
      </Fade>

      {/* Filters */}
      <FilterBar filters={filters} onFiltersChange={updateFilters} />

      {/* Error state */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" startIcon={<RefreshIcon />} onClick={manualRefresh}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Table */}
      {!error && (
        <>
          {!loading && incidents.length === 0 && hasActiveFilters ? (
            <Box
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                p: 6,
                textAlign: 'center',
                backgroundColor: '#fff',
              }}
            >
              <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                No Incidents Found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                No incidents match the current filters.
              </Typography>
              <Button
                variant="outlined"
                size="small"
                onClick={() => updateFilters({ severity: [], status: [], service: '' })}
                sx={{ textTransform: 'none' }}
              >
                Clear Filters
              </Button>
            </Box>
          ) : (
            <IncidentTable
              incidents={incidents}
              total={total}
              page={page}
              onPageChange={setPage}
              loading={loading}
              onRowClick={handleRowClick}
              onAcknowledge={handleAcknowledge}
              onResolve={handleResolve}
            />
          )}
        </>
      )}

      {/* Side panel */}
      <IncidentSidePanel
        incident={selectedIncident}
        open={sidePanelOpen}
        onClose={handleSidePanelClose}
        onAcknowledge={handleAcknowledge}
        onResolve={handleResolve}
      />

      {/* New incident dialog */}
      <NewIncidentDialog
        open={newIncidentOpen}
        onClose={() => setNewIncidentOpen(false)}
        onCreated={handleIncidentCreated}
      />
    </Box>
  );
}
