import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';
import { mockGraphQL } from '../../mock/mockApi.js';

const INITIAL_FORM = {
  title: '',
  serviceName: '',
  severity: '',
  assignee: '',
  description: '',
};

const SEVERITY_OPTIONS = ['Critical', 'High', 'Medium', 'Low'];

export default function NewIncidentDialog({ open, onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [serviceOptions, setServiceOptions] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      mockGraphQL.query.getServices().then((svcs) => {
        setServiceOptions(svcs.map((s) => s.name));
      });
      setForm(INITIAL_FORM);
      setErrors({});
    }
  }, [open]);

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Title is required';
    if (!form.serviceName) newErrors.serviceName = 'Service is required';
    if (!form.severity) newErrors.severity = 'Severity is required';
    return newErrors;
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async () => {
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setSubmitting(true);
    try {
      const created = await mockGraphQL.mutation.createIncident(form);
      onCreated(created);
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>New Incident</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} sx={{ pt: 1 }}>
          <Grid item xs={12}>
            <TextField
              label="Title"
              fullWidth
              size="small"
              value={form.title}
              onChange={handleChange('title')}
              error={!!errors.title}
              helperText={errors.title}
              required
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small" error={!!errors.serviceName} required>
              <InputLabel id="service-select-label">Service</InputLabel>
              <Select labelId="service-select-label" value={form.serviceName} onChange={handleChange('serviceName')} label="Service">
                {serviceOptions.map((s) => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
              </Select>
              {errors.serviceName && (
                <Typography variant="caption" color="error" sx={{ ml: 1.5, mt: 0.4 }}>
                  {errors.serviceName}
                </Typography>
              )}
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small" error={!!errors.severity} required>
              <InputLabel id="severity-select-label">Severity</InputLabel>
              <Select labelId="severity-select-label" value={form.severity} onChange={handleChange('severity')} label="Severity">
                {SEVERITY_OPTIONS.map((s) => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
              </Select>
              {errors.severity && (
                <Typography variant="caption" color="error" sx={{ ml: 1.5, mt: 0.4 }}>
                  {errors.severity}
                </Typography>
              )}
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Assignee"
              fullWidth
              size="small"
              value={form.assignee}
              onChange={handleChange('assignee')}
              placeholder="e.g. John Doe"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Description"
              fullWidth
              multiline
              minRows={3}
              size="small"
              value={form.description}
              onChange={handleChange('description')}
              placeholder="Describe the incident..."
            />
          </Grid>

          {errors.submit && (
            <Grid item xs={12}>
              <Typography variant="body2" color="error">
                {errors.submit}
              </Typography>
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={submitting} sx={{ textTransform: 'none' }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : null}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          {submitting ? 'Creating...' : 'Create Incident'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
