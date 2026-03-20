import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Switch,
  FormControlLabel,
  IconButton,
  Tooltip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  useTheme,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloudIcon from '@mui/icons-material/Cloud';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { useRole, ROLES } from '../../context/RoleContext.jsx';

export default function Header({ onManualRefresh }) {
  const { autoRefreshEnabled, toggleAutoRefresh } = useDashboard();
  const { role, setRole } = useRole();
  const theme = useTheme();
  const { background, accent } = theme.palette.header;

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        backgroundColor: background,
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ gap: 2, minHeight: 64 }}>
        {/* Logo + Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexGrow: 1 }}>
          <CloudIcon sx={{ color: accent, fontSize: 28 }} />
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              color: '#fff',
              letterSpacing: '-0.02em',
              fontSize: '1.1rem',
            }}
          >
            Cloud Service Monitor
          </Typography>
        </Box>

        {/* Auto-refresh toggle */}
        <FormControlLabel
          control={
            <Switch
              checked={autoRefreshEnabled}
              onChange={toggleAutoRefresh}
              size="small"
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': { color: accent },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  backgroundColor: accent,
                },
              }}
            />
          }
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.87)', fontSize: '0.78rem' }}>
                Auto-refresh
              </Typography>
              <Chip
                label={autoRefreshEnabled ? 'ON' : 'OFF'}
                size="small"
                sx={{
                  height: 18,
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  backgroundColor: autoRefreshEnabled ? `${accent}33` : 'rgba(255,255,255,0.1)',
                  color: autoRefreshEnabled ? accent : 'rgba(255,255,255,0.87)',
                  border: `1px solid ${autoRefreshEnabled ? accent : 'rgba(255,255,255,0.2)'}`,
                }}
              />
            </Box>
          }
          sx={{ m: 0 }}
        />

        {/* Manual refresh */}
        <Tooltip title="Refresh now">
          <IconButton
            onClick={onManualRefresh}
            sx={{
              color: 'rgba(255,255,255,0.87)',
              '&:hover': { color: '#fff', backgroundColor: 'rgba(255,255,255,0.08)' },
            }}
          >
            <RefreshIcon />
          </IconButton>
        </Tooltip>

        {/* Role switcher */}
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel id="role-select-label" sx={{ color: 'rgba(255,255,255,0.87)', fontSize: '0.8rem' }}>Role</InputLabel>
          <Select
            labelId="role-select-label"
            value={role}
            label="Role"
            onChange={(e) => setRole(e.target.value)}
            sx={{
              color: '#fff',
              fontSize: '0.85rem',
              '.MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.4)' },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: accent },
              '.MuiSvgIcon-root': { color: 'rgba(255,255,255,0.87)' },
            }}
          >
            {ROLES.map((r) => (
              <MenuItem key={r} value={r}>
                {r}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Toolbar>
    </AppBar>
  );
}
