// Mocked GraphQL API - simulates network delays and persists state in module scope
import { IncidentStatus } from '../constants/enums.js';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ─── Initial Data ─────────────────────────────────────────────────────────────

const initialServices = [
  {
    id: 'svc-1',
    name: 'Email',
    status: 'Healthy',
    uptime: 99.9,
    lastChecked: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
  {
    id: 'svc-2',
    name: 'Drive',
    status: 'Healthy',
    uptime: 99.7,
    lastChecked: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  },
  {
    id: 'svc-3',
    name: 'CRM',
    status: 'Degraded',
    uptime: 94.2,
    lastChecked: new Date(Date.now() - 1 * 60 * 1000).toISOString(),
  },
  {
    id: 'svc-4',
    name: 'Chat',
    status: 'Down',
    uptime: 0.0,
    lastChecked: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
];

const now = Date.now();
const mins = (n) => new Date(now - n * 60 * 1000).toISOString();

const initialIncidents = [
  {
    id: 'INC-105',
    title: 'Database Outage',
    serviceName: 'CRM',
    severity: 'High',
    status: IncidentStatus.OPEN,
    assignee: 'John Doe',
    createdAt: mins(45),
    updatedAt: mins(10),
    description: 'The primary database for the CRM service is unreachable. All CRUD operations are failing. DBA team has been notified and is investigating the root cause.',
    notes: '',
  },
  {
    id: 'INC-104',
    title: 'API Errors',
    serviceName: 'Chat',
    severity: 'Medium',
    status: IncidentStatus.ACKNOWLEDGED,
    assignee: 'Jane Smith',
    createdAt: mins(120),
    updatedAt: mins(30),
    description: 'Multiple 500 errors returned from the Chat API gateway. Affects approximately 30% of API calls. Logs show connection pool exhaustion.',
    notes: 'Checked connection pool settings. Considering increasing max connections.',
  },
  {
    id: 'INC-103',
    title: 'Email Delay',
    serviceName: 'Email',
    severity: 'Low',
    status: IncidentStatus.RESOLVED,
    assignee: 'Bob Johnson',
    createdAt: mins(300),
    updatedAt: mins(60),
    description: 'Outbound emails experiencing delays of up to 15 minutes. SMTP relay queue backed up due to high volume.',
    notes: 'Queue cleared. Monitoring for recurrence.',
  },
  {
    id: 'INC-102',
    title: 'Authentication Service Down',
    serviceName: 'Chat',
    severity: 'Critical',
    status: IncidentStatus.OPEN,
    assignee: 'Alice Cooper',
    createdAt: mins(15),
    updatedAt: mins(5),
    description: 'The authentication microservice is not responding. Users cannot log in to the Chat platform. Incident escalated to on-call lead.',
    notes: '',
  },
  {
    id: 'INC-101',
    title: 'Slow Query Performance',
    serviceName: 'CRM',
    severity: 'Medium',
    status: IncidentStatus.OPEN,
    assignee: 'Charlie Brown',
    createdAt: mins(200),
    updatedAt: mins(80),
    description: 'CRM dashboard queries taking 30+ seconds to load. Identified missing index on customer_events table.',
    notes: 'Index creation scheduled for maintenance window.',
  },
  {
    id: 'INC-100',
    title: 'Storage Quota Exceeded',
    serviceName: 'Drive',
    severity: 'High',
    status: IncidentStatus.RESOLVED,
    assignee: 'Diana Prince',
    createdAt: mins(480),
    updatedAt: mins(90),
    description: 'Drive storage quota exceeded causing upload failures for enterprise tier users. Emergency storage allocation applied.',
    notes: 'Additional 5TB provisioned. Long-term capacity planning meeting scheduled.',
  },
  {
    id: 'INC-099',
    title: 'SSL Certificate Expiry Warning',
    serviceName: 'Email',
    severity: 'Low',
    status: IncidentStatus.ACKNOWLEDGED,
    assignee: 'Ethan Hunt',
    createdAt: mins(600),
    updatedAt: mins(120),
    description: 'SSL certificate for mail.example.com expires in 7 days. Auto-renewal failed due to DNS propagation issues.',
    notes: 'Manual renewal initiated. DNS records corrected.',
  },
  {
    id: 'INC-098',
    title: 'Memory Leak in Chat Workers',
    serviceName: 'Chat',
    severity: 'High',
    status: IncidentStatus.OPEN,
    assignee: 'Fiona Green',
    createdAt: mins(90),
    updatedAt: mins(20),
    description: 'Chat worker processes consuming excessive memory, triggering OOM kills every 2-3 hours. Restart loop detected.',
    notes: '',
  },
  {
    id: 'INC-097',
    title: 'CRM Data Sync Failure',
    serviceName: 'CRM',
    severity: 'Critical',
    status: IncidentStatus.ACKNOWLEDGED,
    assignee: 'George Mills',
    createdAt: mins(240),
    updatedAt: mins(40),
    description: 'Nightly data sync between CRM and data warehouse failed. 24 hours of customer interaction data not reflected in reports.',
    notes: 'Manual sync triggered. Investigating ETL pipeline failure.',
  },
  {
    id: 'INC-096',
    title: 'Drive File Corruption Reports',
    serviceName: 'Drive',
    severity: 'High',
    status: IncidentStatus.OPEN,
    assignee: 'Hannah Lee',
    createdAt: mins(360),
    updatedAt: mins(70),
    description: 'Multiple users reporting corrupted files after recent storage migration. Affects files larger than 100MB.',
    notes: '',
  },
  {
    id: 'INC-095',
    title: 'Chat Notification Delays',
    serviceName: 'Chat',
    severity: 'Low',
    status: IncidentStatus.RESOLVED,
    assignee: 'Ian Wright',
    createdAt: mins(720),
    updatedAt: mins(180),
    description: 'Push notifications delayed by up to 5 minutes. Traced to message queue bottleneck during peak hours.',
    notes: 'Queue consumer scaled up. Notification latency back to normal.',
  },
  {
    id: 'INC-094',
    title: 'Email Bounce Rate Spike',
    serviceName: 'Email',
    severity: 'Medium',
    status: IncidentStatus.OPEN,
    assignee: 'Julia Roberts',
    createdAt: mins(160),
    updatedAt: mins(50),
    description: 'Bounce rate jumped from 0.5% to 8.3% after IP rotation. Investigating new IP reputation with ISPs.',
    notes: 'Reached out to major ISPs for delisting.',
  },
  {
    id: 'INC-093',
    title: 'CRM Integration Timeout',
    serviceName: 'CRM',
    severity: 'Low',
    status: IncidentStatus.ACKNOWLEDGED,
    assignee: 'Kevin Hart',
    createdAt: mins(400),
    updatedAt: mins(100),
    description: 'Third-party CRM integration timing out on large data exports (>10k records). Timeout threshold needs adjustment.',
    notes: 'Timeout increased to 120s. Monitoring export jobs.',
  },
  {
    id: 'INC-092',
    title: 'Drive Search Indexing Lag',
    serviceName: 'Drive',
    severity: 'Low',
    status: IncidentStatus.RESOLVED,
    assignee: 'Laura Palmer',
    createdAt: mins(900),
    updatedAt: mins(300),
    description: 'Search index lagging behind by up to 4 hours, causing newly uploaded files not appearing in search results.',
    notes: 'Indexer backlog cleared. Real-time indexing restored.',
  },
  {
    id: 'INC-091',
    title: 'Critical Security Vulnerability',
    serviceName: 'Chat',
    severity: 'Critical',
    status: IncidentStatus.OPEN,
    assignee: 'Mike Ross',
    createdAt: mins(30),
    updatedAt: mins(8),
    description: 'CVE-2024-XXXX identified in Chat service dependencies. Remote code execution vulnerability. Emergency patch being prepared.',
    notes: 'Security team engaged. WAF rules deployed as temporary mitigation.',
  },
  {
    id: 'INC-090',
    title: 'Email Attachment Size Limit Bug',
    serviceName: 'Email',
    severity: 'Medium',
    status: IncidentStatus.ACKNOWLEDGED,
    assignee: 'Nancy Drew',
    createdAt: mins(500),
    updatedAt: mins(150),
    description: 'Attachments over 20MB failing silently without error message to user. Backend validation not returning proper response codes.',
    notes: 'Fix deployed to staging. Awaiting QA sign-off.',
  },
];

// ─── Mutable module-level state ───────────────────────────────────────────────

let incidents = initialIncidents.map((i) => ({ ...i }));
let services = initialServices.map((s) => ({
  ...s,
  openIncidents: incidents.filter(
    (i) => i.serviceName === s.name &&
    [IncidentStatus.OPEN, IncidentStatus.ACKNOWLEDGED].includes(i.status)
  ).length,
}));
let nextIncidentNum = 89;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function applyFilters(list, filters = {}) {
  let result = [...list];
  if (filters.severity && filters.severity.length > 0) {
    result = result.filter((i) => filters.severity.includes(i.severity));
  }
  if (filters.status && filters.status.length > 0) {
    result = result.filter((i) => filters.status.includes(i.status));
  }
  if (filters.service && filters.service !== '') {
    result = result.filter((i) => i.serviceName === filters.service);
  }
  return result;
}

// ─── Mock GraphQL API ─────────────────────────────────────────────────────────

export const mockGraphQL = {
  query: {
    getServices: async () => {
      await delay(800);
      // Simulate slight timestamp updates on refresh
      services = services.map((s) => ({
        ...s,
        lastChecked: new Date().toISOString(),
      }));
      return services.map((s) => ({ ...s }));
    },

    getIncidents: async ({ filters = {}, page = 1, pageSize = 10 } = {}) => {
      await delay(600);
      const filtered = applyFilters(incidents, filters);
      const total = filtered.length;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      const items = filtered.slice(start, end);
      return {
        items: items.map((i) => ({ ...i })),
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      };
    },

    getIncident: async (id) => {
      await delay(300);
      const incident = incidents.find((i) => i.id === id);
      if (!incident) throw new Error(`Incident ${id} not found`);
      return { ...incident };
    },
  },

  mutation: {
    acknowledgeIncident: async (id) => {
      await delay(300);
      const idx = incidents.findIndex((i) => i.id === id);
      if (idx === -1) throw new Error(`Incident ${id} not found`);
      if (incidents[idx].status !== IncidentStatus.OPEN) {
        throw new Error(`Cannot acknowledge incident in status: ${incidents[idx].status}`);
      }
      incidents[idx] = {
        ...incidents[idx],
        status: IncidentStatus.ACKNOWLEDGED,
        updatedAt: new Date().toISOString(),
      };
      return { ...incidents[idx] };
    },

    resolveIncident: async (id) => {
      await delay(300);
      const idx = incidents.findIndex((i) => i.id === id);
      if (idx === -1) throw new Error(`Incident ${id} not found`);
      if (![IncidentStatus.OPEN, IncidentStatus.ACKNOWLEDGED].includes(incidents[idx].status)) {
        throw new Error(`Cannot resolve incident in status: ${incidents[idx].status}`);
      }
      const serviceName = incidents[idx].serviceName;
      incidents[idx] = {
        ...incidents[idx],
        status: IncidentStatus.RESOLVED,
        updatedAt: new Date().toISOString(),
      };
      const svcIdx = services.findIndex((s) => s.name === serviceName);
      if (svcIdx !== -1 && services[svcIdx].openIncidents > 0) {
        services[svcIdx] = {
          ...services[svcIdx],
          openIncidents: services[svcIdx].openIncidents - 1,
        };
      }
      return { ...incidents[idx] };
    },

    updateNotes: async (id, notes) => {
      await delay(500);
      const idx = incidents.findIndex((i) => i.id === id);
      if (idx === -1) throw new Error(`Incident ${id} not found`);
      incidents[idx] = {
        ...incidents[idx],
        notes,
        updatedAt: new Date().toISOString(),
      };
      return { ...incidents[idx] };
    },

    createIncident: async (data) => {
      await delay(400);
      const id = `INC-0${nextIncidentNum--}`;
      const newIncident = {
        id,
        title: data.title,
        serviceName: data.serviceName,
        severity: data.severity,
        status: IncidentStatus.OPEN,
        assignee: data.assignee || 'Unassigned',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        description: data.description || '',
        notes: '',
      };
      incidents = [newIncident, ...incidents];
      // update service incident count
      const svcIdx = services.findIndex((s) => s.name === data.serviceName);
      if (svcIdx !== -1) {
        services[svcIdx] = {
          ...services[svcIdx],
          openIncidents: services[svcIdx].openIncidents + 1,
        };
      }
      return { ...newIncident };
    },
  },
};

// Test utility — resets module-level state between test runs
export function __resetMockState() {
  incidents = initialIncidents.map((i) => ({ ...i }));
  services = initialServices.map((s) => ({
    ...s,
    openIncidents: incidents.filter(
      (i) => i.serviceName === s.name &&
      [IncidentStatus.OPEN, IncidentStatus.ACKNOWLEDGED].includes(i.status)
    ).length,
  }));
  nextIncidentNum = 89;
}
