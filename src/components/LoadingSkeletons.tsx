import React from 'react'
import { Skeleton, Card, CardContent, Box, Grid } from '@mui/material'

export const StoryCardSkeleton: React.FC = () => (
  <Card sx={{ height: 260 }}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
        <Skeleton variant="rounded" width={70} height={22} />
        <Skeleton variant="circular" width={22} height={22} />
      </Box>
      <Skeleton variant="text" sx={{ fontSize: '1.3rem', mb: 0.5 }} width="85%" />
      <Skeleton variant="text" sx={{ fontSize: '1.3rem', mb: 2 }} width="60%" />
      <Skeleton variant="text" width="100%" />
      <Skeleton variant="text" width="80%" />
      <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
        <Skeleton variant="text" width={80} />
        <Skeleton variant="text" width={90} />
      </Box>
    </CardContent>
  </Card>
)

export const DashboardSkeleton: React.FC = () => (
  <Grid container spacing={3}>
    {[...Array(6)].map((_, i) => (
      <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
        <StoryCardSkeleton />
      </Grid>
    ))}
  </Grid>
)

export const EditorSkeleton: React.FC = () => (
  <Box>
    <Skeleton variant="text" sx={{ fontSize: '2rem', mb: 1 }} width="50%" />
    <Skeleton variant="text" width="35%" sx={{ mb: 3 }} />
    <Skeleton variant="rounded" height={400} />
  </Box>
)
