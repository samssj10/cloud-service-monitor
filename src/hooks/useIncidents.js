import { useState, useEffect, useCallback, useRef } from 'react';
import { mockGraphQL } from '../mock/mockApi.js';
import { dashboardConfig } from '../config/dashboardConfig.js';

const PAGE_SIZE = dashboardConfig.incidentTable.pageSize;

export function useIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ severity: [], status: [], service: '' });
  const [loading, setLoading] = useState(true);       // initial load
  const [backgroundLoading, setBackgroundLoading] = useState(false); // background refresh
  const [error, setError] = useState(null);

  // Stable refs to avoid stale closure issues in useEffect
  const pageRef = useRef(page);
  const filtersRef = useRef(filters);
  useEffect(() => { pageRef.current = page; }, [page]);
  useEffect(() => { filtersRef.current = filters; }, [filters]);

  // Fetch — set isBackground=true to avoid clearing existing rows
  const fetchIncidents = useCallback(async ({ isBackground = false, overridePage, overrideFilters } = {}) => {
    const currentPage = overridePage !== undefined ? overridePage : pageRef.current;
    const currentFilters = overrideFilters !== undefined ? overrideFilters : filtersRef.current;

    if (isBackground) {
      setBackgroundLoading(true);
    } else {
      setLoading(true);
      setError(null);
    }

    try {
      const result = await mockGraphQL.query.getIncidents({
        filters: currentFilters,
        page: currentPage,
        pageSize: PAGE_SIZE,
      });
      setIncidents(result.items);
      setTotal(result.total);
    } catch (err) {
      setError(err.message || 'Failed to load incidents');
    } finally {
      setLoading(false);
      setBackgroundLoading(false);
    }
  }, []); // no deps — uses refs

  // Initial fetch
  useEffect(() => {
    fetchIncidents({ isBackground: false });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-fetch when page changes (not initial)
  const isFirstPageMount = useRef(true);
  useEffect(() => {
    if (isFirstPageMount.current) { isFirstPageMount.current = false; return; }
    fetchIncidents({ isBackground: false, overridePage: page });
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-fetch when filters change — always reset to page 1
  const isFirstFilterMount = useRef(true);
  useEffect(() => {
    if (isFirstFilterMount.current) { isFirstFilterMount.current = false; return; }
    setPage(1);
    fetchIncidents({ isBackground: false, overridePage: 1, overrideFilters: filters });
  }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  // Background refresh (called by auto-refresh hook)
  const backgroundRefresh = useCallback(() => {
    fetchIncidents({ isBackground: true });
  }, [fetchIncidents]);

  // Manual refresh
  const manualRefresh = useCallback(() => {
    fetchIncidents({ isBackground: false });
  }, [fetchIncidents]);

  // Optimistic update helper
  const updateIncidentLocally = useCallback((id, changes) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === id ? { ...inc, ...changes, updatedAt: new Date().toISOString() } : inc))
    );
  }, []);

  const updateFilters = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  const addIncidentLocally = useCallback((newIncident) => {
    setIncidents((prev) => [newIncident, ...prev.slice(0, PAGE_SIZE - 1)]);
    setTotal((prev) => prev + 1);
  }, []);

  return {
    incidents,
    total,
    page,
    setPage,
    filters,
    updateFilters,
    loading,
    backgroundLoading,
    error,
    fetchIncidents,
    backgroundRefresh,
    manualRefresh,
    updateIncidentLocally,
    addIncidentLocally,
  };
}
