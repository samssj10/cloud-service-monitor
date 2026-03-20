import React, { useState, useEffect } from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  Typography,
  Button,
  Divider,
  Paper,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import FilterListIcon from '@mui/icons-material/FilterList';
import { dashboardConfig } from '../../config/dashboardConfig.js';
import { mockGraphQL } from '../../mock/mockApi.js';

function MultiSelect({ filter, value, onChange }) {
  const labelId = `filter-${filter.id}-label`;
  return (
    <FormControl size="small" sx={{ minWidth: 150 }}>
      <InputLabel id={labelId} sx={{ fontSize: '0.82rem' }}>{filter.label}</InputLabel>
      <Select
        multiple
        labelId={labelId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        input={<OutlinedInput label={filter.label} />}
        renderValue={(selected) => (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {selected.map((val) => (
              <Chip key={val} label={val} size="small" sx={{ height: 18, fontSize: '0.72rem' }} />
            ))}
          </Box>
        )}
        sx={{ fontSize: '0.85rem' }}
        MenuProps={{ PaperProps: { style: { maxHeight: 220 } } }}
      >
        {filter.options.map((opt) => (
          <MenuItem key={opt} value={opt} sx={{ fontSize: '0.85rem' }}>
            {opt}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

function SingleSelect({ filter, value, onChange, serviceOptions, loading }) {
  const options = filter.optionsFrom === 'services' ? serviceOptions : filter.options || [];
  const labelId = `filter-${filter.id}-label`;

  if (loading) {
    return (
      <FormControl size="small" sx={{ minWidth: 150 }} disabled>
        <InputLabel id={labelId} sx={{ fontSize: '0.82rem' }}>{filter.label}</InputLabel>
        <Select labelId={labelId} value="" label={filter.label} sx={{ fontSize: '0.85rem' }}>
          <MenuItem value=""><em>Loading...</em></MenuItem>
        </Select>
      </FormControl>
    );
  }

  return (
    <FormControl size="small" sx={{ minWidth: 150 }}>
      <InputLabel id={labelId} sx={{ fontSize: '0.82rem' }}>{filter.label}</InputLabel>
      <Select
        labelId={labelId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        label={filter.label}
        sx={{ fontSize: '0.85rem' }}
      >
        <MenuItem value="">
          <em>All</em>
        </MenuItem>
        {options.map((opt) => (
          <MenuItem key={opt} value={opt} sx={{ fontSize: '0.85rem' }}>
            {opt}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

export default function FilterBar({ filters, onFiltersChange }) {
  const [serviceOptions, setServiceOptions] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);

  useEffect(() => {
    mockGraphQL.query.getServices()
      .then((svcs) => {
        setServiceOptions(svcs.map((s) => s.name));
      })
      .finally(() => {
        setServicesLoading(false);
      });
  }, []);

  const handleMultiChange = (filterId, value) => {
    onFiltersChange({ ...filters, [filterId]: value });
  };

  const handleSingleChange = (filterId, value) => {
    onFiltersChange({ ...filters, [filterId]: value });
  };

  const removeChip = (filterId, value) => {
    const current = filters[filterId];
    if (Array.isArray(current)) {
      onFiltersChange({ ...filters, [filterId]: current.filter((v) => v !== value) });
    } else {
      onFiltersChange({ ...filters, [filterId]: '' });
    }
  };

  const clearAll = () => {
    onFiltersChange({ severity: [], status: [], service: '' });
  };

  // Collect active filter chips
  const activeChips = [];
  dashboardConfig.filters.forEach((f) => {
    const val = filters[f.id];
    if (Array.isArray(val)) {
      val.forEach((v) => activeChips.push({ filterId: f.id, value: v, label: `${f.label}: ${v}` }));
    } else if (val && val !== '') {
      activeChips.push({ filterId: f.id, value: val, label: `${f.label}: ${val}` });
    }
  });

  const hasActiveFilters = activeChips.length > 0;

  return (
    <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2, mb: 2 }}>
      {/* Filter controls row */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mr: 0.5 }}>
          <FilterListIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.82rem' }}>
            Filters
          </Typography>
        </Box>

        {dashboardConfig.filters.map((filter) => {
          if (filter.type === 'multi') {
            return (
              <MultiSelect
                key={filter.id}
                filter={filter}
                value={filters[filter.id] || []}
                onChange={(val) => handleMultiChange(filter.id, val)}
              />
            );
          }
          return (
            <SingleSelect
              key={filter.id}
              filter={filter}
              value={filters[filter.id] || ''}
              onChange={(val) => handleSingleChange(filter.id, val)}
              serviceOptions={serviceOptions}
              loading={filter.optionsFrom === 'services' && servicesLoading}
            />
          );
        })}

        {hasActiveFilters && (
          <Button
            size="small"
            color="error"
            variant="text"
            onClick={clearAll}
            sx={{ ml: 'auto', fontSize: '0.78rem', fontWeight: 600 }}
          >
            Clear All
          </Button>
        )}
      </Box>

      {/* Active filter chips */}
      {hasActiveFilters && (
        <>
          <Divider sx={{ my: 1.5 }} />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, alignItems: 'center' }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem', mr: 0.5 }}>
              Active:
            </Typography>
            {activeChips.map((chip) => (
              <Chip
                key={`${chip.filterId}-${chip.value}`}
                label={chip.label}
                size="small"
                onDelete={() => removeChip(chip.filterId, chip.value)}
                deleteIcon={<CloseIcon sx={{ fontSize: '14px !important' }} />}
                sx={{
                  height: 22,
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  backgroundColor: 'primary.50',
                  color: 'primary.main',
                  border: '1px solid',
                  borderColor: 'primary.200',
                }}
              />
            ))}
          </Box>
        </>
      )}
    </Paper>
  );
}
