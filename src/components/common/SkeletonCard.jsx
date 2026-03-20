import React from 'react';
import { Card, CardContent, Skeleton, Box } from '@mui/material';

export default function SkeletonCard() {
  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        minHeight: 160,
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
          <Skeleton variant="text" width={120} height={24} />
          <Skeleton variant="rounded" width={72} height={22} />
        </Box>
        <Skeleton variant="text" width="60%" height={20} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="40%" height={20} sx={{ mb: 1 }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Skeleton variant="text" width={100} height={18} />
          <Skeleton variant="rounded" width={60} height={18} />
        </Box>
      </CardContent>
    </Card>
  );
}
