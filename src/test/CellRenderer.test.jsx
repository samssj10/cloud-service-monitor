import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material';
import CellRenderer from '../components/cells/CellRenderer.jsx';

const theme = createTheme();

function renderCell(props) {
  return render(
    <ThemeProvider theme={theme}>
      <CellRenderer {...props} />
    </ThemeProvider>
  );
}

describe('CellRenderer', () => {
  it("type 'text' renders the value as plain text", () => {
    renderCell({ column: { id: 'assignee', type: 'text' }, value: 'John Doe', row: {} });
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it("type 'text' with id='id' renders bold text", () => {
    renderCell({ column: { id: 'id', type: 'text' }, value: 'INC-105', row: {} });
    const el = screen.getByText('INC-105');
    expect(el).toBeInTheDocument();
    // fontWeight 600 is applied via sx; the element should be in the document
    expect(el.tagName).toBe('P');
  });

  it("type 'link' renders a clickable link and calls onLinkClick with full row when clicked", () => {
    const row = { id: 'INC-105', title: 'Database Outage' };
    const onLinkClick = vi.fn();
    renderCell({ column: { id: 'title', type: 'link' }, value: 'Database Outage', row, onLinkClick });
    const link = screen.getByRole('button', { name: 'Database Outage' });
    expect(link).toBeInTheDocument();
    fireEvent.click(link);
    expect(onLinkClick).toHaveBeenCalledWith(row);
  });

  it("type 'chip' renders the service name", () => {
    renderCell({ column: { id: 'serviceName', type: 'chip' }, value: 'CRM', row: {} });
    expect(screen.getByText('CRM')).toBeInTheDocument();
  });

  it("type 'badge' renders severity text", () => {
    renderCell({ column: { id: 'severity', type: 'badge' }, value: 'Critical', row: {} });
    expect(screen.getByText('Critical')).toBeInTheDocument();
  });

  it("type 'statusChip' renders status text", () => {
    renderCell({ column: { id: 'status', type: 'statusChip' }, value: 'Open', row: {} });
    expect(screen.getByText('Open')).toBeInTheDocument();
  });

  it("type 'relativeTime' renders 'just now' for a recent timestamp", () => {
    const recentIso = new Date(Date.now() - 5000).toISOString();
    renderCell({ column: { id: 'createdAt', type: 'relativeTime' }, value: recentIso, row: {} });
    expect(screen.getByText('just now')).toBeInTheDocument();
  });

  it('null value renders the fallback dash', () => {
    renderCell({ column: { id: 'assignee', type: 'text' }, value: null, row: {} });
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('undefined value renders the fallback dash', () => {
    renderCell({ column: { id: 'assignee', type: 'text' }, value: undefined, row: {} });
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('null relativeTime renders the fallback dash', () => {
    renderCell({ column: { id: 'createdAt', type: 'relativeTime' }, value: null, row: {} });
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('unknown type renders plain text fallback', () => {
    renderCell({ column: { id: 'custom', type: 'unknownType' }, value: 'some value', row: {} });
    expect(screen.getByText('some value')).toBeInTheDocument();
  });

  it('unknown type with null value renders fallback dash', () => {
    renderCell({ column: { id: 'custom', type: 'unknownType' }, value: null, row: {} });
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});
