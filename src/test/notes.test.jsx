import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, fireEvent, waitFor, act } from '@testing-library/react';
import { renderWithProviders } from './utils.jsx';
import IncidentSidePanel from '../components/incidents/IncidentSidePanel.jsx';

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

const testIncident = {
  id: 'INC-105',
  title: 'Database Outage',
  serviceName: 'CRM',
  severity: 'High',
  status: 'Open',
  assignee: 'John Doe',
  createdAt: new Date(Date.now() - 5000).toISOString(),
  updatedAt: new Date(Date.now() - 5000).toISOString(),
  description: 'The primary database is unreachable.',
  notes: '',
};

function renderSidePanel(props = {}) {
  return renderWithProviders(
    <IncidentSidePanel
      incident={testIncident}
      open={true}
      onClose={vi.fn()}
      onAcknowledge={vi.fn()}
      onResolve={vi.fn()}
      {...props}
    />
  );
}

// Helper: get the visible textarea (MUI multiline creates two textareas; the visible one has no style="height:0")
function getNotesTextarea() {
  const all = screen.getAllByPlaceholderText(/add notes here/i);
  // The visible textarea does not have height:0 (the hidden one does for auto-resize)
  return all.find((el) => el.style.height !== '0px') || all[0];
}

describe('IncidentSidePanel notes debounce', () => {
  beforeEach(() => {
    // Only fake setTimeout/clearTimeout to avoid the setInterval in RelativeTime
    // from causing an infinite-loop abort
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    mockGraphQL.mutation.updateNotes.mockResolvedValue({
      ...testIncident,
      notes: 'new note',
      updatedAt: new Date().toISOString(),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('typing shows "Unsaved changes" immediately', () => {
    renderSidePanel();
    fireEvent.change(getNotesTextarea(), { target: { value: 'new note' } });
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument();
  });

  it('save does NOT fire before 2 seconds', () => {
    renderSidePanel();
    fireEvent.change(getNotesTextarea(), { target: { value: 'new note' } });
    act(() => { vi.advanceTimersByTime(1900); });
    expect(mockGraphQL.mutation.updateNotes).not.toHaveBeenCalled();
  });

  it('save fires exactly after 2 seconds of inactivity', () => {
    renderSidePanel();
    fireEvent.change(getNotesTextarea(), { target: { value: 'new note' } });
    expect(mockGraphQL.mutation.updateNotes).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(2000); });
    expect(mockGraphQL.mutation.updateNotes).toHaveBeenCalledWith('INC-105', 'new note');
  });

  it('typing again resets the timer (typing at 1.5s, then waiting 2s = total 3.5s before save)', () => {
    renderSidePanel();
    const textarea = getNotesTextarea();

    // First keystroke at t=0
    fireEvent.change(textarea, { target: { value: 'note' } });

    // Advance 1.5s — debounce has not fired yet
    act(() => { vi.advanceTimersByTime(1500); });
    expect(mockGraphQL.mutation.updateNotes).not.toHaveBeenCalled();

    // Second keystroke at t=1.5s — resets the 2s debounce
    fireEvent.change(textarea, { target: { value: 'note updated' } });

    // Advance 1.9s more (1.9s since second keystroke) — still not 2s
    act(() => { vi.advanceTimersByTime(1900); });
    expect(mockGraphQL.mutation.updateNotes).not.toHaveBeenCalled();

    // Advance last 100ms — now 2s since second keystroke
    act(() => { vi.advanceTimersByTime(100); });
    expect(mockGraphQL.mutation.updateNotes).toHaveBeenCalledTimes(1);
    expect(mockGraphQL.mutation.updateNotes).toHaveBeenCalledWith('INC-105', 'note updated');
  });

  it('while saving, shows "Saving..." indicator', async () => {
    let resolveUpdate;
    mockGraphQL.mutation.updateNotes.mockReturnValue(
      new Promise((resolve) => { resolveUpdate = resolve; })
    );

    renderSidePanel();
    fireEvent.change(getNotesTextarea(), { target: { value: 'new note' } });

    // Fire the debounce timer — this calls saveNotes which calls the mock
    act(() => { vi.advanceTimersByTime(2000); });

    // Flush microtasks so React processes the setSaveState('saving') call
    await act(async () => { await Promise.resolve(); });

    expect(screen.getByText('Saving...')).toBeInTheDocument();

    // Resolve to clean up the component
    await act(async () => {
      resolveUpdate({ ...testIncident, notes: 'new note', updatedAt: new Date().toISOString() });
      await Promise.resolve();
    });
  });

  it('after successful save, shows "Saved" indicator', async () => {
    renderSidePanel();
    fireEvent.change(getNotesTextarea(), { target: { value: 'new note' } });

    // Fire the debounce timer — this kicks off the async saveNotes call
    act(() => { vi.advanceTimersByTime(2000); });

    // The mock returns a pre-resolved Promise. Flush all pending microtasks
    // so the .then() chain in saveNotes completes and setSaveState('saved') runs.
    await act(async () => {
      // Multiple Promise.resolve() calls to drain the microtask queue deeply
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }
    });

    expect(screen.getByText('Saved')).toBeInTheDocument();
  });
});
