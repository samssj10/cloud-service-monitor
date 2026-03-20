import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material';
import { RoleProvider } from '../context/RoleContext';
import { DashboardProvider } from '../context/DashboardContext';
import { render } from '@testing-library/react';
import FilterBar from '../components/incidents/FilterBar.jsx';

// Mock the mockApi module
vi.mock('../mock/mockApi.js', () => ({
  mockGraphQL: {
    query: {
      getServices: vi.fn(),
    },
    mutation: {
      updateNotes: vi.fn(),
    },
  },
}));

import { mockGraphQL } from '../mock/mockApi.js';

const theme = createTheme();

const testServices = [
  { id: 'svc-1', name: 'Email' },
  { id: 'svc-2', name: 'Drive' },
  { id: 'svc-3', name: 'CRM' },
];

beforeEach(() => {
  mockGraphQL.query.getServices.mockResolvedValue(testServices);
});

function makeFilters(overrides = {}) {
  return { severity: [], status: [], service: '', ...overrides };
}

function renderFilterBar(filters, onFiltersChange = () => {}) {
  return render(
    <ThemeProvider theme={theme}>
      <RoleProvider>
        <DashboardProvider>
          <FilterBar filters={filters} onFiltersChange={onFiltersChange} />
        </DashboardProvider>
      </RoleProvider>
    </ThemeProvider>
  );
}

describe('FilterBar', () => {
  it('renders all three filter controls (Severity, Status, Service) from config', async () => {
    renderFilterBar(makeFilters());
    await act(async () => { await Promise.resolve(); });
    // MUI Select creates duplicate label elements; use getAllByText
    expect(screen.getAllByText('Severity').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Status').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Service').length).toBeGreaterThan(0);
  });

  it('active filter chips section is NOT shown when no filters are active', async () => {
    renderFilterBar(makeFilters());
    await act(async () => { await Promise.resolve(); });
    expect(screen.queryByText('Active:')).not.toBeInTheDocument();
  });

  it('active filter chips ARE shown when filters are active', async () => {
    renderFilterBar(makeFilters({ severity: ['Critical'] }));
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByText('Active:')).toBeInTheDocument();
    expect(screen.getByText('Severity: Critical')).toBeInTheDocument();
  });

  it('Clear All button only appears when filters are active - no filters case', async () => {
    renderFilterBar(makeFilters());
    await act(async () => { await Promise.resolve(); });
    expect(screen.queryByRole('button', { name: /clear all/i })).not.toBeInTheDocument();
  });

  it('Clear All button appears when filters are active', async () => {
    renderFilterBar(makeFilters({ status: ['Open'] }));
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByRole('button', { name: /clear all/i })).toBeInTheDocument();
  });

  it('Clear All resets all filters to empty state', async () => {
    const onFiltersChange = vi.fn();
    renderFilterBar(makeFilters({ severity: ['High'], status: ['Open'] }), onFiltersChange);
    await act(async () => { await Promise.resolve(); });
    fireEvent.click(screen.getByRole('button', { name: /clear all/i }));
    expect(onFiltersChange).toHaveBeenCalledWith({ severity: [], status: [], service: '' });
  });

  it('clicking X on a chip calls onFiltersChange with that value removed', async () => {
    const onFiltersChange = vi.fn();
    renderFilterBar(makeFilters({ severity: ['Critical', 'High'] }), onFiltersChange);
    await act(async () => { await Promise.resolve(); });

    // FilterBar uses CloseIcon as deleteIcon for each Chip
    const criticalChipLabel = screen.getByText('Severity: Critical');
    const criticalChip = criticalChipLabel.closest('[class*="MuiChip-root"]');
    const closeIcon = criticalChip.querySelector('[data-testid="CloseIcon"]');
    expect(closeIcon).toBeTruthy();
    fireEvent.click(closeIcon);

    expect(onFiltersChange).toHaveBeenCalledWith({
      severity: ['High'],
      status: [],
      service: '',
    });
  });

  it('service filter chip calls onFiltersChange with service cleared', async () => {
    const onFiltersChange = vi.fn();
    renderFilterBar(makeFilters({ service: 'CRM' }), onFiltersChange);
    await act(async () => { await Promise.resolve(); });

    const chipLabel = screen.getByText('Service: CRM');
    const chip = chipLabel.closest('[class*="MuiChip-root"]');
    const closeIcon = chip.querySelector('[data-testid="CloseIcon"]');
    expect(closeIcon).toBeTruthy();
    fireEvent.click(closeIcon);

    expect(onFiltersChange).toHaveBeenCalledWith({
      severity: [],
      status: [],
      service: '',
    });
  });
});
