import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useIncidents } from '../hooks/useIncidents.js';
import * as mockApiModule from '../mock/mockApi.js';
import { __resetMockState } from '../mock/mockApi.js';

// flushPromises helper
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  __resetMockState();
  // Make getIncidents resolve immediately (no delay) for testing
  vi.spyOn(mockApiModule.mockGraphQL.query, 'getIncidents').mockImplementation(
    async ({ filters = {}, page = 1, pageSize = 10 } = {}) => {
      // Reset to get actual data from the module state (already reset above)
      const { __resetMockState: _r, mockGraphQL: _m, ...rest } = mockApiModule;
      // Import the real implementation indirectly via the reset state
      // Just return from the real module but bypass delay
      return new Promise((resolve) => {
        // Use actual data by calling the real function synchronously is not possible,
        // so we replicate the logic here
        resolve({ items: [], total: 0, page: 1, pageSize: 10, totalPages: 0 });
      });
    }
  );
});

describe('useIncidents', () => {
  it('filter change resets page to 1', async () => {
    const { result } = renderHook(() => useIncidents());

    // Wait for initial fetch
    await act(async () => {
      await flushPromises();
    });

    // Navigate to page 2
    await act(async () => {
      result.current.setPage(2);
    });
    await act(async () => {
      await flushPromises();
    });
    expect(result.current.page).toBe(2);

    // Change a filter
    await act(async () => {
      result.current.updateFilters({ severity: ['High'], status: [], service: '' });
    });
    await act(async () => {
      await flushPromises();
    });

    expect(result.current.page).toBe(1);
  });

  it('backgroundRefresh keeps existing rows visible during load', async () => {
    // Override to return some incidents
    vi.spyOn(mockApiModule.mockGraphQL.query, 'getIncidents').mockResolvedValue({
      items: [
        {
          id: 'INC-TEST-1',
          title: 'Test',
          serviceName: 'CRM',
          severity: 'High',
          status: 'Open',
          assignee: 'John',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          description: '',
          notes: '',
        },
      ],
      total: 1,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });

    const { result } = renderHook(() => useIncidents());

    // Wait for initial fetch to complete
    await act(async () => {
      await flushPromises();
    });

    const initialCount = result.current.incidents.length;
    expect(initialCount).toBeGreaterThan(0);

    // Now make backgroundRefresh take longer (use a delayed promise)
    let resolveRefresh;
    vi.spyOn(mockApiModule.mockGraphQL.query, 'getIncidents').mockReturnValue(
      new Promise((resolve) => {
        resolveRefresh = resolve;
      })
    );

    // Trigger background refresh
    act(() => {
      result.current.backgroundRefresh();
    });

    // Immediately after triggering: rows must still be visible
    expect(result.current.incidents.length).toBe(initialCount);
    // loading must be false (not a hard loading state)
    expect(result.current.loading).toBe(false);
    // backgroundLoading must be true
    expect(result.current.backgroundLoading).toBe(true);

    // Let it complete
    await act(async () => {
      resolveRefresh({
        items: [],
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 0,
      });
      await flushPromises();
    });
    expect(result.current.backgroundLoading).toBe(false);
  });

  it('updateIncidentLocally merges changes into only the correct incident', async () => {
    // Override to return some incidents
    vi.spyOn(mockApiModule.mockGraphQL.query, 'getIncidents').mockResolvedValue({
      items: [
        {
          id: 'INC-TEST-1',
          title: 'Test 1',
          serviceName: 'CRM',
          severity: 'High',
          status: 'Open',
          assignee: 'John',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          description: '',
          notes: '',
        },
        {
          id: 'INC-TEST-2',
          title: 'Test 2',
          serviceName: 'Chat',
          severity: 'Low',
          status: 'Resolved',
          assignee: 'Jane',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          description: '',
          notes: '',
        },
      ],
      total: 2,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });

    const { result } = renderHook(() => useIncidents());

    await act(async () => {
      await flushPromises();
    });

    expect(result.current.incidents.length).toBeGreaterThan(0);

    const targetId = result.current.incidents[0].id;
    const originalStatusOfOthers = result.current.incidents
      .filter((i) => i.id !== targetId)
      .map((i) => i.status);

    act(() => {
      result.current.updateIncidentLocally(targetId, { status: 'Acknowledged' });
    });

    const updated = result.current.incidents.find((i) => i.id === targetId);
    expect(updated.status).toBe('Acknowledged');

    // All other incidents should be unchanged
    const others = result.current.incidents.filter((i) => i.id !== targetId);
    others.forEach((inc, idx) => {
      expect(inc.status).toBe(originalStatusOfOthers[idx]);
    });
  });
});
