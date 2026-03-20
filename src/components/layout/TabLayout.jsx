import React from 'react';
import { Box, Tabs, Tab, Container } from '@mui/material';
import { dashboardConfig } from '../../config/dashboardConfig.js';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { useRole } from '../../context/RoleContext.jsx';
import { hasRole } from '../../utils/roleUtils.js';

export default function TabLayout({ children }) {
  const { activeTab, setActiveTab } = useDashboard();
  const { role } = useRole();

  const visibleTabs = dashboardConfig.tabs.filter((tab) => hasRole(role, tab.roles));

  const handleTabChange = (_, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box component="main" sx={{ pt: '64px', minHeight: '100vh', backgroundColor: '#F4F6F8' }}>
      <Box
        sx={{
          backgroundColor: '#fff',
          borderBottom: '1px solid',
          borderColor: 'divider',
          position: 'sticky',
          top: 64,
          zIndex: (theme) => theme.zIndex.appBar - 1,
        }}
      >
        <Container maxWidth="xl">
          <Tabs
            value={visibleTabs.some((t) => t.id === activeTab) ? activeTab : visibleTabs[0]?.id}
            onChange={handleTabChange}
            sx={{
              '& .MuiTab-root': {
                fontWeight: 600,
                fontSize: '0.88rem',
                textTransform: 'none',
                minHeight: 48,
                color: 'text.secondary',
              },
              '& .Mui-selected': { color: 'primary.main' },
            }}
          >
            {visibleTabs.map((tab) => (
              <Tab key={tab.id} label={tab.label} value={tab.id} />
            ))}
          </Tabs>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        {children}
      </Container>
    </Box>
  );
}
