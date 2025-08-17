import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Button,
  Chip,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from '@mui/material';
import {
  CheckCircle,
  Error,
  Cancel,
  OpenInNew,
  Refresh,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { MigrationSession } from '../types';
import { migrationAPI } from '../services/api';

const History: React.FC = () => {
  const { authStatus } = useAuth();
  const navigate = useNavigate();
  const [migrations, setMigrations] = useState<MigrationSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authStatus?.spotify.authenticated || !authStatus?.google.authenticated) {
      navigate('/');
      return;
    }

    fetchMigrationHistory();
  }, [authStatus, navigate]);

  const fetchMigrationHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await migrationAPI.getMigrationHistory();
      setMigrations(data);
    } catch (error: any) {
      console.error('Failed to fetch migration history:', error);
      setError(error.response?.data?.error || 'Failed to fetch migration history');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle color="success" />;
      case 'failed':
        return <Error color="error" />;
      case 'cancelled':
        return <Cancel color="warning" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'failed':
        return 'error';
      case 'cancelled':
        return 'warning';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const calculateDuration = (startTime: string, endTime?: string) => {
    if (!endTime) return 'N/A';
    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationMs = end.getTime() - start.getTime();
    const minutes = Math.floor(durationMs / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
        <Button onClick={fetchMigrationHistory} sx={{ ml: 2 }}>
          Retry
        </Button>
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Migration History
        </Typography>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={fetchMigrationHistory}
        >
          Refresh
        </Button>
      </Box>

      {migrations.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No migration history found
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Start migrating playlists to see your history here.
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/dashboard')}
            >
              Start Migration
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="primary">
                    {migrations.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Migrations
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">
                    {migrations.filter(m => m.status === 'completed').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Successful
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="error.main">
                    {migrations.filter(m => m.status === 'failed').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Failed
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="info.main">
                    {migrations.reduce((acc, m) => acc + (m.results?.successful || 0), 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Tracks Migrated
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Migration History Table */}
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Playlist</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Duration</TableCell>
                  <TableCell>Success Rate</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {migrations.map((migration) => (
                  <TableRow key={migration.id} hover>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {migration.youtubePlaylistTitle}
                        </Typography>
                        {migration.youtubePlaylistDescription && (
                          <Typography variant="caption" color="text.secondary">
                            {migration.youtubePlaylistDescription.length > 50
                              ? `${migration.youtubePlaylistDescription.substring(0, 50)}...`
                              : migration.youtubePlaylistDescription}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(migration.status)}
                        label={migration.status.charAt(0).toUpperCase() + migration.status.slice(1)}
                        color={getStatusColor(migration.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(migration.startTime)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {calculateDuration(migration.startTime, migration.endTime)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {migration.results ? (
                        <Box>
                          <Typography variant="body2">
                            {migration.results.successful}/{migration.results.total}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ({Math.round((migration.results.successful / migration.results.total) * 100)}%)
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          N/A
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {migration.youtubePlaylistUrl && (
                        <IconButton
                          size="small"
                          href={migration.youtubePlaylistUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open YouTube Playlist"
                        >
                          <OpenInNew />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </Box>
  );
};

export default History;