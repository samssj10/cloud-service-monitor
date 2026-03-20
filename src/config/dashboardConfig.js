import { IncidentStatus, Severity, Role } from '../constants/enums.js';

export const dashboardConfig = {
  tabs: [
    { id: 'services', label: 'Services', roles: [Role.ADMIN, Role.OPERATOR, Role.VIEWER] },
    { id: 'incidents', label: 'Incidents', roles: [Role.ADMIN, Role.OPERATOR] },
  ],
  incidentTable: {
    columns: [
      { id: 'id', label: 'ID', type: 'text' },
      { id: 'title', label: 'Title', type: 'link' },
      { id: 'serviceName', label: 'Service', type: 'chip' },
      { id: 'severity', label: 'Severity', type: 'badge', sortable: true },
      { id: 'status', label: 'Status', type: 'statusChip' },
      { id: 'assignee', label: 'Assignee', type: 'text' },
      { id: 'createdAt', label: 'Created', type: 'relativeTime' },
    ],
    pageSize: 10,
  },
  filters: [
    {
      id: 'severity',
      label: 'Severity',
      type: 'multi',
      options: [Severity.CRITICAL, Severity.HIGH, Severity.MEDIUM, Severity.LOW],
    },
    {
      id: 'status',
      label: 'Status',
      type: 'multi',
      options: [IncidentStatus.OPEN, IncidentStatus.ACKNOWLEDGED, IncidentStatus.RESOLVED],
    },
    {
      id: 'service',
      label: 'Service',
      type: 'single',
      optionsFrom: 'services',
    },
  ],
  actions: [
    {
      id: 'acknowledge',
      label: 'Acknowledge',
      roles: [Role.ADMIN, Role.OPERATOR],
      appliesTo: [IncidentStatus.OPEN],
    },
    {
      id: 'resolve',
      label: 'Resolve',
      roles: [Role.ADMIN, Role.OPERATOR],
      appliesTo: [IncidentStatus.OPEN, IncidentStatus.ACKNOWLEDGED],
    },
  ],
  sidePanel: {
    sections: [
      {
        id: 'details',
        label: 'Details',
        fields: ['serviceName', 'severity', 'assignee', 'createdAt', 'updatedAt'],
      },
      {
        id: 'description',
        label: 'Description',
        fields: ['description'],
      },
      {
        id: 'notes',
        label: 'Notes',
        type: 'editable',
        field: 'notes',
      },
    ],
  },
  autoRefresh: {
    intervalMs: 30000,
  },
};

export const severityColors = {
  Critical: { bg: '#7B1FA2', text: '#fff', light: '#F3E5F5' },
  High: { bg: '#D32F2F', text: '#fff', light: '#FFEBEE' },
  Medium: { bg: '#E65100', text: '#fff', light: '#FFF3E0' },
  Low: { bg: '#2E7D32', text: '#fff', light: '#E8F5E9' },
};

export const statusColors = {
  Open: { bg: '#FFEBEE', text: '#C62828', border: '#EF9A9A' },
  Acknowledged: { bg: '#FFF8E1', text: '#7A3A00', border: '#FFE082' },
  Resolved: { bg: '#E8F5E9', text: '#1B5E20', border: '#A5D6A7' },
};

export const serviceColors = {
  Email: { bg: '#E3F2FD', text: '#0D47A1' },
  Drive: { bg: '#F3E5F5', text: '#4A148C' },
  CRM: { bg: '#FFF3E0', text: '#BF360C' },
  Chat: { bg: '#FCE4EC', text: '#880E4F' },
};

export const serviceStatusColors = {
  Healthy: '#2E7D32',
  Degraded: '#E65100',
  Down: '#C62828',
};
