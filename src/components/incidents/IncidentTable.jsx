import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  Box,
  Typography,
  Button,
  Skeleton,
  Tooltip,
  IconButton,
} from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import { dashboardConfig } from '../../config/dashboardConfig.js';
import { useRole } from '../../context/RoleContext.jsx';
import { getAvailableActions } from '../../utils/roleUtils.js';
import CellRenderer from '../cells/CellRenderer.jsx';

const PAGE_SIZE = dashboardConfig.incidentTable.pageSize;

const IncidentRow = React.memo(function IncidentRow({
  incident,
  role,
  onAcknowledge,
  onResolve,
  onRowClick,
}) {
  const actions = getAvailableActions(dashboardConfig.actions, role, incident.status);

  return (
    <TableRow
      key={incident.id}
      hover
      sx={{
        cursor: 'default',
        '&:last-child td': { borderBottom: 0 },
        '&:hover': { backgroundColor: '#F8FAFC' },
        transition: 'background-color 0.15s',
      }}
    >
      {dashboardConfig.incidentTable.columns.map((col) => (
        <TableCell key={col.id} sx={{ py: 1.5, fontSize: '0.85rem' }}>
          <CellRenderer
            column={col}
            value={incident[col.id]}
            row={incident}
            onLinkClick={onRowClick}
          />
        </TableCell>
      ))}
      <TableCell sx={{ py: 1.5 }}>
        {actions.length > 0 && (
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {actions.map((action) => {
              const isAck = action.id === 'acknowledge';
              return (
                <Tooltip key={action.id} title={action.label}>
                  <IconButton
                    size="small"
                    aria-label={action.label}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isAck) onAcknowledge(incident.id);
                      else onResolve(incident.id);
                    }}
                    sx={{
                      width: 28,
                      height: 28,
                      backgroundColor: isAck ? '#FFF8E1' : '#E8F5E9',
                      color: isAck ? '#F57F17' : '#2E7D32',
                      '&:hover': {
                        backgroundColor: isAck ? '#FFE082' : '#A5D6A7',
                      },
                    }}
                  >
                    {isAck ? <CheckIcon sx={{ fontSize: 16 }} /> : <DoneAllIcon sx={{ fontSize: 16 }} />}
                  </IconButton>
                </Tooltip>
              );
            })}
          </Box>
        )}
      </TableCell>
    </TableRow>
  );
});

export default function IncidentTable({
  incidents,
  total,
  page,
  onPageChange,
  loading,
  onRowClick,
  onAcknowledge,
  onResolve,
}) {
  const { role } = useRole();

  const handlePageChange = (_, newPage) => {
    onPageChange(newPage + 1); // MUI uses 0-based, we use 1-based
  };

  if (loading) {
    return (
      <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#F8FAFC' }}>
                {dashboardConfig.incidentTable.columns.map((col) => (
                  <TableCell key={col.id} sx={{ fontWeight: 700, fontSize: '0.8rem', color: 'text.secondary', py: 1.5 }}>
                    {col.label}
                  </TableCell>
                ))}
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', color: 'text.secondary', py: 1.5 }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {dashboardConfig.incidentTable.columns.map((col) => (
                    <TableCell key={col.id}>
                      <Skeleton variant="text" width={col.id === 'title' ? 180 : 80} height={20} />
                    </TableCell>
                  ))}
                  <TableCell>
                    <Skeleton variant="rounded" width={60} height={24} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    );
  }

  if (incidents.length === 0) {
    return (
      <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
        <Box sx={{ py: 8, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
            No Incidents Found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try adjusting your filters or check back later.
          </Typography>
        </Box>
      </Paper>
    );
  }

  return (
    <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
      <TableContainer>
        <Table sx={{ tableLayout: 'auto' }}>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#F8FAFC' }}>
              {dashboardConfig.incidentTable.columns.map((col) => (
                <TableCell
                  key={col.id}
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    color: 'text.secondary',
                    py: 1.5,
                    whiteSpace: 'nowrap',
                    borderBottom: '2px solid',
                    borderColor: 'divider',
                  }}
                >
                  {col.label}
                </TableCell>
              ))}
              <TableCell
                sx={{
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  color: 'text.secondary',
                  py: 1.5,
                  borderBottom: '2px solid',
                  borderColor: 'divider',
                }}
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {incidents.map((incident) => (
              <IncidentRow
                key={incident.id}
                incident={incident}
                role={role}
                onAcknowledge={onAcknowledge}
                onResolve={onResolve}
                onRowClick={onRowClick}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={total}
        page={page - 1}
        onPageChange={handlePageChange}
        rowsPerPage={PAGE_SIZE}
        rowsPerPageOptions={[PAGE_SIZE]}
        sx={{
          borderTop: '1px solid',
          borderColor: 'divider',
          '.MuiTablePagination-displayedRows': { fontSize: '0.82rem' },
        }}
      />
    </Paper>
  );
}
