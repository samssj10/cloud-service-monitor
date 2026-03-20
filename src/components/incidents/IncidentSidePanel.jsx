import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Divider,
  TextField,
  Button,
  Chip,
  Stack,
  Tooltip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import EditNoteIcon from '@mui/icons-material/EditNote';
import { dashboardConfig } from '../../config/dashboardConfig.js';
import { IncidentStatus } from '../../constants/enums.js';
import { useRole } from '../../context/RoleContext.jsx';
import { getAvailableActions } from '../../utils/roleUtils.js';
import { mockGraphQL } from '../../mock/mockApi.js';
import SeverityBadge from '../common/SeverityBadge.jsx';
import StatusChip from '../common/StatusChip.jsx';
import ServiceChip from '../common/ServiceChip.jsx';
import RelativeTime from '../common/RelativeTime.jsx';

// Auto save notes after 2 seconds of inactivity
const NOTES_DEBOUNCE_MS = 2000;

// Save state labels
const SAVE_STATE = {
  SAVED: 'saved',
  UNSAVED: 'unsaved',
  SAVING: 'saving',
};

function DetailRow({ label, children }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 0.75 }}>
      <Typography
        variant="body2"
        sx={{ color: 'text.secondary', fontSize: '0.8rem', minWidth: 90, flexShrink: 0, pt: 0.2 }}
      >
        {label}
      </Typography>
      <Box sx={{ flex: 1 }}>{children}</Box>
    </Box>
  );
}

function renderFieldValue(fieldId, incident) {
  switch (fieldId) {
    case 'serviceName':
      return <ServiceChip serviceName={incident.serviceName} />;
    case 'severity':
      return <SeverityBadge severity={incident.severity} />;
    case 'status':
      return <StatusChip status={incident.status} />;
    case 'assignee':
      return <Typography variant="body2" sx={{ fontWeight: 500 }}>{incident.assignee || '—'}</Typography>;
    case 'createdAt':
      return incident.createdAt ? <RelativeTime isoString={incident.createdAt} /> : <Typography variant="body2">—</Typography>;
    case 'updatedAt':
      return incident.updatedAt ? <RelativeTime isoString={incident.updatedAt} /> : <Typography variant="body2">—</Typography>;
    case 'description':
      return (
        <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6, fontSize: '0.85rem' }}>
          {incident.description || 'No description provided.'}
        </Typography>
      );
    default:
      return <Typography variant="body2">{incident[fieldId] ?? '—'}</Typography>;
  }
}

const FIELD_LABELS = {
  serviceName: 'Service',
  severity: 'Severity',
  assignee: 'Assigned to',
  createdAt: 'Created',
  updatedAt: 'Updated',
  description: 'Description',
  status: 'Status',
};

export default function IncidentSidePanel({
  incident,
  open,
  onClose,
  onAcknowledge,
  onResolve,
}) {
  const { role } = useRole();
  const [localIncident, setLocalIncident] = useState(incident);
  const [notes, setNotes] = useState('');
  const [saveState, setSaveState] = useState(SAVE_STATE.SAVED);
  const debounceTimerRef = useRef(null);
  const saveInFlightRef = useRef(false);

  // Sync incident when prop changes
  useEffect(() => {
    if (incident) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      setLocalIncident(incident);
      setNotes(incident.notes || '');
      setSaveState(SAVE_STATE.SAVED);
    }
  }, [incident]);

  // Update local state when parent updates (optimistic update propagation)
  useEffect(() => {
    if (incident && localIncident && incident.id === localIncident.id) {
      setLocalIncident((prev) => ({ ...prev, ...incident }));
    }
  }, [incident]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveNotes = useCallback(
    async (notesValue, incidentId) => {
      if (saveInFlightRef.current) return;
      saveInFlightRef.current = true;
      setSaveState(SAVE_STATE.SAVING);
      try {
        const updated = await mockGraphQL.mutation.updateNotes(incidentId, notesValue);
        setLocalIncident((prev) => ({ ...prev, notes: updated.notes, updatedAt: updated.updatedAt }));
        setSaveState(SAVE_STATE.SAVED);
      } catch {
        setSaveState(SAVE_STATE.UNSAVED);
      } finally {
        saveInFlightRef.current = false;
      }
    },
    []
  );

  const handleNotesChange = (e) => {
    const val = e.target.value;
    setNotes(val);
    setSaveState(SAVE_STATE.UNSAVED);

    // Clear existing debounce timer and start fresh
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      saveNotes(val, localIncident.id);
    }, NOTES_DEBOUNCE_MS);
  };

  // Cleanup on unmount / close
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const handleAcknowledge = async () => {
    await onAcknowledge(localIncident.id);
    setLocalIncident((prev) => ({ ...prev, status: IncidentStatus.ACKNOWLEDGED, updatedAt: new Date().toISOString() }));
  };

  const handleResolve = async () => {
    await onResolve(localIncident.id);
    setLocalIncident((prev) => ({ ...prev, status: IncidentStatus.RESOLVED, updatedAt: new Date().toISOString() }));
  };

  const actions = localIncident
    ? getAvailableActions(dashboardConfig.actions, role, localIncident.status)
    : [];

  if (!localIncident) return null;

  const saveStateDisplay = {
    [SAVE_STATE.SAVED]: { label: 'Saved', color: 'success.main', icon: <CheckCircleOutlineIcon sx={{ fontSize: 14 }} /> },
    [SAVE_STATE.UNSAVED]: { label: 'Unsaved changes', color: 'warning.main', icon: <EditNoteIcon sx={{ fontSize: 14 }} /> },
    [SAVE_STATE.SAVING]: { label: 'Saving...', color: 'text.secondary', icon: <SaveIcon sx={{ fontSize: 14 }} /> },
  }[saveState];

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100vw', sm: 480 },
          boxShadow: '-4px 0 20px rgba(0,0,0,0.1)',
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2.5,
          py: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          backgroundColor: '#0A1929',
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1, pr: 1 }}>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', fontFamily: 'monospace' }}>
              {localIncident.id}
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{ color: '#fff', fontWeight: 700, lineHeight: 1.3, mt: 0.25, fontSize: '1rem' }}
            >
              {localIncident.title}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
              <SeverityBadge severity={localIncident.severity} />
              <StatusChip status={localIncident.status} />
            </Box>
          </Box>
          <IconButton onClick={onClose} aria-label="Close incident details" sx={{ color: 'rgba(255,255,255,0.7)', mt: -0.5 }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Body */}
      <Box sx={{ flex: 1, overflow: 'auto', px: 2.5, py: 2 }}>
        {dashboardConfig.sidePanel.sections.map((section) => (
          <Box key={section.id} sx={{ mb: 3 }}>
            <Typography
              variant="overline"
              sx={{ fontWeight: 700, fontSize: '0.7rem', color: 'text.secondary', letterSpacing: '0.08em' }}
            >
              {section.label}
            </Typography>
            <Divider sx={{ mt: 0.5, mb: 1.5 }} />

            {section.type === 'editable' ? (
              /* Notes section */
              <Box>
                <TextField
                  multiline
                  minRows={4}
                  maxRows={10}
                  fullWidth
                  value={notes}
                  onChange={handleNotesChange}
                  placeholder="Add notes here... Changes are auto-saved after 2 seconds."
                  size="small"
                  inputProps={{ 'aria-label': 'Incident notes' }}
                  sx={{
                    '& .MuiOutlinedInput-root': { fontSize: '0.85rem' },
                    mb: 0.75,
                  }}
                />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      color: saveStateDisplay.color,
                    }}
                  >
                    {saveStateDisplay.icon}
                    <Typography variant="caption" sx={{ color: 'inherit', fontSize: '0.75rem' }}>
                      {saveStateDisplay.label}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            ) : (
              /* Details / Description sections */
              <Box>
                {section.fields.map((fieldId) => (
                  <DetailRow key={fieldId} label={FIELD_LABELS[fieldId] || fieldId}>
                    {renderFieldValue(fieldId, localIncident)}
                  </DetailRow>
                ))}
              </Box>
            )}
          </Box>
        ))}
      </Box>

      {/* Footer actions */}
      {actions.length > 0 && (
        <Box
          sx={{
            px: 2.5,
            py: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
            backgroundColor: '#F8FAFC',
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', mb: 1, display: 'block' }}>
            Actions
          </Typography>
          <Stack direction="row" spacing={1}>
            {actions.map((action) => {
              const isAck = action.id === 'acknowledge';
              return (
                <Button
                  key={action.id}
                  variant="contained"
                  size="small"
                  onClick={isAck ? handleAcknowledge : handleResolve}
                  sx={{
                    backgroundColor: isAck ? '#F57F17' : '#2E7D32',
                    '&:hover': { backgroundColor: isAck ? '#E65100' : '#1B5E20' },
                    fontWeight: 600,
                    textTransform: 'none',
                  }}
                >
                  {action.label}
                </Button>
              );
            })}
          </Stack>
        </Box>
      )}
    </Drawer>
  );
}
