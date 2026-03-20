import React from 'react';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderWithProviders } from './utils.jsx';
import IncidentsTab from '../components/incidents/IncidentsTab.jsx';
import * as mockApi from '../mock/mockApi.js';
import { __resetMockState } from '../mock/mockApi.js';

const testIncident = {
  id: 'INC-TEST',
  title: 'Test Incident',
  serviceName: 'CRM',
  severity: 'High',
  status: 'Open',
  assignee: 'John Doe',
  createdAt: new Date(Date.now() - 60000).toISOString(),
  updatedAt: new Date(Date.now() - 30000).toISOString(),
  description: 'Test description',
  notes: '',
};

beforeEach(() => {
  __resetMockState();
  vi.restoreAllMocks();
});

describe('Optimistic update rollback', () => {
  it('reverts status and shows error snackbar when acknowledge fails', async () => {
    // Mock getIncidents to return a single deterministic incident
    vi.spyOn(mockApi.mockGraphQL.query, 'getIncidents').mockResolvedValue({
      items: [testIncident],
      total: 1,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });

    // Mock acknowledgeIncident to reject
    vi.spyOn(mockApi.mockGraphQL.mutation, 'acknowledgeIncident').mockRejectedValue(
      new Error('Network error')
    );

    renderWithProviders(<IncidentsTab />);

    // Wait for the incident to load and show in table
    await waitFor(() => {
      expect(screen.getByText('Test Incident')).toBeInTheDocument();
    });

    // The row should show Open status
    expect(screen.getByText('Open')).toBeInTheDocument();

    // Click the Acknowledge button (aria-label="Acknowledge")
    const ackButton = screen.getByRole('button', { name: 'Acknowledge' });
    fireEvent.click(ackButton);

    // After click, optimistic update shows Acknowledged
    await waitFor(() => {
      expect(screen.getByText('Acknowledged')).toBeInTheDocument();
    });

    // After API rejects, status reverts to Open
    await waitFor(() => {
      expect(screen.getByText('Open')).toBeInTheDocument();
      expect(screen.queryByText('Acknowledged')).not.toBeInTheDocument();
    });

    // Error snackbar should appear
    await waitFor(() => {
      expect(screen.getByText(/Failed to acknowledge/i)).toBeInTheDocument();
    });
  });
});
